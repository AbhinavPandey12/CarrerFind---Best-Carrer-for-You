'use client';

import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import CareerComparisonVisualizer from '@/components/CareerComparisonVisualizer';
import { track, trackError } from '@/lib/telemetry';
import { cachedFetchJson } from '@/lib/perf';
import {
  DEFAULT_COMPARE_SLUGS,
  getCompareStorageScope,
  readCompareState,
  saveCompareState,
} from '@/lib/compareStorage';
import { BarChart3, Compass } from 'lucide-react';
import Link from 'next/link';

interface LatestAssessmentInfo {
  authenticated: boolean;
  userId: string | null;
  latestAssessmentId: string | null;
  topCareerSlugs: string[];
}

function CompareContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [allCareers, setAllCareers] = useState<any[]>([]);
  const [comparedCareers, setComparedCareers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const hasFetchedRef = useRef<boolean>(false);
  const careersListRef = useRef<any[]>([]);
  const assessmentInfoRef = useRef<LatestAssessmentInfo>({
    authenticated: false,
    userId: null,
    latestAssessmentId: null,
    topCareerSlugs: [],
  });
  const activeScopeRef = useRef<string>('guest');
  const activeAssessmentKeyRef = useRef<string | null>(null);

  const applySelectionFromParams = useCallback(
    (list: any[], assessmentInfo: LatestAssessmentInfo, shouldTrackView: boolean) => {
      const scope = getCompareStorageScope(assessmentInfo.userId);
      activeScopeRef.current = scope;

      const stored = readCompareState(scope);
      const careersParam = searchParams.get('careers');
      const addSlug = searchParams.get('add');

      let slugsToCompare: string[];
      let resolvedAssessmentKey: string | null = null;

      if (careersParam) {
        const querySlugs = careersParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        slugsToCompare = Array.from(new Set(querySlugs)).slice(0, 4);
        resolvedAssessmentKey = assessmentInfo.authenticated
          ? assessmentInfo.latestAssessmentId
          : stored?.assessmentKey ?? `guest-${Date.now()}`;
      } else if (assessmentInfo.authenticated) {
        if (assessmentInfo.latestAssessmentId && assessmentInfo.topCareerSlugs.length > 0) {
          resolvedAssessmentKey = assessmentInfo.latestAssessmentId;
          if (stored && stored.assessmentKey === assessmentInfo.latestAssessmentId) {
            slugsToCompare = [...stored.selectedSlugs];
          } else {
            slugsToCompare = [...assessmentInfo.topCareerSlugs];
          }
        } else {
          resolvedAssessmentKey = null;
          if (stored && stored.assessmentKey === null) {
            slugsToCompare = [...stored.selectedSlugs];
          } else {
            slugsToCompare = [...DEFAULT_COMPARE_SLUGS];
          }
        }
      } else if (stored) {
        resolvedAssessmentKey = stored.assessmentKey;
        slugsToCompare = [...stored.selectedSlugs];
      } else {
        resolvedAssessmentKey = null;
        slugsToCompare = [...DEFAULT_COMPARE_SLUGS];
      }

      if (addSlug && !slugsToCompare.includes(addSlug)) {
        slugsToCompare.unshift(addSlug);
      }

      const uniqueSlugs = Array.from(new Set(slugsToCompare)).slice(0, 4);
      const selected = uniqueSlugs
        .map((slug) => list.find((c: any) => c.slug === slug))
        .filter(Boolean);

      const fallbackSelected = DEFAULT_COMPARE_SLUGS
        .map((slug) => list.find((c: any) => c.slug === slug))
        .filter(Boolean);
      const resolved =
        selected.length > 0
          ? selected
          : fallbackSelected.length > 0
          ? fallbackSelected
          : list.slice(0, 3);

      activeAssessmentKeyRef.current = resolvedAssessmentKey;
      setComparedCareers(resolved);

      if (shouldTrackView) {
        track('compare_viewed', { initialCount: resolved.length });
      }
      if (careersParam || addSlug || (assessmentInfo.authenticated && assessmentInfo.latestAssessmentId)) {
        saveCompareState(scope, {
          assessmentKey: resolvedAssessmentKey,
          selectedSlugs: resolved.map((c: any) => c.slug),
        });
      }
      if (careersParam || addSlug) {
        router.replace('/student/compare', { scroll: false });
      }
    },
    [searchParams, router],
  );

  useEffect(() => {
    if (hasFetchedRef.current) {
      applySelectionFromParams(careersListRef.current, assessmentInfoRef.current, false);
      return;
    }

    const controller = new AbortController();
    const fetchCareersAndAssessment = async () => {
      try {
        setLoading(true);
        const [careersData, assessmentData] = await Promise.all([
          cachedFetchJson<{ careers?: any[] }>('/api/careers', {
            ttlMs: 30000,
            signal: controller.signal,
          }),
          fetch('/api/assessment', {
            cache: 'no-store',
            signal: controller.signal,
          })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);
        if (controller.signal.aborted) return;

        const list = careersData.careers || [];
        const assessmentInfo: LatestAssessmentInfo = {
          authenticated: Boolean(assessmentData?.authenticated),
          userId: typeof assessmentData?.userId === 'string' ? assessmentData.userId : null,
          latestAssessmentId:
            typeof assessmentData?.latestAssessmentId === 'string'
              ? assessmentData.latestAssessmentId
              : null,
          topCareerSlugs: Array.isArray(assessmentData?.topCareerSlugs)
            ? assessmentData.topCareerSlugs
            : [],
        };

        careersListRef.current = list;
        assessmentInfoRef.current = assessmentInfo;
        hasFetchedRef.current = true;
        setAllCareers(list);
        applySelectionFromParams(list, assessmentInfo, true);
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        trackError(e, { component: 'ComparePage', action: 'fetchCareers' });
        console.error(e);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchCareersAndAssessment();
    return () => controller.abort();
  }, [applySelectionFromParams]);

  const handleAddCareer = useCallback((slug: string) => {
    setComparedCareers((prev) => {
      if (prev.length >= 4 || prev.some((c) => c.slug === slug)) return prev;
      const target = allCareers.find((c) => c.slug === slug);
      if (!target) return prev;
      track('compare_career_added', { slug });
      const next = [...prev, target];
      saveCompareState(activeScopeRef.current, {
        assessmentKey: activeAssessmentKeyRef.current,
        selectedSlugs: next.map((c) => c.slug),
      });
      return next;
    });
  }, [allCareers]);

  const handleRemoveCareer = useCallback((slug: string) => {
    track('compare_career_removed', { slug });
    setComparedCareers((prev) => {
      const next = prev.filter((c) => c.slug !== slug);
      saveCompareState(activeScopeRef.current, {
        assessmentKey: activeAssessmentKeyRef.current,
        selectedSlugs: next.map((c) => c.slug),
      });
      return next;
    });
  }, []);

  const handleReplaceCareer = useCallback((oldSlug: string, newSlug: string) => {
    const target = allCareers.find((c) => c.slug === newSlug);
    if (!target) return;
    track('compare_career_replaced', { oldSlug, newSlug });
    setComparedCareers((prev) => {
      const next = prev.map((c) => (c.slug === oldSlug ? target : c));
      saveCompareState(activeScopeRef.current, {
        assessmentKey: activeAssessmentKeyRef.current,
        selectedSlugs: next.map((c) => c.slug),
      });
      return next;
    });
  }, [allCareers]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-10 sm:py-16 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <BarChart3 className="w-4 h-4" />
            <span>Multi-Parameter Evaluation Tool</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Compare Careers Side by Side
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl leading-relaxed">
            Evaluate 2 to 4 professions across compensation trajectories, learning difficulty, entry hiring barriers, mathematical rigor, and work-life balance.
          </p>
        </div>

        <Link
          href="/careers"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold glass-panel text-slate-300 hover:text-white border border-slate-700 transition-all self-start md:self-auto"
        >
          <Compass className="w-4 h-4" />
          <span>Browse Career Library</span>
        </Link>
      </div>

      {loading ? (
        <div className="h-96 rounded-3xl glass-panel animate-pulse bg-slate-900/60 border border-slate-800" />
      ) : (
        <CareerComparisonVisualizer
          careers={comparedCareers}
          allAvailableCareers={allCareers}
          onAddCareer={handleAddCareer}
          onRemoveCareer={handleRemoveCareer}
          onReplaceCareer={handleReplaceCareer}
        />
      )}
    </div>
  );
}

export default function CareerComparePage() {
  return (
    <Suspense fallback={<div className="w-full px-4 sm:px-6 lg:px-10 py-20 text-center text-slate-400">Loading career comparison tool...</div>}>
      <CompareContent />
    </Suspense>
  );
}
