import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createSessionCookie } from '@/lib/auth';
import { logger, formatError } from '@/lib/logger';

const log = logger('API:Auth:Register');

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'User';
  return (
    local
      .replace(/[._-]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase()) || 'User'
  );
}

export async function POST(req: Request) {
  const start = Date.now();
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      log.warn('Register: invalid JSON body');
      return NextResponse.json({ success: false, error: 'Invalid JSON request body' }, { status: 400 });
    }

    const { email, password, role, gender, name, headline, company, title, industry } = body;
    const normalizedGender = String(gender || '').trim().toUpperCase();

    if (!email || !password) {
      log.warn('Register: missing required fields', {
        hasEmail: !!email,
        hasPassword: !!password,
      });
      return NextResponse.json(
        { success: false, error: 'Gmail / email and password are required' },
        { status: 400 },
      );
    }

    if (normalizedGender !== 'MALE' && normalizedGender !== 'FEMALE') {
      log.warn('Register: missing or invalid gender');
      return NextResponse.json(
        { success: false, error: 'Please select your gender (Male or Female)' },
        { status: 400 },
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!normalizedEmail.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid Gmail or email address' },
        { status: 400 },
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      log.warn('Register: account already exists');
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists. Please sign in.' },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    // Only STUDENT or MENTOR can ever self-register
    const assignedRole = role === 'MENTOR' ? 'MENTOR' : 'STUDENT';
    const displayName = name && String(name).trim() ? String(name).trim() : deriveNameFromEmail(normalizedEmail);

    const user = await prisma.user.create({
      data: {
        name: displayName,
        email: normalizedEmail,
        passwordHash,
        role: assignedRole,
        gender: normalizedGender,
        headline:
          headline ||
          (assignedRole === 'STUDENT'
            ? 'Student & Career Explorer'
            : `${title || 'Industry Mentor'} at ${company || 'CareerFind Partner'}`),
      },
    });

    if (assignedRole === 'STUDENT') {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
          academicLevel: 'Undergraduate',
        },
      });
    } else if (assignedRole === 'MENTOR') {
      await prisma.mentorProfile.create({
        data: {
          userId: user.id,
          company: company || 'Industry Partner',
          title: title || 'Professional Mentor',
          industry: industry || 'Technology & Engineering',
          experienceYears: 4,
          aboutDayInLife: 'Mentoring aspiring professionals and hosting job shadowing sessions.',
          verificationStatus: 'PENDING',
          isVerified: false,
          offersVirtual: true,
          offersInPerson: false,
        },
      });
    }

    const cookieHeader = createSessionCookie(user);
    log.info('Register: account created successfully', {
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
    log.error('Register: unexpected error', { error: formatError(error), duration_ms: Date.now() - start });
    return NextResponse.json({ success: false, error: error?.message || 'Registration failed' }, { status: 500 });
  }
}
