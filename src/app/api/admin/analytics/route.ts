import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { logger, formatError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const log = logger('API:Admin:Analytics');

const DAY_MS = 86400000;

function getRangeCutoff(range: string | null): Date | null {
  const now = Date.now();
  switch (range) {
    case '7d':
      return new Date(now - 7 * DAY_MS);
    case '14d':
      return new Date(now - 14 * DAY_MS);
    case '30d':
      return new Date(now - 30 * DAY_MS);
    case 'all':
    default:
      return null;
  }
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export async function GET(req: Request) {
  const start = Date.now();
  try {
    const { errorResponse } = await requireAdmin();
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || '30d';
    const categoryFilter = searchParams.get('category') || 'all';
    const cutoff = getRangeCutoff(range);

    const [users, sessions, clicks] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatarUrl: true,
          headline: true,
          location: true,
          createdAt: true,
          studentProfile: {
            select: { academicLevel: true, majorOrField: true, targetGraduationYear: true },
          },
          mentorProfile: {
            select: { company: true, title: true, verificationStatus: true, isVerified: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userSession.findMany({
        where: cutoff ? { startedAt: { gte: cutoff } } : undefined,
        orderBy: { startedAt: 'asc' },
      }),
      prisma.tabClickEvent.findMany({
        where: {
          ...(cutoff ? { createdAt: { gte: cutoff } } : {}),
          ...(categoryFilter !== 'all' ? { tabCategory: categoryFilter } : {}),
        },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    // 1. Aggregate Tab Clicks separately for Students vs Host/Mentors
    type TabAgg = {
      tabKey: string;
      tabLabel: string;
      tabCategory: string;
      route: string;
      studentClicks: number;
      mentorClicks: number;
      adminClicks: number;
      guestClicks: number;
      totalClicks: number;
      studentUsers: Set<string>;
      mentorUsers: Set<string>;
      lastClickedAt: Date;
    };

    const tabMap = new Map<string, TabAgg>();
    let totalStudentClicks = 0;
    let totalMentorClicks = 0;
    let totalGuestClicks = 0;
    let totalAdminClicks = 0;

    for (const ev of clicks) {
      let agg = tabMap.get(ev.tabKey);
      if (!agg) {
        agg = {
          tabKey: ev.tabKey,
          tabLabel: ev.tabLabel,
          tabCategory: ev.tabCategory,
          route: ev.route,
          studentClicks: 0,
          mentorClicks: 0,
          adminClicks: 0,
          guestClicks: 0,
          totalClicks: 0,
          studentUsers: new Set<string>(),
          mentorUsers: new Set<string>(),
          lastClickedAt: ev.createdAt,
        };
        tabMap.set(ev.tabKey, agg);
      }

      agg.totalClicks += 1;
      if (ev.createdAt > agg.lastClickedAt) {
        agg.lastClickedAt = ev.createdAt;
      }

      if (ev.userRole === 'STUDENT') {
        agg.studentClicks += 1;
        totalStudentClicks += 1;
        if (ev.userId) agg.studentUsers.add(ev.userId);
      } else if (ev.userRole === 'MENTOR') {
        agg.mentorClicks += 1;
        totalMentorClicks += 1;
        if (ev.userId) agg.mentorUsers.add(ev.userId);
      } else if (ev.userRole === 'ADMIN') {
        agg.adminClicks += 1;
        totalAdminClicks += 1;
      } else {
        agg.guestClicks += 1;
        totalGuestClicks += 1;
      }
    }

    const tabBreakdown = Array.from(tabMap.values())
      .map((t) => ({
        tabKey: t.tabKey,
        tabLabel: t.tabLabel,
        tabCategory: t.tabCategory,
        route: t.route,
        studentClicks: t.studentClicks,
        mentorClicks: t.mentorClicks,
        adminClicks: t.adminClicks,
        guestClicks: t.guestClicks,
        totalClicks: t.totalClicks,
        uniqueStudents: t.studentUsers.size,
        uniqueMentors: t.mentorUsers.size,
        studentSharePct:
          totalStudentClicks > 0 ? Number(((t.studentClicks / totalStudentClicks) * 100).toFixed(1)) : 0,
        mentorSharePct:
          totalMentorClicks > 0 ? Number(((t.mentorClicks / totalMentorClicks) * 100).toFixed(1)) : 0,
        lastClickedAt: t.lastClickedAt.toISOString(),
      }))
      .sort((a, b) => b.totalClicks - a.totalClicks);

    const topOverallTabs = tabBreakdown.slice(0, 8);
    const topStudentTabs = [...tabBreakdown]
      .filter((t) => t.studentClicks > 0)
      .sort((a, b) => b.studentClicks - a.studentClicks)
      .slice(0, 8);
    const topMentorTabs = [...tabBreakdown]
      .filter((t) => t.mentorClicks > 0)
      .sort((a, b) => b.mentorClicks - a.mentorClicks)
      .slice(0, 8);

    // 2. Compute Retention Period & Engagement per Role (STUDENT vs MENTOR)
    const now = Date.now();
    const computeRoleRetention = (targetRole: 'STUDENT' | 'MENTOR') => {
      const roleUsers = users.filter((u) => u.role === targetRole);
      const roleSessions = sessions.filter((s) => s.userRole === targetRole);
      const roleClicks = clicks.filter((c) => c.userRole === targetRole);

      const durations = roleSessions.map((s) => s.durationSec);
      const totalDurationSec = durations.reduce((acc, d) => acc + d, 0);
      const avgSessionDurationSec =
        roleSessions.length > 0 ? Math.round(totalDurationSec / roleSessions.length) : 0;
      const medianSessionDurationSec = median(durations);

      // Group sessions by userId to compute retention period (days between first and last activity)
      const userSessionMap = new Map<string, typeof roleSessions>();
      for (const s of roleSessions) {
        const key = s.userId || s.sessionToken;
        const arr = userSessionMap.get(key) || [];
        arr.push(s);
        userSessionMap.set(key, arr);
      }

      const retentionSpansDays: number[] = [];
      let multiDayReturners = 0;
      const activeDayUsers1d = new Set<string>();
      const activeDayUsers7d = new Set<string>();
      const activeDayUsers30d = new Set<string>();

      for (const [uid, userSess] of Array.from(userSessionMap.entries())) {
        userSess.sort((a: any, b: any) => a.startedAt.getTime() - b.startedAt.getTime());
        const firstTs = userSess[0].startedAt.getTime();
        const lastTs = userSess[userSess.length - 1].lastSeenAt.getTime();
        const spanDays = Math.max(0, (lastTs - firstTs) / DAY_MS);
        retentionSpansDays.push(spanDays);

        const uniqueDays = new Set(userSess.map((s: any) => s.startedAt.toISOString().slice(0, 10)));
        if (uniqueDays.size >= 2) {
          multiDayReturners += 1;
        }

        if (now - lastTs <= 1 * DAY_MS) activeDayUsers1d.add(uid);
        if (now - lastTs <= 7 * DAY_MS) activeDayUsers7d.add(uid);
        if (now - lastTs <= 30 * DAY_MS) activeDayUsers30d.add(uid);
      }

      const activeUsersCount = userSessionMap.size;
      const avgRetentionPeriodDays =
        retentionSpansDays.length > 0
          ? Number(
              (retentionSpansDays.reduce((a, b) => a + b, 0) / retentionSpansDays.length).toFixed(1),
            )
          : 0;
      const maxRetentionPeriodDays =
        retentionSpansDays.length > 0 ? Number(Math.max(...retentionSpansDays).toFixed(1)) : 0;

      const returnRatePct =
        activeUsersCount > 0 ? Number(((multiDayReturners / activeUsersCount) * 100).toFixed(1)) : 0;

      const dau = activeDayUsers1d.size;
      const wau = activeDayUsers7d.size;
      const mau = activeDayUsers30d.size;
      const stickinessPct = mau > 0 ? Number(((wau / mau) * 100).toFixed(1)) : 0;

      // Duration distribution buckets
      const buckets = {
        under2m: 0,
        min2to10: 0,
        min10to20: 0,
        over20m: 0,
      };
      for (const sec of durations) {
        if (sec < 120) buckets.under2m += 1;
        else if (sec < 600) buckets.min2to10 += 1;
        else if (sec < 1200) buckets.min10to20 += 1;
        else buckets.over20m += 1;
      }

      // Cohort retention checkpoints (Day 1, Day 3, Day 7, Day 14, Day 30)
      const checkpoints = [1, 3, 7, 14, 30];
      const cohortCurve = checkpoints.map((day) => {
        if (activeUsersCount === 0) return { day: `Day ${day}`, dayNum: day, retainedPct: 0 };
        let retained = 0;
        for (const span of retentionSpansDays) {
          if (span >= day - 0.5) retained += 1;
        }
        return {
          day: `Day ${day}`,
          dayNum: day,
          retainedPct: Number(((retained / activeUsersCount) * 100).toFixed(1)),
        };
      });

      return {
        role: targetRole,
        registeredUsers: roleUsers.length,
        activeUsers: activeUsersCount,
        totalSessions: roleSessions.length,
        totalClicks: roleClicks.length,
        avgClicksPerSession:
          roleSessions.length > 0 ? Number((roleClicks.length / roleSessions.length).toFixed(1)) : 0,
        avgSessionDurationSec,
        medianSessionDurationSec,
        avgRetentionPeriodDays,
        maxRetentionPeriodDays,
        returnRatePct,
        dau,
        wau,
        mau,
        stickinessPct,
        durationBuckets: [
          { label: '< 2 min', count: buckets.under2m },
          { label: '2–10 min', count: buckets.min2to10 },
          { label: '10–20 min', count: buckets.min10to20 },
          { label: '20+ min', count: buckets.over20m },
        ],
        cohortCurve,
      };
    };

    const studentRetention = computeRoleRetention('STUDENT');
    const mentorRetention = computeRoleRetention('MENTOR');

    // Merge cohort curve for side-by-side chart
    const cohortComparison = studentRetention.cohortCurve.map((pt, idx) => ({
      day: pt.day,
      studentRetentionPct: pt.retainedPct,
      mentorRetentionPct: mentorRetention.cohortCurve[idx]?.retainedPct ?? 0,
    }));

    // 3. Daily Trend (clicks & sessions over days in range)
    const trendDays = range === '7d' ? 7 : range === '14d' ? 14 : 30;
    const dailyMap = new Map<
      string,
      {
        date: string;
        label: string;
        studentClicks: number;
        mentorClicks: number;
        studentSessions: number;
        mentorSessions: number;
      }
    >();

    for (let i = trendDays - 1; i >= 0; i--) {
      const d = new Date(now - i * DAY_MS);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyMap.set(iso, {
        date: iso,
        label,
        studentClicks: 0,
        mentorClicks: 0,
        studentSessions: 0,
        mentorSessions: 0,
      });
    }

    for (const ev of clicks) {
      const iso = ev.createdAt.toISOString().slice(0, 10);
      const entry = dailyMap.get(iso);
      if (entry) {
        if (ev.userRole === 'STUDENT') entry.studentClicks += 1;
        else if (ev.userRole === 'MENTOR') entry.mentorClicks += 1;
      }
    }

    for (const sess of sessions) {
      const iso = sess.startedAt.toISOString().slice(0, 10);
      const entry = dailyMap.get(iso);
      if (entry) {
        if (sess.userRole === 'STUDENT') entry.studentSessions += 1;
        else if (sess.userRole === 'MENTOR') entry.mentorSessions += 1;
      }
    }

    const dailyTrend = Array.from(dailyMap.values());

    // 4. User Directory with individual retention period & favorite tab
    const sessionsByUser = new Map<string, typeof sessions>();
    for (const s of sessions) {
      if (!s.userId) continue;
      const list = sessionsByUser.get(s.userId) || [];
      list.push(s);
      sessionsByUser.set(s.userId, list);
    }

    const clicksByUser = new Map<string, typeof clicks>();
    for (const c of clicks) {
      if (!c.userId) continue;
      const list = clicksByUser.get(c.userId) || [];
      list.push(c);
      clicksByUser.set(c.userId, list);
    }

    const userDirectory = users.map((u) => {
      const uSess = (sessionsByUser.get(u.id) || []).sort(
        (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
      );
      const uClicks = clicksByUser.get(u.id) || [];

      const totalActiveSec = uSess.reduce((acc, s) => acc + s.durationSec, 0);
      const avgSessionSec = uSess.length > 0 ? Math.round(totalActiveSec / uSess.length) : 0;
      const firstSeenAt = uSess.length > 0 ? uSess[0].startedAt : u.createdAt;
      const lastSeenAt = uSess.length > 0 ? uSess[uSess.length - 1].lastSeenAt : null;
      const retentionDays = lastSeenAt
        ? Number(Math.max(0, (lastSeenAt.getTime() - firstSeenAt.getTime()) / DAY_MS).toFixed(1))
        : 0;

      // Determine user's #1 most clicked tab
      const freq = new Map<string, { label: string; count: number }>();
      for (const c of uClicks) {
        const cur = freq.get(c.tabKey) || { label: c.tabLabel, count: 0 };
        cur.count += 1;
        freq.set(c.tabKey, cur);
      }
      let favoriteTab = '—';
      let favoriteTabCount = 0;
      for (const v of Array.from(freq.values())) {
        if (v.count > favoriteTabCount) {
          favoriteTabCount = v.count;
          favoriteTab = v.label;
        }
      }

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        avatarUrl: u.avatarUrl,
        headline: u.headline,
        location: u.location,
        createdAt: u.createdAt.toISOString(),
        verificationStatus: u.mentorProfile?.verificationStatus || null,
        company: u.mentorProfile?.company || null,
        academicLevel: u.studentProfile?.academicLevel || null,
        sessionsCount: uSess.length,
        totalClicks: uClicks.length,
        avgSessionSec,
        totalActiveSec,
        retentionDays,
        lastSeenAt: lastSeenAt ? lastSeenAt.toISOString() : null,
        favoriteTab,
        favoriteTabCount,
      };
    });

    log.debug('Admin analytics computed', {
      range,
      tabCount: tabBreakdown.length,
      totalClicks: clicks.length,
      totalSessions: sessions.length,
      duration_ms: Date.now() - start,
    });

    return NextResponse.json({
      range,
      summary: {
        totalClicks: clicks.length,
        totalStudentClicks,
        totalMentorClicks,
        totalGuestClicks,
        totalAdminClicks,
        totalSessions: sessions.length,
        mostClickedOverall: topOverallTabs[0] || null,
        mostClickedStudent: topStudentTabs[0] || null,
        mostClickedMentor: topMentorTabs[0] || null,
      },
      tabBreakdown,
      topOverallTabs,
      topStudentTabs,
      topMentorTabs,
      retention: {
        student: studentRetention,
        mentor: mentorRetention,
        cohortComparison,
      },
      dailyTrend,
      userDirectory,
    });
  } catch (error: any) {
    if (
      error instanceof Error &&
      (error.message?.includes('Dynamic server usage') ||
        (error as any)?.digest === 'DYNAMIC_SERVER_USAGE')
    ) {
      throw error;
    }
    log.error('Admin Analytics GET error', {
      error: formatError(error),
      duration_ms: Date.now() - start,
    });
    return NextResponse.json(
      { error: error?.message || 'Failed to compute admin analytics' },
      { status: 500 },
    );
  }
}
