'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { track, trackError } from '@/lib/telemetry';
import { getCompareStorageScope, saveCompareState } from '@/lib/compareStorage';
import {
  ASSESSMENT_QUESTIONS,
  AssessmentAnswerState,
} from '@/lib/assessmentQuestions';
import {
  ASSESSMENT_CHAPTERS,
  getMilestoneForTransition,
  type MilestoneCelebrationConfig,
} from './questionPresentation';
import QuestionStageRenderer from './QuestionStageRenderer';
import RightProgressPanel from './RightProgressPanel';
import MilestoneCelebrationScreen from './MilestoneCelebrationScreen';
import styles from './assessment.module.css';
import type { AssessmentResultData } from './AssessmentResultsView';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';

const AssessmentResultsView = dynamic(() => import('./AssessmentResultsView'), {
  ssr: false,
  loading: () => (
    <div className="space-y-6 animate-pulse">
      <div className="h-44 rounded-3xl bg-slate-900/60 border border-slate-800" />
      <div className="h-80 rounded-3xl bg-slate-900/60 border border-slate-800" />
    </div>
  ),
});

const INITIAL_ANSWERS: AssessmentAnswerState = {
  technicalOrientation: [],
  workMode: [],
  outputMedium: [],
  financialStrategy: [],
  mathAnalyticalAptitude: [],
  ambiguityTolerance: [],
  leadershipScope: [],
  helpingAndHumanImpact: [],
  creativeDesignAptitude: [],
  physicalDexterityTacticalCraft: [],
  technicalPracticalBalance: [],
  governanceLawPublicService: [],
  continuousLearning: [],
  feedbackHorizon: [],
  publicVisibility: [],
  pressureDynamics: [],
  lifestylePainPoints: [],
  existingSkills: [],
  preferredIndustries: [],
  coreLifeDriver: [],
  nonNegotiables: [],
};

export default function AssessmentPage() {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [navDirection, setNavDirection] = useState<'forward' | 'backward'>('forward');
  const [answers, setAnswers] = useState<AssessmentAnswerState>(INITIAL_ANSWERS);
  const [pendingMilestone, setPendingMilestone] =
    useState<MilestoneCelebrationConfig | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAllCareers, setShowAllCareers] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const [resultData, setResultData] = useState<AssessmentResultData | null>(null);

  const hasTrackedStartRef = useRef<boolean>(false);
  const shownMilestonesRef = useRef<Set<string>>(new Set());

  const currentQuestion = ASSESSMENT_QUESTIONS[currentStepIndex];
  const totalSteps = ASSESSMENT_QUESTIONS.length;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);
  const currentChapter =
    ASSESSMENT_CHAPTERS.find((c) => c.questionIndices.includes(currentStepIndex)) ||
    ASSESSMENT_CHAPTERS[0];

  // Warm the results chunk quietly near the end of the questionnaire
  useEffect(() => {
    if (currentStepIndex >= totalSteps - 3 && !resultData) {
      import('./AssessmentResultsView').catch(() => {});
    }
  }, [currentStepIndex, totalSteps, resultData]);

  const markStartedOnce = useCallback(() => {
    if (!hasTrackedStartRef.current) {
      hasTrackedStartRef.current = true;
      track('assessment_started', { totalSteps });
    }
  }, [totalSteps]);

  const handleSingleSelect = useCallback(
    (val: any) => {
      markStartedOnce();
      const key = currentQuestion.id as keyof AssessmentAnswerState;
      setAnswers((prev) => {
        const currentRaw = prev[key];
        const currentList: any[] = Array.isArray(currentRaw)
          ? currentRaw
          : currentRaw !== undefined && currentRaw !== null
          ? [currentRaw]
          : [];

        if (val === 'not_clear') {
          return {
            ...prev,
            [key]: currentList.includes('not_clear') ? [] : ['not_clear'],
          };
        }

        const withoutNotClear = currentList.filter((x) => x !== 'not_clear');
        if (withoutNotClear.includes(val)) {
          return {
            ...prev,
            [key]: withoutNotClear.filter((x) => x !== val),
          };
        }
        return {
          ...prev,
          [key]: [...withoutNotClear, val],
        };
      });
    },
    [currentQuestion.id, markStartedOnce],
  );

  const handleMultiSelectToggle = useCallback(
    (item: string) => {
      markStartedOnce();
      const key = currentQuestion.id as keyof AssessmentAnswerState;
      setAnswers((prev) => {
        const currentList = (prev[key] as string[]) || [];
        if (currentList.includes(item)) {
          return {
            ...prev,
            [key]: currentList.filter((x) => x !== item),
          };
        }
        return {
          ...prev,
          [key]: [...currentList, item],
        };
      });
    },
    [currentQuestion.id, markStartedOnce],
  );

  const jumpToStep = useCallback(
    (targetIdx: number) => {
      if (targetIdx < 0 || targetIdx >= totalSteps || targetIdx === currentStepIndex) {
        return;
      }
      const milestone = getMilestoneForTransition(
        currentStepIndex,
        targetIdx,
        shownMilestonesRef.current,
      );
      if (milestone) {
        shownMilestonesRef.current.add(milestone.id);
        setPendingMilestone(milestone);
        return;
      }
      setNavDirection(targetIdx > currentStepIndex ? 'forward' : 'backward');
      setCurrentStepIndex(targetIdx);
    },
    [currentStepIndex, totalSteps],
  );

  const submitAssessment = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to calculate recommendations');
      }

      const top4Slugs = Array.isArray(data.topCareers)
        ? data.topCareers
            .slice(0, 4)
            .map((c: { careerSlug?: string }) => c.careerSlug)
            .filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
        : [];
      if (top4Slugs.length > 0) {
        const scope = getCompareStorageScope(data.userId ?? null);
        const assessmentKey =
          typeof data.savedResultId === 'string' && data.savedResultId
            ? data.savedResultId
            : `${scope}-${Date.now()}`;
        saveCompareState(scope, { assessmentKey, selectedSlugs: top4Slugs });
      }

      setResultData({
        archetypeTitle: data.archetypeTitle,
        archetypeSubtitle: data.archetypeSubtitle,
        topCareers: data.topCareers,
        allCareers: data.allCareers || [],
        personalReview: data.personalReview || {
          summaryParagraph: '',
          keyStrengths: [],
          workStyleTraits: [],
          professionalInclinations: [],
          technicalPracticalBalance: '',
          workEnvironmentPreference: '',
          coreDrives: [],
          thingsToAvoid: [],
        },
      });
      track('assessment_completed', {
        archetypeTitle: data.archetypeTitle,
        topCareerCount: data.topCareers?.length || 0,
      });
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to calculate recommendations. Please try again.');
      trackError(e, { component: 'AssessmentPage' });
    } finally {
      setLoading(false);
    }
  }, [answers]);

  const handleNext = useCallback(() => {
    markStartedOnce();
    if (currentStepIndex < totalSteps - 1) {
      const nextIndex = currentStepIndex + 1;
      const milestone = getMilestoneForTransition(
        currentStepIndex,
        nextIndex,
        shownMilestonesRef.current,
      );
      if (milestone) {
        shownMilestonesRef.current.add(milestone.id);
        setPendingMilestone(milestone);
        return;
      }
      setNavDirection('forward');
      setCurrentStepIndex(nextIndex);
    } else {
      submitAssessment();
    }
  }, [currentStepIndex, totalSteps, markStartedOnce, submitAssessment]);

  const handleContinueFromMilestone = useCallback(() => {
    if (!pendingMilestone) return;
    setNavDirection('forward');
    setCurrentStepIndex(pendingMilestone.targetStepIndex);
    setPendingMilestone(null);
  }, [pendingMilestone]);

  const handleBack = useCallback(() => {
    if (currentStepIndex > 0) {
      setNavDirection('backward');
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [currentStepIndex]);

  const handleDownloadReport = useCallback(async () => {
    if (!resultData) return;
    try {
      setIsDownloading(true);
      track('assessment_report_download_clicked', {
        archetypeTitle: resultData.archetypeTitle,
        topCareer: resultData.topCareers[0]?.careerSlug,
      });
      const { downloadAssessmentReportPdf } = await import('@/lib/pdfReportGenerator');
      const ok = await downloadAssessmentReportPdf(resultData);
      if (ok) {
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 4000);
      }
    } catch (e: any) {
      console.error('Download report error:', e);
      trackError(e, { component: 'AssessmentPage.handleDownloadReport' });
    } finally {
      setIsDownloading(false);
    }
  }, [resultData]);

  const handleRestart = useCallback(() => {
    track('assessment_restarted');
    hasTrackedStartRef.current = false;
    shownMilestonesRef.current.clear();
    setPendingMilestone(null);
    setResultData(null);
    setAnswers(INITIAL_ANSWERS);
    setCurrentStepIndex(0);
    setNavDirection('forward');
    setErrorMsg(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleShowAllCareers = useCallback(() => {
    setShowAllCareers((prev) => !prev);
  }, []);

  // Standalone full-screen milestone celebration: hide all other assessment UI components
  if (!resultData && pendingMilestone) {
    return (
      <MilestoneCelebrationScreen
        milestone={pendingMilestone}
        onComplete={handleContinueFromMilestone}
      />
    );
  }

  return (
    <div
      className={`w-full px-4 sm:px-6 lg:px-8 xl:px-10 ${
        !resultData ? 'py-3 sm:py-4' : 'py-10 sm:py-16'
      }`}
    >
      {!resultData ? (
        <div className="max-w-[1440px] mx-auto">
          {loading ? (
            <div className="max-w-2xl mx-auto my-8 p-8 sm:p-12 rounded-2xl sm:rounded-3xl glass-panel border border-slate-800 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto animate-pulse">
                <Sparkles className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Computing Your Career Matches...</h2>
                <p className="text-xs text-slate-400">
                  Evaluating your preferences across 100 career profiles.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-4 items-start">
              {/* Mobile Progress Bar Fallback (< 1024px) */}
              <div className="lg:hidden space-y-2 p-3 rounded-xl glass-panel border border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    {currentChapter.title} · Q{currentStepIndex + 1}/{totalSteps}
                  </span>
                  <span className="font-mono font-bold text-indigo-400">{progressPercent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* LEFT: Question Card ABOVE Answer Options (Single-Screen Fit) */}
              <div
                key={currentQuestion.id}
                className={`space-y-2.5 ${
                  navDirection === 'forward' ? styles.stageForward : styles.stageBackward
                }`}
              >
                {/* Question Card positioned cleanly above the answer options */}
                <div className="p-3.5 sm:p-4 rounded-2xl glass-panel border border-slate-800 space-y-1.5">
                  {errorMsg && (
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 mb-1">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-indigo-400">
                      Question {currentStepIndex + 1} of {totalSteps}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="font-medium text-slate-400">
                      {currentQuestion.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                      Multi-select supported
                    </span>
                  </div>

                  <h1 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {currentQuestion.title}
                  </h1>
                  <p className="text-xs text-slate-400 leading-snug">
                    {currentQuestion.description}
                  </p>
                </div>

                {/* Answer Options Card + Footer directly below Question Card */}
                <div className="p-3.5 sm:p-4 rounded-2xl glass-panel border border-slate-800 space-y-2.5">
                  <QuestionStageRenderer
                    question={currentQuestion}
                    answers={answers}
                    onSingleSelect={handleSingleSelect}
                    onMultiSelectToggle={handleMultiSelectToggle}
                  />

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={currentStepIndex === 0}
                      className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={loading}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2"
                    >
                      {currentStepIndex === totalSteps - 1 ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Generate Career Matches</span>
                        </>
                      ) : (
                        <>
                          <span>Next Question</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE: Question Progress Bar Panel */}
              <div className="hidden lg:block lg:sticky lg:top-20">
                <RightProgressPanel
                  currentStepIndex={currentStepIndex}
                  answers={answers}
                  onJumpToStep={jumpToStep}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <AssessmentResultsView
          resultData={resultData}
          showAllCareers={showAllCareers}
          onToggleShowAllCareers={handleToggleShowAllCareers}
          isDownloading={isDownloading}
          downloadSuccess={downloadSuccess}
          onDownloadReport={handleDownloadReport}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
