import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { logger, formatError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const log = logger('API:Admin:Monitoring');

export async function GET() {
  const start = Date.now();
  try {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const pingStart = performance.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatencyMs = Math.max(1, Math.round(performance.now() - pingStart));

    const todayIso = new Date().toISOString().slice(0, 10);

    const [
      usersCount,
      studentsCount,
      mentorsCount,
      verifiedMentorsCount,
      pendingMentorsCount,
      careersCount,
      videosCount,
      assessmentsCount,
      bookingsCount,
      slotsCount,
      openSlotsCount,
      reportsCount,
      openReportsCount,
      sessionsCount,
      tabClicksCount,
      systemLogsCount,
      unresolvedErrorCount,
      recentLogs,
      mentorsWithZeroOpenSlots,
      careers,
      videos,
      stalePendingBookingsCount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'MENTOR' } }),
      prisma.mentorProfile.count({ where: { isVerified: true } }),
      prisma.mentorProfile.count({ where: { verificationStatus: 'PENDING' } }),
      prisma.career.count(),
      prisma.video.count(),
      prisma.assessmentResult.count(),
      prisma.jobShadowBooking.count(),
      prisma.availabilitySlot.count(),
      prisma.availabilitySlot.count({ where: { isBooked: false } }),
      prisma.platformReport.count(),
      prisma.platformReport.count({ where: { status: 'OPEN' } }),
      prisma.userSession.count(),
      prisma.tabClickEvent.count(),
      prisma.systemLog.count(),
      prisma.systemLog.count({ where: { level: 'ERROR', resolved: false } }),
      prisma.systemLog.findMany({
        take: 50,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.mentorProfile.findMany({
        where: {
          isVerified: true,
          availabilitySlots: { none: { isBooked: false } },
        },
        select: {
          id: true,
          company: true,
          title: true,
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.career.findMany({ select: { slug: true, title: true } }),
      prisma.video.findMany({ select: { professionSlug: true } }),
      prisma.jobShadowBooking.count({
        where: { status: 'PENDING', sessionDate: { lt: todayIso } },
      }),
    ]);

    const videoSlugs = new Set(videos.map((v) => v.professionSlug));
    const careersMissingVideos = careers.filter((c) => !videoSlugs.has(c.slug));

    const mem = process.memoryUsage();
    const memoryRssMb = Math.round(mem.rss / (1024 * 1024));
    const heapUsedMb = Math.round(mem.heapUsed / (1024 * 1024));
    const heapTotalMb = Math.round(mem.heapTotal / (1024 * 1024));

    const healthStatus =
      unresolvedErrorCount >= 5 ? 'DEGRADED' : unresolvedErrorCount > 0 || openReportsCount > 0 ? 'ATTENTION' : 'HEALTHY';

    return NextResponse.json({
      health: {
        status: healthStatus,
        dbLatencyMs,
        uptimeSec: Math.round(process.uptime()),
        memoryRssMb,
        heapUsedMb,
        heapTotalMb,
        nodeVersion: process.version,
        platform: process.platform,
        environment: process.env.NODE_ENV || 'development',
        checkedAt: new Date().toISOString(),
      },
      tableCounts: {
        users: usersCount,
        students: studentsCount,
        mentors: mentorsCount,
        verifiedMentors: verifiedMentorsCount,
        pendingMentors: pendingMentorsCount,
        careers: careersCount,
        videos: videosCount,
        assessments: assessmentsCount,
        bookings: bookingsCount,
        availabilitySlots: slotsCount,
        openSlots: openSlotsCount,
        reports: reportsCount,
        openReports: openReportsCount,
        sessions: sessionsCount,
        tabClicks: tabClicksCount,
        systemLogs: systemLogsCount,
        unresolvedErrors: unresolvedErrorCount,
      },
      audits: {
        mentorsWithoutOpenSlotsCount: mentorsWithZeroOpenSlots.length,
        mentorsWithoutOpenSlots: mentorsWithZeroOpenSlots.slice(0, 10),
        careersMissingVideosCount: careersMissingVideos.length,
        careersMissingVideosSample: careersMissingVideos.slice(0, 8),
        stalePendingBookingsCount,
        pendingMentorsCount,
        openReportsCount,
        unresolvedErrorCount,
      },
      logs: recentLogs,
    });
  } catch (error: any) {
    if (
      error instanceof Error &&
      (error.message?.includes('Dynamic server usage') ||
        (error as any)?.digest === 'DYNAMIC_SERVER_USAGE')
    ) {
      throw error;
    }
    log.error('Admin Monitoring GET error', {
      error: formatError(error),
      duration_ms: Date.now() - start,
    });
    return NextResponse.json(
      { error: error?.message || 'Failed to load monitoring diagnostics' },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const { action, logId } = body || {};

    if (action === 'resolve_log' && logId) {
      const updated = await prisma.systemLog.update({
        where: { id: logId },
        data: { resolved: true },
      });
      return NextResponse.json({ success: true, log: updated });
    }

    if (action === 'clear_resolved_logs') {
      const deleted = await prisma.systemLog.deleteMany({
        where: { resolved: true },
      });
      return NextResponse.json({
        success: true,
        message: `Cleared ${deleted.count} resolved log entries.`,
        deletedCount: deleted.count,
      });
    }

    if (action === 'cleanup_stale_bookings') {
      const todayIso = new Date().toISOString().slice(0, 10);
      const stale = await prisma.jobShadowBooking.findMany({
        where: { status: 'PENDING', sessionDate: { lt: todayIso } },
        select: { id: true, slotId: true },
      });

      if (stale.length > 0) {
        await prisma.jobShadowBooking.updateMany({
          where: { id: { in: stale.map((b) => b.id) } },
          data: {
            status: 'CANCELLED',
            rejectionReason: 'Auto-expired during Admin maintenance cleanup (past session date).',
          },
        });

        const slotIds = stale.map((b) => b.slotId).filter(Boolean) as string[];
        if (slotIds.length > 0) {
          await prisma.availabilitySlot.updateMany({
            where: { id: { in: slotIds } },
            data: { isBooked: false },
          });
        }
      }

      await prisma.systemLog.create({
        data: {
          level: 'INFO',
          source: 'Admin:Maintenance',
          message: `Executed stale booking cleanup: ${stale.length} expired pending bookings archived.`,
          route: '/api/admin/monitoring',
          userId: user.id,
          userRole: user.role,
          resolved: true,
        },
      });

      return NextResponse.json({
        success: true,
        message:
          stale.length > 0
            ? `Archived ${stale.length} past-due pending booking(s) and released linked slots.`
            : 'No past-due pending bookings found. Schedule is clean.',
        cleanedCount: stale.length,
      });
    }

    if (action === 'run_health_check') {
      const t0 = performance.now();
      await prisma.$queryRaw`SELECT 1`;
      const latency = Math.max(1, Math.round(performance.now() - t0));

      await prisma.systemLog.create({
        data: {
          level: 'INFO',
          source: 'Admin:HealthCheck',
          message: `Manual health check passed (SQLite latency: ${latency}ms).`,
          route: '/api/admin/monitoring',
          userId: user.id,
          userRole: user.role,
          resolved: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Health check passed cleanly (DB latency ${latency}ms).`,
      });
    }

    return NextResponse.json({ error: 'Unknown maintenance action' }, { status: 400 });
  } catch (error: any) {
    log.error('Admin Monitoring POST error', { error: formatError(error) });
    return NextResponse.json(
      { error: error?.message || 'Maintenance action failed' },
      { status: 500 },
    );
  }
}
