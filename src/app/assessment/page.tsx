'use client';

import React, { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { track, trackError } from '@/lib/telemetry';
import {
  ASSESSMENT_QUESTIONS,
  AssessmentAnswerState,
} from '@/lib/assessmentQuestions';
import type { AssessmentResultData } from './AssessmentResultsView';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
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

export default function AssessmentPage() {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<AssessmentAnswerState>({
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
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAllCareers, setShowAllCareers] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const [resultData, setResultData] = useState<AssessmentResultData | null>(null);

  const currentQuestion = ASSESSMENT_QUESTIONS[currentStepIndex];
  const totalSteps = ASSESSMENT_QUESTIONS.length;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  // Warm the results chunk quietly near the end of the questionnaire
  useEffect(() => {
    if (currentStepIndex >= totalSteps - 3 && !resultData) {
      import('./AssessmentResultsView').catch(() => {});
    }
  }, [currentStepIndex, totalSteps, resultData]);

  const handleSingleSelect = (val: any) => {
    const key = currentQuestion.id as keyof AssessmentAnswerState;
    const currentRaw = answers[key];
    const currentList: any[] = Array.isArray(currentRaw)
      ? currentRaw
      : currentRaw !== undefined && currentRaw !== null
      ? [currentRaw]
      : [];

    if (val === 'not_clear') {
      // Toggle 'not_clear': if active, deselect; otherwise, select 'not_clear' and clear others
      if (currentList.includes('not_clear')) {
        setAnswers((prev) => ({ ...prev, [key]: [] }));
      } else {
        setAnswers((prev) => ({ ...prev, [key]: ['not_clear'] }));
      }
    } else {
      // Option clicked: clear 'not_clear' if previously selected
      const withoutNotClear = currentList.filter((x) => x !== 'not_clear');
      if (withoutNotClear.includes(val)) {
        // Toggle off
        setAnswers((prev) => ({
          ...prev,
          [key]: withoutNotClear.filter((x) => x !== val),
        }));
      } else {
        // Toggle on / multi-select
        setAnswers((prev) => ({
          ...prev,
          [key]: [...withoutNotClear, val],
        }));
      }
    }
  };

  const handleMultiSelectToggle = (item: string) => {
    const key = currentQuestion.id as keyof AssessmentAnswerState;
    const currentList = ((answers[key] as string[]) || []);
    if (currentList.includes(item)) {
      setAnswers((prev) => ({
        ...prev,
        [key]: currentList.filter((x) => x !== item),
      }));
    } else {
      setAnswers((prev) => ({
        ...prev,
        [key]: [...currentList, item],
      }));
    }
  };

  const handleNext = () => {
    if (currentStepIndex === 0) {
      track('assessment_started', { totalSteps });
    }
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      submitAssessment();
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const submitAssessment = async () => {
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
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to calculate recommendations. Please try again.');
      trackError(e, { component: 'AssessmentPage' });
    } finally {
      setLoading(false);
    }
  };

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
    setResultData(null);
    setCurrentStepIndex(0);
    setErrorMsg(null);
  }, []);

  const handleToggleShowAllCareers = useCallback(() => {
    setShowAllCareers((prev) => !prev);
  }, []);

  return (
    <div className={`w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 ${!resultData ? 'py-4 sm:py-6' : 'py-10 sm:py-16'}`}>
      {!resultData ? (
        /* WIZARD QUESTIONNAIRE */
        <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
          {/* Header - Single short, concise one-line description */}
          <div className="text-center">
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Answer {totalSteps} focused questions to discover your personalized career matches and detailed compatibility analysis.
            </p>
          </div>

          {/* Progress Bar */}
          <div className="p-3 sm:p-3.5 rounded-xl glass-panel border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold text-white">
                Step {currentStepIndex + 1} of {totalSteps}: {currentQuestion.category}
              </span>
              <span className="font-mono text-indigo-400 font-bold">{progressPercent}% Completed</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Current Question Card */}
          <div className="p-4 sm:p-6 rounded-2xl glass-panel border border-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="space-y-1">
              <span className="text-[10px] sm:text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                Question {currentStepIndex + 1} of {totalSteps}
              </span>
              <h2 className="text-base sm:text-xl font-bold text-white leading-snug">
                {currentQuestion.title}
              </h2>
              <p className="text-xs text-slate-400">{currentQuestion.description}</p>
            </div>

            {/* Multiple Selections Supported Notice */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-indigo-200 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <p className="text-[11px] text-indigo-300 leading-normal">
                <strong className="text-white font-semibold">Multiple selections supported:</strong> Select all options that match your preferences.
              </p>
            </div>

            {/* Render Question Input Type */}
            {currentQuestion.isMultiSelect ? (
              /* Multi Select Pills */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {currentQuestion.skills?.map((item) => {
                  const key = currentQuestion.id as keyof AssessmentAnswerState;
                  const isChecked = ((answers[key] as string[]) || []).includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleMultiSelectToggle(item)}
                      className={`p-2.5 sm:p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                        isChecked
                          ? 'bg-indigo-600/30 border-indigo-400 text-white ring-1 ring-indigo-400'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <span>{item}</span>
                      {isChecked && <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Option Cards (Multi-Select & Not Clear Supported) */
              <div className="space-y-2 pt-1">
                {currentQuestion.options?.map((opt: any) => {
                  const currentVal = answers[currentQuestion.id as keyof AssessmentAnswerState];
                  const isSelected = Array.isArray(currentVal)
                    ? (currentVal as any[]).includes(opt.value)
                    : (currentVal as any) === opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleSingleSelect(opt.value)}
                      className={`w-full p-2.5 sm:p-3 rounded-xl border text-left transition-all flex items-start justify-between ${
                        isSelected
                          ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400 shadow-md shadow-indigo-500/10'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="text-xs sm:text-sm font-semibold text-white block">
                          {opt.label}
                        </span>
                        <p className="text-[11px] sm:text-xs text-slate-400 leading-snug">
                          {opt.description}
                        </p>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ml-2 ${
                          isSelected ? 'border-indigo-400 bg-indigo-500' : 'border-slate-700'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleBack}
                disabled={currentStepIndex === 0}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 hover:scale-[1.02]"
              >
                {loading ? (
                  <span>Computing Alignment...</span>
                ) : currentStepIndex === totalSteps - 1 ? (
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
