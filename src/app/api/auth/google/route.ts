import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSessionCookie } from '@/lib/auth';
import { logger, formatError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const log = logger('API:Auth:Google');

function safeRedirectPath(raw: string | null | undefined, fallback: string): string {
  if (!raw || typeof raw !== 'string') return fallback;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return fallback;
}

/**
 * GET /api/auth/google
 * Checks whether native Google OAuth env vars are configured. If `?start=1`
 * and configured, redirects to Google's OAuth 2.0 authorization endpoint.
 */
export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const configured = Boolean(clientId && clientSecret);

  if (searchParams.get('start') === '1' && configured) {
    const role = searchParams.get('role') === 'MENTOR' ? 'MENTOR' : 'STUDENT';
    const rawGender = String(searchParams.get('gender') || '').toUpperCase();
    const gender = rawGender === 'FEMALE' ? 'FEMALE' : 'MALE';
    const redirect = safeRedirectPath(
      searchParams.get('redirect'),
      role === 'MENTOR' ? '/mentor/dashboard' : '/student/dashboard',
    );
    const state = Buffer.from(JSON.stringify({ role, gender, redirect })).toString('base64url');
    const redirectUri = `${origin}/api/auth/google/callback`;

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId!);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('prompt', 'select_account');
    authUrl.searchParams.set('state', state);

    return NextResponse.redirect(authUrl.toString());
  }

  return NextResponse.json({ configured });
}

/**
 * POST /api/auth/google
 * Completes Google Sign-In for STUDENT or MENTOR accounts (never ADMIN).
 */
export async function POST(req: Request) {
  const start = Date.now();
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON request body' }, { status: 400 });
    }

    const email = String(body?.email || '').trim().toLowerCase();
    const name = String(body?.name || '').trim();
    const requestedRole = body?.role === 'MENTOR' ? 'MENTOR' : 'STUDENT';
    const normalizedGender = String(body?.gender || '').trim().toUpperCase();
    const company = String(body?.company || '').trim();
    const title = String(body?.title || '').trim();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid Google email address is required.' },
        { status: 400 },
      );
    }

    if (normalizedGender !== 'MALE' && normalizedGender !== 'FEMALE') {
      return NextResponse.json(
        { success: false, error: 'Please select your gender (Male or Female).' },
        { status: 400 },
      );
    }

    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (user?.role === 'ADMIN') {
      log.warn('Google sign-in blocked for ADMIN account');
      return NextResponse.json(
        {
          success: false,
          error: 'Administrator accounts must sign in with username and password.',
        },
        { status: 403 },
      );
    }

    if (!user) {
      const displayName =
        name ||
        email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

      const randomSecret = crypto.randomBytes(24).toString('hex');
      const passwordHash = await bcrypt.hash(randomSecret, 10);

      user = await prisma.user.create({
        data: {
          email,
          name: displayName,
          passwordHash,
          role: requestedRole,
          gender: normalizedGender,
          headline:
            requestedRole === 'MENTOR'
              ? `${title || 'Industry Mentor'} at ${company || 'Verified Partner'}`
              : 'Student & Career Explorer (Google Sign-In)',
        },
      });

      if (requestedRole === 'STUDENT') {
        await prisma.studentProfile.create({
          data: {
            userId: user.id,
            academicLevel: 'Undergraduate',
          },
        });
      } else {
        await prisma.mentorProfile.create({
          data: {
            userId: user.id,
            company: company || 'Google Workspace Partner',
            title: title || 'Industry Professional',
            industry: 'Technology & Engineering',
            experienceYears: 4,
            aboutDayInLife: 'Mentoring aspiring professionals and hosting job shadowing sessions.',
            verificationStatus: 'PENDING',
            isVerified: false,
            offersVirtual: true,
            offersInPerson: false,
          },
        });
      }
    }

    if (user.gender !== normalizedGender) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { gender: normalizedGender },
      });
    }

    const cookieHeader = createSessionCookie(user);
    log.info('Google authentication succeeded', {
      userId: user.id,
      role: user.role,
      duration_ms: Date.now() - start,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        gender: user.gender,
        headline: user.headline,
      },
    });
    response.headers.set('Set-Cookie', cookieHeader);
    return response;
  } catch (error: any) {
    log.error('Google authentication error', {
      error: formatError(error),
      duration_ms: Date.now() - start,
    });
    return NextResponse.json(
      { success: false, error: error?.message || 'Google sign-in failed' },
      { status: 500 },
    );
  }
}
