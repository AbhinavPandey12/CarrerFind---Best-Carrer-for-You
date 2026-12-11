'use client';

import { useState, useEffect, useMemo } from 'react';

export type ThemeMode = 'dark' | 'light';

export interface ChartPalette {
  gridStroke: string;
  tickColor: string;
  axisMutedColor: string;
  legendColor: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
  tooltipMuted: string;
  cursorFill: string;
  radarStroke: string;
  radarFill: string;
  radarFillOpacity: number;
  series: [string, string, string, string, string];
  barRamp: [string, string, string, string];
  timelineNodeBg: string;
  timelineText: string;
  timelineMutedText: string;
}

const DARK_PALETTE: ChartPalette = {
  gridStroke: '#1e293b',
  tickColor: '#94a3b8',
  axisMutedColor: '#64748b',
  legendColor: '#cbd5e1',
  tooltipBg: '#0f172a',
  tooltipBorder: '#334155',
  tooltipText: '#f8fafc',
  tooltipMuted: '#94a3b8',
  cursorFill: 'rgba(99, 102, 241, 0.08)',
  radarStroke: '#818cf8',
  radarFill: '#6366f1',
  radarFillOpacity: 0.28,
  series: ['#818cf8', '#f472b6', '#34d399', '#fbbf24', '#22d3ee'],
  barRamp: ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd'],
  timelineNodeBg: '#020617',
  timelineText: '#cbd5e1',
  timelineMutedText: '#94a3b8',
};

const LIGHT_PALETTE: ChartPalette = {
  gridStroke: '#e2e8f0',
  tickColor: '#334155',
  axisMutedColor: '#475569',
  legendColor: '#1e293b',
  tooltipBg: '#ffffff',
  tooltipBorder: '#cbd5e1',
  tooltipText: '#0f172a',
  tooltipMuted: '#475569',
  cursorFill: 'rgba(79, 70, 229, 0.08)',
  radarStroke: '#4338ca',
  radarFill: '#4f46e5',
  radarFillOpacity: 0.22,
  series: ['#4338ca', '#be185d', '#047857', '#b45309', '#0e7490'],
  barRamp: ['#3730a3', '#4f46e5', '#6366f1', '#7c3aed'],
  timelineNodeBg: '#ffffff',
  timelineText: '#1e293b',
  timelineMutedText: '#475569',
};

export function useThemeMode() {
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    const syncTheme = () => {
      const isLightClass = document.documentElement.classList.contains('light');
      setTheme(isLightClass ? 'light' : 'dark');
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const handleCustom = (e: Event) => {
      const custom = e as CustomEvent<{ theme?: ThemeMode }>;
      if (custom.detail?.theme === 'light' || custom.detail?.theme === 'dark') {
        setTheme(custom.detail.theme);
      } else {
        syncTheme();
      }
    };

    window.addEventListener('careerfind-theme-change', handleCustom);
    window.addEventListener('storage', syncTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener('careerfind-theme-change', handleCustom);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const isLight = theme === 'light';
  return useMemo(
    () => ({
      theme,
      isLight,
      isDark: !isLight,
      chartPalette: isLight ? LIGHT_PALETTE : DARK_PALETTE,
    }),
    [theme, isLight],
  );
}
