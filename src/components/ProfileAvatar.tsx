'use client';

import React, { useState, useEffect } from 'react';
import { ShieldCheck, GraduationCap, Briefcase } from 'lucide-react';

export type AvatarRole = 'STUDENT' | 'MENTOR' | 'ADMIN';
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ProfileAvatarProps {
  src?: string | null;
  name?: string | null;
  role?: AvatarRole;
  size?: AvatarSize;
  verified?: boolean;
  showRoleBadge?: boolean;
  fallbackSrc?: string;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-7 h-7 rounded-full text-[10px]',
  sm: 'w-9 h-9 rounded-xl text-xs',
  md: 'w-12 h-12 rounded-2xl text-sm',
  lg: 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl text-base',
  xl: 'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl text-lg sm:text-xl',
};

const BADGE_SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5',
  sm: 'w-4 h-4 -bottom-1 -right-1',
  md: 'w-5 h-5 -bottom-1 -right-1',
  lg: 'w-5 h-5 -bottom-1 -right-1',
  xl: 'w-6 h-6 -bottom-1 -right-1',
};

function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return 'CF';
  const cleaned = name
    .replace(/^(Dr\.|Capt\.|Adv\.|Chef)\s+/i, '')
    .replace(/,\s*(MD|PE|PhD)$/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfileAvatar({
  src,
  name,
  role = 'STUDENT',
  size = 'md',
  verified = false,
  showRoleBadge = false,
  fallbackSrc,
  className = '',
}: ProfileAvatarProps) {
  const defaultRolePortrait =
    role === 'MENTOR'
      ? '/avatars/mentor-priya.jpg'
      : role === 'STUDENT'
      ? '/avatars/student-alex.jpg'
      : undefined;

  const resolvedInitialSrc = src || fallbackSrc || defaultRolePortrait || '';
  const [imgSrc, setImgSrc] = useState<string>(resolvedInitialSrc);
  const [imgFailed, setImgFailed] = useState<boolean>(!resolvedInitialSrc);

  useEffect(() => {
    const next = src || fallbackSrc || defaultRolePortrait || '';
    setImgSrc(next);
    setImgFailed(!next);
  }, [src, fallbackSrc, defaultRolePortrait]);

  const roleRing =
    role === 'MENTOR'
      ? 'ring-2 ring-emerald-500/35 border border-emerald-500/40'
      : role === 'ADMIN'
      ? 'ring-2 ring-amber-500/40 border border-amber-500/40'
      : 'ring-2 ring-indigo-500/35 border border-indigo-500/40';

  const monogramGradient =
    role === 'MENTOR'
      ? 'from-emerald-700 via-teal-700 to-slate-900 text-emerald-50'
      : role === 'ADMIN'
      ? 'from-amber-600 via-indigo-700 to-slate-900 text-amber-50'
      : 'from-indigo-600 via-violet-700 to-slate-900 text-indigo-50';

  const handleImgError = () => {
    if (defaultRolePortrait && imgSrc !== defaultRolePortrait) {
      setImgSrc(defaultRolePortrait);
      return;
    }
    setImgFailed(true);
  };

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {!imgFailed && imgSrc ? (
        <div
          className={`${SIZE_CLASSES[size]} ${roleRing} overflow-hidden bg-slate-200 dark:bg-slate-800 shadow-md relative`}
        >
          <img
            src={imgSrc}
            alt={name || 'Profile portrait'}
            onError={handleImgError}
            className="w-full h-full object-cover object-top"
          />
        </div>
      ) : (
        <div
          aria-label={name || 'Profile avatar'}
          className={`${SIZE_CLASSES[size]} ${roleRing} bg-gradient-to-br ${monogramGradient} flex items-center justify-center font-bold tracking-tight shadow-md select-none`}
        >
          <span>{getInitials(name)}</span>
        </div>
      )}

      {verified && (
        <span
          title="Verified Industry Mentor"
          className={`absolute ${BADGE_SIZE_CLASSES[size]} rounded-full bg-emerald-600 border-2 border-white dark:border-[#0b0f19] flex items-center justify-center shadow-sm`}
        >
          <ShieldCheck className="w-3 h-3 text-white" />
        </span>
      )}

      {!verified && showRoleBadge && (
        <span
          title={role === 'MENTOR' ? 'Mentor' : 'Student / Professional'}
          className={`absolute ${BADGE_SIZE_CLASSES[size]} rounded-full border-2 border-white dark:border-[#0b0f19] flex items-center justify-center shadow-sm ${
            role === 'MENTOR' ? 'bg-emerald-600' : role === 'ADMIN' ? 'bg-amber-600' : 'bg-indigo-600'
          }`}
        >
          {role === 'MENTOR' ? (
            <Briefcase className="w-2.5 h-2.5 text-white" />
          ) : (
            <GraduationCap className="w-2.5 h-2.5 text-white" />
          )}
        </span>
      )}
    </div>
  );
}
