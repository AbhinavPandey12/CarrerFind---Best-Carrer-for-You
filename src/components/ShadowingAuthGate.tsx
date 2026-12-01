'use client';

import React from 'react';
import Link from 'next/link';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { Lock, LogIn, GraduationCap, Briefcase, Calendar } from 'lucide-react';

interface ShadowingAuthGateProps {
  redirectTo: string;
  onAuthenticated?: () => void;
}

export default function ShadowingAuthGate({
  redirectTo,
  onAuthenticated,
}: ShadowingAuthGateProps) {
  const loginHref = `/auth/login?redirect=${encodeURIComponent(redirectTo)}&reason=job-shadowing`;
  const studentRegisterHref = `/auth/login?mode=signup&role=STUDENT&redirect=${encodeURIComponent(redirectTo)}`;
  const mentorRegisterHref = `/auth/login?mode=signup&role=MENTOR&redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-12">
      <div className="rounded-3xl glass-panel p-6 sm:p-10 border border-emerald-500/30 bg-gradient-to-br from-emerald-950/25 via-slate-900 to-indigo-950/20 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
          <Lock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Calendar className="w-3.5 h-3.5" />
            <span>Sign In Required for Job Shadowing</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Sign In to Access Job Shadowing
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
            To protect verified industry hosts and keep scheduling authentic, please sign in or create an account as a{' '}
            <strong className="text-white">Student / User / Professional</strong> or{' '}
            <strong className="text-white">Mentor</strong> before browsing or booking job shadowing sessions.
          </p>
        </div>

        <div className="max-w-sm mx-auto space-y-3 pt-2">
          <Link
            href={loginHref}
            className="w-full py-3 px-5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Gmail &amp; Password</span>
          </Link>

          <GoogleSignInButton
            defaultRole="STUDENT"
            redirectTo={redirectTo}
            label="Continue with Google"
            onAuthenticated={onAuthenticated}
          />

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Link
              href={studentRegisterHref}
              className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-indigo-300 border border-indigo-500/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Join as Student / User</span>
            </Link>
            <Link
              href={mentorRegisterHref}
              className="py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-emerald-300 border border-emerald-500/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Join as Mentor</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
