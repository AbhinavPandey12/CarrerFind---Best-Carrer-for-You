'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useThemeMode } from '@/lib/useThemeMode';
import type { MilestoneCelebrationConfig } from './questionPresentation';
import styles from './assessment.module.css';
import { Sparkles, Award, Rocket } from 'lucide-react';

interface MilestoneCelebrationScreenProps {
  milestone: MilestoneCelebrationConfig;
  onComplete: () => void;
}

const DISPLAY_DURATION_MS = 2000;
const EXIT_FADE_MS = 220;

const TONE_THEME = {
  indigo: {
    darkBackdrop:
      'radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.24) 0%, rgba(49, 46, 129, 0.14) 36%, #060913 76%)',
    lightBackdrop:
      'radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.16) 0%, rgba(224, 231, 255, 0.65) 42%, #f8fafc 80%)',
    auraColor: 'rgba(99, 102, 241, 0.35)',
    ringBorder: 'border-indigo-400/50',
    medallionBg: 'bg-indigo-600 shadow-indigo-500/40',
    headingGradientDark: 'from-white via-indigo-100 to-indigo-300',
    headingGradientLight: 'from-slate-950 via-indigo-900 to-indigo-600',
    particleColors: ['#818cf8', '#a5b4fc', '#c084fc', '#38bdf8'],
    Icon: Sparkles,
  },
  purple: {
    darkBackdrop:
      'radial-gradient(circle at 50% 42%, rgba(168, 85, 247, 0.24) 0%, rgba(88, 28, 135, 0.14) 36%, #060913 76%)',
    lightBackdrop:
      'radial-gradient(circle at 50% 42%, rgba(168, 85, 247, 0.16) 0%, rgba(243, 232, 255, 0.7) 42%, #f8fafc 80%)',
    auraColor: 'rgba(168, 85, 247, 0.35)',
    ringBorder: 'border-purple-400/50',
    medallionBg: 'bg-purple-600 shadow-purple-500/40',
    headingGradientDark: 'from-white via-purple-100 to-fuchsia-300',
    headingGradientLight: 'from-slate-950 via-purple-900 to-indigo-700',
    particleColors: ['#c084fc', '#e879f9', '#818cf8', '#fbbf24'],
    Icon: Award,
  },
  emerald: {
    darkBackdrop:
      'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.22) 0%, rgba(6, 78, 59, 0.14) 36%, #060913 76%)',
    lightBackdrop:
      'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.16) 0%, rgba(209, 250, 229, 0.68) 42%, #f8fafc 80%)',
    auraColor: 'rgba(16, 185, 129, 0.35)',
    ringBorder: 'border-emerald-400/50',
    medallionBg: 'bg-emerald-600 shadow-emerald-500/40',
    headingGradientDark: 'from-white via-emerald-100 to-teal-300',
    headingGradientLight: 'from-slate-950 via-emerald-900 to-teal-700',
    particleColors: ['#34d399', '#6ee7b7', '#22d3ee', '#a5b4fc'],
    Icon: Rocket,
  },
} as const;

const CELEBRATION_PARTICLES = [
  { left: '16%', top: '24%', size: 8, delay: '0s', shape: 'circle' },
  { left: '24%', top: '68%', size: 10, delay: '0.4s', shape: 'diamond' },
  { left: '31%', top: '18%', size: 6, delay: '0.9s', shape: 'circle' },
  { left: '70%', top: '22%', size: 9, delay: '0.2s', shape: 'diamond' },
  { left: '82%', top: '36%', size: 7, delay: '1.1s', shape: 'circle' },
  { left: '76%', top: '72%', size: 10, delay: '0.6s', shape: 'diamond' },
  { left: '19%', top: '44%', size: 6, delay: '1.4s', shape: 'circle' },
  { left: '84%', top: '56%', size: 7, delay: '0.8s', shape: 'circle' },
];

export default function MilestoneCelebrationScreen({
  milestone,
  onComplete,
}: MilestoneCelebrationScreenProps) {
  const { isLight } = useThemeMode();
  const [mounted, setMounted] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const theme = TONE_THEME[milestone.tone];
  const EmblemIcon = theme.Icon;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const fadeTimer = setTimeout(() => {
      setIsExiting(true);
    }, DISPLAY_DURATION_MS - EXIT_FADE_MS);

    const completeTimer = setTimeout(() => {
      onCompleteRef.current();
    }, DISPLAY_DURATION_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [mounted, milestone.id]);

  const content = (
    <section
      role="status"
      aria-live="polite"
      aria-labelledby="milestone-celebration-heading"
      className={`fixed inset-0 z-[100] flex items-center justify-center p-6 overflow-hidden select-none ${
        isExiting ? styles.celebrationBackdropExit : styles.celebrationBackdrop
      }`}
      style={{
        background: isLight ? theme.lightBackdrop : theme.darkBackdrop,
      }}
    >
      {/* Subtle floating celebration accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {CELEBRATION_PARTICLES.map((p, i) => {
          const color = theme.particleColors[i % theme.particleColors.length];
          return (
            <span
              key={i}
              className={`absolute block ${styles.celebrationParticle}`}
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: color,
                borderRadius: p.shape === 'circle' ? '9999px' : '2px',
                animationDelay: p.delay,
                opacity: isLight ? 0.55 : 0.7,
              }}
            />
          );
        })}
      </div>

      {/* Prominently Centered Milestone Celebration Focal Point */}
      <div
        className={`relative z-10 max-w-2xl w-full text-center flex flex-col items-center space-y-6 ${styles.celebrationCenter}`}
      >
        {/* Multi-Ring Animated Medallion */}
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className={`absolute w-24 h-24 rounded-full border-2 ${theme.ringBorder} ${styles.celebrationRing}`}
          />
          <span
            aria-hidden="true"
            className="absolute w-32 h-32 rounded-full blur-2xl opacity-60 pointer-events-none"
            style={{ backgroundColor: theme.auraColor }}
          />
          <div
            className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl ${theme.medallionBg} shadow-2xl flex items-center justify-center text-white`}
          >
            <EmblemIcon className="w-10 h-10 sm:w-11 sm:h-11 text-white" />
          </div>
        </div>

        {/* Exact Milestone Message */}
        <div className="space-y-3 px-2">
          <h1
            id="milestone-celebration-heading"
            className={`text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight bg-gradient-to-br bg-clip-text text-transparent ${
              isLight ? theme.headingGradientLight : theme.headingGradientDark
            }`}
          >
            {milestone.message}
          </h1>
          <p
            className={`text-sm sm:text-base max-w-md mx-auto leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            {milestone.subtitle}
          </p>
        </div>
      </div>
    </section>
  );

  if (!mounted || typeof document === 'undefined') {
    return content;
  }

  return createPortal(content, document.body);
}
