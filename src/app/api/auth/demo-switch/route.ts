import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

const log = logger('API:Auth:DemoSwitch');

export async function POST() {
  log.warn('DemoSwitch endpoint called while disabled');
  return NextResponse.json(
    { success: false, error: 'Persona switching is disabled. Please sign in with your account.' },
    { status: 410 },
  );
}
