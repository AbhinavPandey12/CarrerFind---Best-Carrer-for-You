import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { logger, formatError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const log = logger('API:Analytics:Track');

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (!raw) {
      return NextResponse.json({ ok: false, error: 'Empty body' }, { status: 400 });
    }

    let body: any;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
    }

    const user = await getCurrentUser();
    const userId = user?.id ?? null;
    const userRole = user?.role ?? 'GUEST';

    const {
      type,
      sessionToken,
      route = '/',
      tabKey,
      tabLabel,
      tabCategory = 'navigation',
      durationDeltaSec = 0,
      source = 'Client',
      message,
      metadata,
    } = body;

    const clampedDelta = Math.max(0, Math.min(300, Math.round(Number(durationDeltaSec) || 0)));
    const userAgent = req.headers.get('user-agent')?.slice(0, 250) ?? null;

    let sessionRecord: { id: string } | null = null;
    if (sessionToken && typeof sessionToken === 'string') {
      const existing = await prisma.userSession.findUnique({
        where: { sessionToken },
        select: { id: true, userId: true, userRole: true },
      });

      if (existing) {
        sessionRecord = await prisma.userSession.update({
          where: { sessionToken },
          data: {
            lastSeenAt: new Date(),
            lastRoute: String(route).slice(0, 200),
            durationSec: { increment: clampedDelta },
            pageViews: type === 'page_view' ? { increment: 1 } : undefined,
            tabClicks: type === 'tab_click' ? { increment: 1 } : undefined,
            // Upgrade guest session if user authenticated mid-session
            userId: userId ?? existing.userId,
            userRole: userId ? userRole : existing.userRole,
          },
          select: { id: true },
        });
      } else {
        sessionRecord = await prisma.userSession.create({
          data: {
            sessionToken,
            userId,
            userRole,
            durationSec: clampedDelta,
            pageViews: 1,
            tabClicks: type === 'tab_click' ? 1 : 0,
            entryRoute: String(route).slice(0, 200),
            lastRoute: String(route).slice(0, 200),
            userAgent,
          },
          select: { id: true },
        });
      }
    }

    if (type === 'tab_click' && tabKey && tabLabel) {
      await prisma.tabClickEvent.create({
        data: {
          userId,
          userRole,
          tabKey: String(tabKey).slice(0, 120),
          tabLabel: String(tabLabel).slice(0, 160),
          tabCategory: String(tabCategory).slice(0, 60),
          route: String(route).slice(0, 200),
          sessionId: sessionRecord?.id ?? null,
        },
      });
    } else if (type === 'error' && message) {
      await prisma.systemLog.create({
        data: {
          level: 'ERROR',
          source: String(source).slice(0, 100),
          message: String(message).slice(0, 500),
          route: String(route).slice(0, 200),
          userId,
          userRole,
          metadata: metadata ? JSON.stringify(metadata).slice(0, 2000) : null,
        },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    if (
      error instanceof Error &&
      (error.message?.includes('Dynamic server usage') ||
        (error as any)?.digest === 'DYNAMIC_SERVER_USAGE')
    ) {
      throw error;
    }
    log.warn('Analytics track failed', { error: formatError(error) });
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
