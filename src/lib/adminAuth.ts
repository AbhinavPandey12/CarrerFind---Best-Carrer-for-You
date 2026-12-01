import { NextResponse } from 'next/server';
import { getCurrentUser, AuthSessionUser } from './auth';

export async function requireAdmin(): Promise<
  | { user: AuthSessionUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: 'Authentication required. Please sign in with an Admin account.' },
        { status: 401 },
      ),
    };
  }

  if (user.role !== 'ADMIN') {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: 'Admin access required. Insufficient permissions.' },
        { status: 403 },
      ),
    };
  }

  return { user, errorResponse: null };
}
