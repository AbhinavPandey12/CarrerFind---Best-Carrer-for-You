import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSessionCookie } from '@/lib/auth';
import { logger, formatError } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const log = logger('API:Auth:GoogleCallback');

function safeRedirectPath(raw: string | null | undefined, fallback: string): string {
  if (!raw || typeof raw !== 'string') return fallback;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return fallback;
}

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get('code');
  const rawState = searchParams.get('state');

  let role: 'STUDENT' | 'MENTOR' = 'STUDENT';
  let gender: 'MALE' | 'FEMALE' = 'MALE';
  let redirectTo = '/student/dashboard';

  if (rawState) {
    try {
      const parsed = JSON.parse(Buffer.from(rawState, 'base64url').toString('utf8'));
      role = parsed?.role === 'MENTOR' ? 'MENTOR' : 'STUDENT';
      gender = parsed?.gender === 'FEMALE' ? 'FEMALE' : 'MALE';
      redirectTo = safeRedirectPath(
        parsed?.redirect,
        role === 'MENTOR' ? '/mentor/dashboard' : '/student/dashboard',
      );
    } catch {
      // Ignore malformed state
    }
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/auth/login?error=google_oauth_unavailable`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok || !tokenJson.access_token) {
      return NextResponse.redirect(`${origin}/auth/login?error=google_token_failed`);
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    const profile = await profileRes.json();
    const email = String(profile?.email || '').trim().toLowerCase();

    if (!email) {
      return NextResponse.redirect(`${origin}/auth/login?error=google_email_missing`);
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (user?.role === 'ADMIN') {
      return NextResponse.redirect(`${origin}/auth/login?error=admin_password_required`);
    }

    if (!user) {
      const randomSecret = crypto.randomBytes(24).toString('hex');
      const passwordHash = await bcrypt.hash(randomSecret, 10);
      const displayName = String(profile?.name || email.split('@')[0]);

      user = await prisma.user.create({
        data: {
          email,
          name: displayName,
          passwordHash,
          role,
          gender,
          headline: role === 'MENTOR' ? 'Industry Mentor' : 'Student & Career Explorer',
        },
      });

      if (role === 'STUDENT') {
        await prisma.studentProfile.create({
          data: { userId: user.id, academicLevel: 'Undergraduate' },
        });
      } else {
        await prisma.mentorProfile.create({
          data: {
            userId: user.id,
            company: 'Verified Google Partner',
            title: 'Industry Professional',
            industry: 'Technology & Engineering',
            experienceYears: 4,
            aboutDayInLife: 'Mentoring future talent through job shadowing.',
            verificationStatus: 'PENDING',
            isVerified: false,
            offersVirtual: true,
            offersInPerson: false,
          },
        });
      }
    } else if (user.gender !== gender) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { gender },
      });
    }

    const cookieHeader = createSessionCookie(user);
    log.info('Google OAuth callback succeeded', { userId: user.id, role: user.role });

    const response = NextResponse.redirect(`${origin}${redirectTo}`);
    response.headers.set('Set-Cookie', cookieHeader);
    return response;
  } catch (err) {
    log.error('Google OAuth callback error', { error: formatError(err) });
    return NextResponse.redirect(`${origin}/auth/login?error=google_callback_error`);
  }
}
