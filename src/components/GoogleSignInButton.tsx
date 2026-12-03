'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { track, trackError } from '@/lib/telemetry';
import { GraduationCap, Briefcase, X, ArrowRight, AlertCircle } from 'lucide-react';

interface GoogleSignInButtonProps {
  defaultRole?: 'STUDENT' | 'MENTOR';
  defaultGender?: 'MALE' | 'FEMALE' | '';
  redirectTo?: string;
  label?: string;
  onAuthenticated?: () => void;
}

export default function GoogleSignInButton({
  defaultRole = 'STUDENT',
  defaultGender = '',
  redirectTo,
  label = 'Continue with Google',
  onAuthenticated,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [role, setRole] = useState<'STUDENT' | 'MENTOR'>(defaultRole);
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | ''>(defaultGender);
  const [googleEmail, setGoogleEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleTrigger = async () => {
    setErrorMsg(null);
    setRole(defaultRole);
    setGender(defaultGender || '');
    track('google_sign_in_initiated', { role: defaultRole });
    try {
      const res = await fetch('/api/auth/google');
      const data = await res.json();
      if (data.configured && (defaultGender === 'MALE' || defaultGender === 'FEMALE')) {
        const dest = redirectTo || (defaultRole === 'MENTOR' ? '/mentor/dashboard' : '/student/dashboard');
        window.location.href = `/api/auth/google?start=1&role=${defaultRole}&gender=${defaultGender}&redirect=${encodeURIComponent(dest)}`;
        return;
      }
    } catch {
      // Fallback to in-app Google Account Sign-In dialog
    }
    setModalOpen(true);
  };

  const handleGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (gender !== 'MALE' && gender !== 'FEMALE') {
      setErrorMsg('Please select your gender (Male or Female) to continue.');
      return;
    }
    try {
      setLoading(true);
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: googleEmail,
          role,
          gender,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google sign-in failed');
      }

      track('google_sign_in_completed', { role: data.user?.role || role });
      setModalOpen(false);
      if (onAuthenticated) {
        onAuthenticated();
      } else {
        const fallback =
          data.user?.role === 'MENTOR' ? '/mentor/dashboard' : '/student/dashboard';
        router.push(redirectTo || fallback);
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to sign in with Google');
      trackError(err, { component: 'GoogleSignInButton', action: 'handleGoogleSubmit' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleTrigger}
        className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 border border-slate-300 shadow-sm transition-all flex items-center justify-center gap-2.5"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        <span>{label}</span>
      </button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl glass-panel border border-slate-700 bg-slate-900/95 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <h3 className="text-sm font-bold text-white">Continue with Google</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleGoogleSubmit} className="space-y-4">
              <div>
                <span className="text-[11px] font-semibold text-slate-300 block mb-1.5">
                  Account Role
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('STUDENT')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                      role === 'STUDENT'
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Student / Professional</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('MENTOR')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                      role === 'MENTOR'
                        ? 'bg-emerald-600/20 border-emerald-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mentor</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Gender <span className="text-rose-400">*</span>
                  </span>
                  <span className="text-[10px] text-slate-400">Required</span>
                </div>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Gender" aria-required="true">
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
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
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
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Female
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Gmail Address</label>
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5"
              >
                <span>{loading ? 'Signing in...' : 'Continue'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
