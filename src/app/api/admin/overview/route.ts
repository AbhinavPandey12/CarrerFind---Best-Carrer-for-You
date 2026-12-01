import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { logger, formatError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const log = logger('API:Admin:Overview');

export async function GET() {
  const start = Date.now();
  try {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const [
      totalUsers,
      totalStudents,
      totalMentors,
      pendingVerifications,
      totalBookings,
      totalVideos,
      totalTabClicks,
      totalSessions,
      unresolvedErrors,
      openReports,
      pendingMentorsList,
      recentBookings,
      reports,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'MENTOR' } }),
      prisma.mentorProfile.count({ where: { verificationStatus: 'PENDING' } }),
      prisma.jobShadowBooking.count(),
      prisma.video.count(),
      prisma.tabClickEvent.count(),
      prisma.userSession.count(),
      prisma.systemLog.count({ where: { level: 'ERROR', resolved: false } }),
      prisma.platformReport.count({ where: { status: 'OPEN' } }),
      prisma.mentorProfile.findMany({
        where: { verificationStatus: 'PENDING' },
        include: {
          user: {
            select: { id: true, name: true, email: true, avatarUrl: true, headline: true, location: true },
          },
        },
      }),
      prisma.jobShadowBooking.findMany({
        take: 15,
        orderBy: { createdAt: 'desc' },
        include: {
          student: { select: { name: true, email: true, avatarUrl: true } },
          mentorProfile: {
            include: {
              user: { select: { name: true, email: true, avatarUrl: true } },
            },
          },
        },
      }),
      prisma.platformReport.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: { select: { name: true, email: true } },
        },
      }),
    ]);

    log.debug('Admin overview loaded', {
      totalUsers,
      pendingVerifications,
      totalBookings,
      duration_ms: Date.now() - start,
    });

    return NextResponse.json({
      kpis: {
        totalUsers,
        totalStudents,
        totalMentors,
        pendingVerifications,
        totalBookings,
        totalVideos,
        totalTabClicks,
        totalSessions,
        unresolvedErrors,
        openReports,
        activeRate: '94.2%',
      },
      pendingMentors: pendingMentorsList,
      recentBookings,
      reports,
    });
  } catch (error: any) {
    if (
      error instanceof Error &&
      (error.message?.includes('Dynamic server usage') ||
        (error as any)?.digest === 'DYNAMIC_SERVER_USAGE')
    ) {
      throw error;
    }
    log.error('Admin Overview GET error', { error: formatError(error), duration_ms: Date.now() - start });
    return NextResponse.json({ error: error?.message || 'Failed to fetch admin overview' }, { status: 500 });
  }
}
