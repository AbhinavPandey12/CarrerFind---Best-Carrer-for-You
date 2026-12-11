'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';

export type AvatarRole = 'STUDENT' | 'MENTOR' | 'ADMIN';
export type AvatarGender = 'MALE' | 'FEMALE';
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ProfileAvatarProps {
  name?: string | null;
  role?: AvatarRole | string | null;
  gender?: AvatarGender | string | null;
  size?: AvatarSize;
  verified?: boolean;
  className?: string;
}

const CONTAINER_SIZES: Record<AvatarSize, string> = {
  xs: 'w-7 h-7 rounded-full',
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-12 h-12 rounded-2xl',
  lg: 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl',
  xl: 'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl',
};

const ICON_SIZES: Record<AvatarSize, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-8 h-8 sm:w-9 sm:h-9',
  xl: 'w-10 h-10 sm:w-12 sm:h-12',
};

const BADGE_SIZES: Record<AvatarSize, string> = {
  xs: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5',
  sm: 'w-4 h-4 -bottom-1 -right-1',
  md: 'w-5 h-5 -bottom-1 -right-1',
  lg: 'w-5 h-5 -bottom-1 -right-1',
  xl: 'w-6 h-6 -bottom-1 -right-1',
};

function normalizeRole(role?: string | null): AvatarRole {
  if (role === 'MENTOR' || role === 'ADMIN') return role;
  return 'STUDENT';
}

function normalizeGender(gender?: string | null): AvatarGender {
  return String(gender || '').toUpperCase() === 'FEMALE' ? 'FEMALE' : 'MALE';
}

function RoleGenderGlyph({
  role,
  gender,
  className,
}: {
  role: AvatarRole;
  gender: AvatarGender;
  className: string;
}) {
  // Clean minimalist monochrome vector icons matching crisp line-art silhouette style
  if (role === 'STUDENT' && gender === 'MALE') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {/* Neat short male hair + head */}
        <path
          d="M17.5 14.5C17.5 10.2 20.4 7.5 24.4 7.5C27.8 7.5 30.8 9.6 31.2 13.5C31.4 13.5 31.6 13.7 31.6 14.2C31.6 14.8 31.2 15.2 30.7 15.3C30.2 19 27.6 21.5 24 21.5C20.4 21.5 17.8 19 17.3 15.3C16.8 15.2 16.4 14.8 16.4 14.2C16.4 13.7 16.6 13.5 16.8 13.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.2 13.2C18.2 9.4 21.2 7.5 24.6 7.5C28.4 7.5 31.2 9.8 31.2 13.2C29.4 11.6 26.8 11.2 23.8 11.6C21.2 12 19 12.6 17.2 13.2Z"
          fill="currentColor"
        />
        {/* Shoulders */}
        <path
          d="M11 32.5C11.8 27 16.2 24.2 24 24.2C31.8 24.2 36.2 27 37 32.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Laptop in front */}
        <rect
          x="13"
          y="27"
          width="22"
          height="13.5"
          rx="2.2"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <path d="M10 40.5H38" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="33.8" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  if (role === 'STUDENT' && gender === 'FEMALE') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {/* Female hair silhouette + head */}
        <path
          d="M15.8 21.5C15.2 18.8 15.2 13.6 17.3 10.6C19 8.2 21.4 7.2 24 7.2C26.6 7.2 29 8.2 30.7 10.6C32.8 13.6 32.8 18.8 32.2 21.5"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18.4 14.2C18.4 18.5 20.8 21.5 24 21.5C27.2 21.5 29.6 18.5 29.6 14.2C29.6 11.4 27.2 9.8 24 9.8C20.8 9.8 18.4 11.4 18.4 14.2Z"
          stroke="currentColor"
          strokeWidth="2.3"
          fill="none"
        />
        {/* Shoulders */}
        <path
          d="M11.5 32.5C12.3 27 16.5 24.4 24 24.4C31.5 24.4 35.7 27 36.5 32.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Laptop in front */}
        <rect
          x="13"
          y="27"
          width="22"
          height="13.5"
          rx="2.2"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <path d="M10 40.5H38" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="33.8" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  if (role === 'MENTOR' && gender === 'MALE') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {/* Executive male head + hair */}
        <path
          d="M17.5 14C18.2 9.8 21 8 24.2 8C27.8 8 30.6 10 30.8 14C29 12.6 26.5 12.1 23.6 12.4C21.2 12.6 19.2 13.2 17.5 14Z"
          fill="currentColor"
        />
        <circle cx="24" cy="15.2" r="6.6" stroke="currentColor" strokeWidth="2.4" />
        {/* Tailored suit jacket & tie */}
        <path
          d="M10 40V36.2C10 30.2 15.6 26.4 24 26.4C32.4 26.4 38 30.2 38 36.2V40"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.2 27L24 35.5L28.8 27"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 27.5V39.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (role === 'MENTOR' && gender === 'FEMALE') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {/* Executive female hair silhouette + head */}
        <path
          d="M15.6 23.2C14.8 19.5 15 13.4 17.3 10.4C19 8.2 21.4 7.4 24 7.4C26.6 7.4 29 8.2 30.7 10.4C33 13.4 33.2 19.5 32.4 23.2"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18.4 14.8C18.4 19 20.8 22 24 22C27.2 22 29.6 19 29.6 14.8C29.6 11.8 27.2 10.2 24 10.2C20.8 10.2 18.4 11.8 18.4 14.8Z"
          stroke="currentColor"
          strokeWidth="2.3"
        />
        {/* Tailored blazer & lapel */}
        <path
          d="M10.5 40V36C10.5 30.2 16 26.6 24 26.6C32 26.6 37.5 30.2 37.5 36V40"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 27.2L24 34.8L28.5 27.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (role === 'ADMIN' && gender === 'FEMALE') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {/* Female Admin silhouette + security shield */}
        <path
          d="M14.5 21.5C13.9 18.2 14.1 13 16.2 10.2C17.8 8.2 20 7.4 22.3 7.4C24.6 7.4 26.8 8.2 28.4 10.2C30.5 13 30.7 18.2 30.1 21.5"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="22.3" cy="15.2" r="5.5" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M9.5 39.5V35.5C9.5 30 14.6 26.5 22.3 26.5C24.8 26.5 27 26.9 28.8 27.6"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Admin shield emblem */}
        <path
          d="M34 26.5L39.5 28.8V33.6C39.5 37 37 39.4 34 40.5C31 39.4 28.5 37 28.5 33.6V28.8L34 26.5Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M31.8 33.5L33.4 35.1L36.5 31.8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // ADMIN + MALE
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Male Admin silhouette + security shield */}
      <path
        d="M16 14C16.6 10 19.2 8.2 22.4 8.2C25.8 8.2 28.4 10 28.6 14C26.9 12.7 24.6 12.2 21.9 12.5C19.6 12.7 17.6 13.2 16 14Z"
        fill="currentColor"
      />
      <circle cx="22.3" cy="15.2" r="6" stroke="currentColor" strokeWidth="2.3" />
      <path
        d="M9.5 39.5V35.5C9.5 30 14.6 26.5 22.3 26.5C24.8 26.5 27 26.9 28.8 27.6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M34 26.5L39.5 28.8V33.6C39.5 37 37 39.4 34 40.5C31 39.4 28.5 37 28.5 33.6V28.8L34 26.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M31.8 33.5L33.4 35.1L36.5 31.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ProfileAvatar = React.memo(function ProfileAvatar({
  name,
  role = 'STUDENT',
  gender = 'MALE',
  size = 'md',
  verified = false,
  className = '',
}: ProfileAvatarProps) {
  const normalizedRole = normalizeRole(role);
  const normalizedGender = normalizeGender(gender);

  const roleSurfaceClass =
    normalizedRole === 'MENTOR'
      ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300'
      : normalizedRole === 'ADMIN'
      ? 'bg-amber-500/15 border border-amber-500/35 text-amber-300'
      : 'bg-indigo-500/15 border border-indigo-500/35 text-indigo-300';

  return (
    <div
      className={`relative inline-flex shrink-0 ${className}`}
      aria-label={name ? `${name} (${normalizedRole.toLowerCase()} ${normalizedGender.toLowerCase()})` : 'User profile icon'}
    >
      <div
        className={`${CONTAINER_SIZES[size]} ${roleSurfaceClass} flex items-center justify-center shadow-sm`}
      >
        <RoleGenderGlyph
          role={normalizedRole}
          gender={normalizedGender}
          className={ICON_SIZES[size]}
        />
      </div>

      {verified && (
        <span
          title="Verified Industry Mentor"
          className={`absolute ${BADGE_SIZES[size]} rounded-full bg-emerald-600 border-2 border-white dark:border-[#0b0f19] flex items-center justify-center shadow-sm`}
        >
          <ShieldCheck className="w-3 h-3 text-white" />
        </span>
      )}
    </div>
  );
});

export default ProfileAvatar;
