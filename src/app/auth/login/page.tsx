'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { track, trackError } from '@/lib/telemetry';
import {
  Compass,
  Lock,
  Mail,
  ArrowRight,
  GraduationCap,
  Briefcase,
  AlertCircle,
  Calendar,
} from 'lucide-react';

function safeRedirect(raw: string | null): string | undefined {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return undefined;
  return raw;
}

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = safeRedirect(searchParams.get('redirect'));
  const reason = searchParams.get('reason');
  const oauthError = searchParams.get('error');
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const initialRole = searchParams.get('role') === 'MENTOR' ? 'MENTOR' : 'STUDENT';

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [role, setRole] = useState<'STUDENT' | 'MENTOR'>(initialRole);
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | ''>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    oauthError === 'admin_password_required'
      ? 'Administrator accounts must sign in with email and password.'
      : oauthError
      ? 'Google sign-in could not be completed. Please try again.'
      : null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (gender !== 'MALE' && gender !== 'FEMALE') {
      setErrorMsg('Please select your gender (Male or Female) to continue.');
      return;
    }
    try {
      setLoading(true);
      const endpoint = mode === 'signup' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'signup' ? { email, password, role, gender } : { email, password, gender };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || (mode === 'signup' ? 'Sign up failed' : 'Invalid email or password'));
      }

      track(mode === 'signup' ? 'user_registered' : 'user_logged_in', {
        role: data.user?.role,
      });

      if (data.user?.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (redirectParam) {
        router.push(redirectParam);
      } else if (data.user?.role === 'MENTOR') {
        router.push('/mentor/dashboard');
      } else {
        router.push('/student/dashboard');
      }
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message);
      trackError(err, { component: 'LoginPage', action: mode });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-lg">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">CareerFind</span>
          </Link>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {mode === 'signin' ? 'Sign In to CareerFind' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-slate-400">
            {mode === 'signin'
              ? 'Sign in with your Gmail and password'
              : 'Sign up as a Student / Professional or Mentor'}
          </p>
        </div>

        {reason === 'job-shadowing' && (
          <div className="p-3.5 rounded-2xl glass-panel border border-emerald-500/30 bg-emerald-950/20 text-xs text-emerald-200 flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Please sign in or sign up as a <strong>Student / Professional</strong> or{' '}
              <strong>Mentor</strong> to access Job Shadowing.
            </span>
          </div>
        )}

        {/* Mode Toggle: Sign In vs Sign Up */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl glass-panel border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${
              mode === 'signin'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form Card */}
        <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <span className="text-xs font-semibold text-slate-300 block mb-2">
                Select Role
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    role === 'STUDENT'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-indigo-400" />
                  <span>Student / Professional</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('MENTOR')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    role === 'MENTOR'
                      ? 'bg-emerald-600/20 border-emerald-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4 text-emerald-400" />
                  <span>Mentor</span>
                </button>
              </div>
            </div>
          )}

          <GoogleSignInButton
            defaultRole={role}
            defaultGender={gender}
            redirectTo={redirectParam}
            label="Continue with Google"
          />

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-800" />
            <span className="mx-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              or with gmail &amp; password
            </span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-300">
                  Gender <span className="text-rose-400">*</span>
                </span>
                <span className="text-[10px] text-slate-400">Required</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Gender" aria-required="true">
                <button
                  type="button"
                  role="radio"
                  aria-checked={gender === 'MALE'}
                  onClick={() => {
                    setGender('MALE');
                    if (errorMsg?.includes('gender')) setErrorMsg(null);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    gender === 'MALE'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white ring-1 ring-indigo-500/40'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={gender === 'FEMALE'}
                  onClick={() => {
                    setGender('FEMALE');
                    if (errorMsg?.includes('gender')) setErrorMsg(null);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    gender === 'FEMALE'
                      ? 'bg-indigo-600/20 border-indigo-500 text-white ring-1 ring-indigo-500/40'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Gmail Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={mode === 'signup' ? 6 : undefined}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : '••••••••'}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5"
            >
              <span>
                {loading
                  ? mode === 'signup'
                    ? 'Creating Account...'
                    : 'Signing In...'
                  : mode === 'signup'
                  ? 'Sign Up'
                  : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-400">
            {mode === 'signin' ? (
              <>
                New to CareerFind?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg(null);
                  }}
                  className="text-indigo-400 font-semibold hover:underline"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMsg(null);
                  }}
                  className="text-indigo-400 font-semibold hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[85vh] flex items-center justify-center text-slate-400 text-xs">
          Loading sign in...
        </div>
      }
    >
      <AuthForm />
    </Suspense>
  );
}
