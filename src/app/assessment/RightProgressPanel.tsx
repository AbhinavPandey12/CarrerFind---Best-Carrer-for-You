'use client';

import React from 'react';
import {
  ASSESSMENT_QUESTIONS,
  AssessmentAnswerState,
} from '@/lib/assessmentQuestions';
import {
  ASSESSMENT_CHAPTERS,
  isQuestionAnswered,
} from './questionPresentation';
import { useThemeMode } from '@/lib/useThemeMode';
import { Check } from 'lucide-react';

interface RightProgressPanelProps {
  currentStepIndex: number;
  answers: AssessmentAnswerState;
  onJumpToStep: (index: number) => void;
}

export default function RightProgressPanel({
  currentStepIndex,
  answers,
  onJumpToStep,
}: RightProgressPanelProps) {
  const { isLight } = useThemeMode();
  const totalSteps = ASSESSMENT_QUESTIONS.length;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);
  const currentChapter =
    ASSESSMENT_CHAPTERS.find((c) => c.questionIndices.includes(currentStepIndex)) ||
    ASSESSMENT_CHAPTERS[0];
  const answeredCount = ASSESSMENT_QUESTIONS.filter((q) =>
    isQuestionAnswered(answers, q.id),
  ).length;

  return (
    <aside aria-label="Assessment progress" className="space-y-3">
      {/* Main Progress Bar Card */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-slate-800 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Progress
            </span>
            <span className="text-sm font-black font-mono text-indigo-400">
              {progressPercent}%
            </span>
          </div>

          {/* Primary Progress Bar */}
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Assessment progress: Question ${currentStepIndex + 1} of ${totalSteps}`}
            className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-medium text-white">
              Question {currentStepIndex + 1} of {totalSteps}
            </span>
            <span>{answeredCount} answered</span>
          </div>
        </div>

        {/* Vertical Section Progress */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Sections
          </span>

          <div className="relative space-y-1.5">
            {ASSESSMENT_CHAPTERS.map((ch) => {
              const isActive = ch.id === currentChapter.id;
              const chAnswered = ch.questionIndices.filter((idx) =>
                isQuestionAnswered(answers, ASSESSMENT_QUESTIONS[idx].id),
              ).length;
              const isComplete = chAnswered === ch.questionIndices.length;

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToStep(ch.questionIndices[0])}
                  className={`w-full px-2.5 py-2 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-indigo-600/20 border-indigo-400 text-white'
                      : isComplete
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                      : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : isComplete
                          ? 'bg-emerald-500 text-white'
                          : isLight
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isComplete ? <Check className="w-3 h-3 stroke-[3]" /> : ch.number}
                    </span>
                    <span className="text-xs font-semibold truncate">{ch.title}</span>
                  </div>

                  <span className="text-[10px] font-mono opacity-80 shrink-0">
                    {chAnswered}/{ch.questionIndices.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
