'use client';

import React, { useState, useMemo } from 'react';
import {
  ASSESSMENT_QUESTIONS,
  AssessmentAnswerState,
} from '@/lib/assessmentQuestions';
import {
  QUESTION_PRESENTATION_MAP,
  SKILL_DOMAIN_GROUPS,
  getSkillDomainId,
  getIndustryIcon,
  getPainPointIcon,
  getNonNegotiableMeta,
  type IconToken,
} from './questionPresentation';
import { useThemeMode } from '@/lib/useThemeMode';
import {
  Cpu,
  Wrench,
  Layers,
  Users,
  Sparkles,
  Home,
  Building2,
  Briefcase,
  Compass,
  Code2,
  Hammer,
  Film,
  Landmark,
  TrendingUp,
  Shield,
  Wallet,
  Calculator,
  BarChart3,
  Brain,
  MessageSquare,
  Lightbulb,
  Target,
  CheckSquare,
  Crown,
  Palette,
  HeartHandshake,
  Stethoscope,
  GraduationCap,
  Globe,
  Camera,
  Megaphone,
  PenTool,
  Scale,
  Flame,
  Settings,
  Footprints,
  Laptop,
  Zap,
  BookOpen,
  Clock,
  Calendar,
  Flag,
  Eye,
  EyeOff,
  AlertTriangle,
  Car,
  Armchair,
  Repeat,
  UserX,
  Lock,
  FileWarning,
  Plane,
  Moon,
  Award,
  Bot,
  Leaf,
  Activity,
  Trophy,
  Utensils,
  HardHat,
  Gavel,
  Train,
  Dumbbell,
  Search,
  X,
  Check,
} from 'lucide-react';

function renderTokenIcon(token: IconToken, className = 'w-4 h-4') {
  switch (token) {
    case 'cpu': return <Cpu className={className} />;
    case 'wrench': return <Wrench className={className} />;
    case 'layers': return <Layers className={className} />;
    case 'users': return <Users className={className} />;
    case 'sparkles': return <Sparkles className={className} />;
    case 'home': return <Home className={className} />;
    case 'building': return <Building2 className={className} />;
    case 'briefcase': return <Briefcase className={className} />;
    case 'compass': return <Compass className={className} />;
    case 'code': return <Code2 className={className} />;
    case 'hammer': return <Hammer className={className} />;
    case 'film': return <Film className={className} />;
    case 'landmark': return <Landmark className={className} />;
    case 'trending': return <TrendingUp className={className} />;
    case 'shield': return <Shield className={className} />;
    case 'wallet': return <Wallet className={className} />;
    case 'calculator': return <Calculator className={className} />;
    case 'bar-chart': return <BarChart3 className={className} />;
    case 'brain': return <Brain className={className} />;
    case 'message': return <MessageSquare className={className} />;
    case 'lightbulb': return <Lightbulb className={className} />;
    case 'target': return <Target className={className} />;
    case 'check-square': return <CheckSquare className={className} />;
    case 'crown': return <Crown className={className} />;
    case 'palette': return <Palette className={className} />;
    case 'heart-handshake': return <HeartHandshake className={className} />;
    case 'stethoscope': return <Stethoscope className={className} />;
    case 'graduation': return <GraduationCap className={className} />;
    case 'globe': return <Globe className={className} />;
    case 'camera': return <Camera className={className} />;
    case 'megaphone': return <Megaphone className={className} />;
    case 'pen-tool': return <PenTool className={className} />;
    case 'scale': return <Scale className={className} />;
    case 'flame': return <Flame className={className} />;
    case 'settings': return <Settings className={className} />;
    case 'footprints': return <Footprints className={className} />;
    case 'laptop': return <Laptop className={className} />;
    case 'zap': return <Zap className={className} />;
    case 'book': return <BookOpen className={className} />;
    case 'clock': return <Clock className={className} />;
    case 'calendar': return <Calendar className={className} />;
    case 'flag': return <Flag className={className} />;
    case 'eye': return <Eye className={className} />;
    case 'eye-off': return <EyeOff className={className} />;
    case 'alert': return <AlertTriangle className={className} />;
    case 'car': return <Car className={className} />;
    case 'armchair': return <Armchair className={className} />;
    case 'repeat': return <Repeat className={className} />;
    case 'user-x': return <UserX className={className} />;
    case 'lock': return <Lock className={className} />;
    case 'file-warning': return <FileWarning className={className} />;
    case 'plane': return <Plane className={className} />;
    case 'moon': return <Moon className={className} />;
    case 'award': return <Award className={className} />;
    case 'bot': return <Bot className={className} />;
    case 'leaf': return <Leaf className={className} />;
    case 'activity': return <Activity className={className} />;
    case 'trophy': return <Trophy className={className} />;
    case 'utensils': return <Utensils className={className} />;
    case 'hard-hat': return <HardHat className={className} />;
    case 'gavel': return <Gavel className={className} />;
    case 'train': return <Train className={className} />;
    case 'dumbbell': return <Dumbbell className={className} />;
    default: return <Compass className={className} />;
  }
}

type AssessmentQuestion = (typeof ASSESSMENT_QUESTIONS)[number];

interface QuestionStageRendererProps {
  question: AssessmentQuestion;
  answers: AssessmentAnswerState;
  onSingleSelect: (val: any) => void;
  onMultiSelectToggle: (item: string) => void;
}

export default function QuestionStageRenderer({
  question,
  answers,
  onSingleSelect,
  onMultiSelectToggle,
}: QuestionStageRendererProps) {
  const { isLight } = useThemeMode();
  const presentation = QUESTION_PRESENTATION_MAP[question.id];
  const variant = presentation?.uiVariant || (question.isMultiSelect ? 'industry-grid' : 'card-grid');

  const [skillQuery, setSkillQuery] = useState('');
  const [activeSkillDomain, setActiveSkillDomain] = useState<string>('all');

  const currentRaw = answers[question.id as keyof AssessmentAnswerState];
  const selectedValues: any[] = Array.isArray(currentRaw)
    ? currentRaw
    : currentRaw !== undefined && currentRaw !== null && currentRaw !== ''
    ? [currentRaw]
    : [];

  const concreteOptions = useMemo(
    () => (question.options || []).filter((o: any) => o.value !== 'not_clear'),
    [question.options],
  );
  const notClearOption = useMemo(
    () => (question.options || []).find((o: any) => o.value === 'not_clear'),
    [question.options],
  );

  const isSelectedVal = (val: any) => selectedValues.includes(val);

  // ── 1. SPECTRUM (Compact continuum bar + 2x2 option cards + Not Sure footer) ──
  if (variant === 'spectrum') {
    const reversedForBar = [...concreteOptions].reverse();

    return (
      <div className="space-y-2.5">
        {/* Compact Spectrum Indicator */}
        <div className="px-2 py-0.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
            <span>{presentation?.spectrumLeft || 'Low'}</span>
            <span className="text-indigo-400">{presentation?.spectrumRight || 'High'}</span>
          </div>
          <div className="relative flex items-center justify-between">
            <div
              className={`absolute left-2 right-2 h-1 rounded-full ${
                isLight ? 'bg-slate-200' : 'bg-slate-800'
              }`}
            />
            {reversedForBar.map((opt: any) => {
              const active = isSelectedVal(opt.value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => onSingleSelect(opt.value)}
                  title={opt.label}
                  aria-label={opt.label}
                  className={`relative z-10 w-4 h-4 rounded-full border-2 transition-all ${
                    active
                      ? 'bg-indigo-600 border-indigo-300 scale-125 shadow-sm'
                      : isLight
                      ? 'bg-white border-slate-300 hover:border-indigo-400'
                      : 'bg-slate-900 border-slate-700 hover:border-indigo-400'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* 2x2 Option Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {concreteOptions.map((opt: any) => {
            const active = isSelectedVal(opt.value);
            const meta = presentation?.optionMeta?.[String(opt.value)];
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => onSingleSelect(opt.value)}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-3 ${
                  active
                    ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : isLight
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-slate-800/80 text-slate-400'
                  }`}
                >
                  {meta ? renderTokenIcon(meta.icon, 'w-3.5 h-3.5') : <Sparkles className="w-3.5 h-3.5" />}
                </div>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <span className="text-xs sm:text-[13px] font-semibold text-white leading-snug block">
                    {opt.label}
                  </span>
                  <p className="text-[11px] text-slate-400 leading-snug">{opt.description}</p>
                </div>

                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    active ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                  }`}
                >
                  {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>

        {notClearOption && (
          <NotClearRow
            option={notClearOption}
            active={isSelectedVal('not_clear')}
            isLight={isLight}
            onClick={() => onSingleSelect('not_clear')}
          />
        )}
      </div>
    );
  }

  // ── 2. CARD GRID (Compact 2x2 Cards + Not Sure footer) ──
  if (variant === 'card-grid') {
    return (
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {concreteOptions.map((opt: any) => {
            const active = isSelectedVal(opt.value);
            const meta = presentation?.optionMeta?.[String(opt.value)];
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => onSingleSelect(opt.value)}
                className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                  active
                    ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : isLight
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      {meta ? renderTokenIcon(meta.icon, 'w-3.5 h-3.5') : <Compass className="w-3.5 h-3.5" />}
                    </div>
                    <h3 className="text-xs sm:text-[13px] font-semibold text-white leading-snug">
                      {opt.label}
                    </h3>
                  </div>

                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      active ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                    }`}
                  >
                    {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-snug">{opt.description}</p>
              </button>
            );
          })}
        </div>

        {notClearOption && (
          <NotClearRow
            option={notClearOption}
            active={isSelectedVal('not_clear')}
            isLight={isLight}
            onClick={() => onSingleSelect('not_clear')}
          />
        )}
      </div>
    );
  }

  // ── 3. BALANCE SPLIT (Q11 — All 6 options in 2 compact rows of 3) ──
  if (variant === 'balance-split') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {concreteOptions.map((opt: any) => {
          const active = isSelectedVal(opt.value);
          const meta = presentation?.optionMeta?.[String(opt.value)];
          const techPct = meta?.techPct ?? 50;
          const practicalPct = meta?.practicalPct ?? 50;

          return (
            <button
              key={opt.label}
              type="button"
              aria-pressed={active}
              onClick={() => onSingleSelect(opt.value)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                active
                  ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs sm:text-[13px] font-semibold text-white leading-snug">
                    {opt.label}
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      active ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                    }`}
                  >
                    {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="w-full h-1.5 rounded-full overflow-hidden flex bg-slate-800">
                    {techPct > 0 && (
                      <div className="h-full bg-indigo-500" style={{ width: `${techPct}%` }} />
                    )}
                    {practicalPct > 0 && (
                      <div className="h-full bg-emerald-500" style={{ width: `${practicalPct}%` }} />
                    )}
                  </div>
                  <div className="flex justify-between text-[10px] font-medium">
                    <span className="text-indigo-400">{techPct}% Tech</span>
                    <span className="text-emerald-400">{practicalPct}% Practical</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-snug">{opt.description}</p>
            </button>
          );
        })}

        {notClearOption && (
          <button
            type="button"
            aria-pressed={isSelectedVal('not_clear')}
            onClick={() => onSingleSelect('not_clear')}
            className={`p-3 rounded-xl border border-dashed text-left transition-all flex flex-col justify-between gap-2 ${
              isSelectedVal('not_clear')
                ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
                : isLight
                ? 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                : 'bg-slate-900/40 border-slate-800 text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="text-xs sm:text-[13px] font-semibold text-white leading-snug">
                  {notClearOption.label}
                </span>
              </div>
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelectedVal('not_clear')
                    ? 'bg-indigo-500 border-indigo-400 text-white'
                    : 'border-slate-700'
                }`}
              >
                {isSelectedVal('not_clear') && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              {notClearOption.description}
            </p>
          </button>
        )}
      </div>
    );
  }

  // ── 4. SKILLS MATRIX (Q18 — All 30 visible in compact 3-column grid, zero scroll) ──
  if (variant === 'skills-matrix') {
    const allSkills = question.skills || [];
    const selectedSkills = selectedValues as string[];

    const filteredSkills = allSkills.filter((skill) => {
      const matchesDomain =
        activeSkillDomain === 'all' || getSkillDomainId(skill) === activeSkillDomain;
      const q = skillQuery.trim().toLowerCase();
      const matchesQuery = q === '' || skill.toLowerCase().includes(q);
      return matchesDomain && matchesQuery;
    });

    return (
      <div className="space-y-1.5">
        {/* Single Compact Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="relative w-full sm:w-44">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="Filter skills..."
              className="w-full pl-7 pr-6 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {skillQuery && (
              <button
                type="button"
                onClick={() => setSkillQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveSkillDomain('all')}
              className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium border transition-colors ${
                activeSkillDomain === 'all'
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              All ({allSkills.length})
            </button>
            {SKILL_DOMAIN_GROUPS.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setActiveSkillDomain(grp.id)}
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium border transition-colors ${
                  activeSkillDomain === grp.id
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {grp.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-semibold text-indigo-400 shrink-0">
            {selectedSkills.length} selected
          </span>
        </div>

        {/* Full 3-Column Compact Grid (No Vertical Scrolling) */}
        {filteredSkills.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            No skills match your search.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
            {filteredSkills.map((item) => {
              const isChecked = selectedSkills.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isChecked}
                  onClick={() => onMultiSelectToggle(item)}
                  className={`px-2 py-1 rounded-lg border text-left text-[10.5px] leading-[1.18] font-medium transition-all flex items-center justify-between gap-1.5 ${
                    isChecked
                      ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <span className="leading-[1.18]">{item}</span>
                  <div
                    className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                      isChecked ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                    }`}
                  >
                    {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── 5. INDUSTRY GRID (Q19 — 17 Sectors in compact 3-column grid, zero scroll) ──
  if (variant === 'industry-grid') {
    const allIndustries = question.skills || [];
    const selected = selectedValues as string[];

    return (
      <div className="space-y-2">
        <span className="text-[11px] text-slate-400 block">
          {selected.length} of {allIndustries.length} sectors selected
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {allIndustries.map((item) => {
            const isChecked = selected.includes(item);
            const icon = getIndustryIcon(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={isChecked}
                onClick={() => onMultiSelectToggle(item)}
                className={`px-2.5 py-2 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                  isChecked
                    ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isChecked
                      ? 'bg-indigo-600 text-white'
                      : isLight
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-slate-800/80 text-slate-400'
                  }`}
                >
                  {renderTokenIcon(icon, 'w-3.5 h-3.5')}
                </div>
                <span className="flex-1 text-[11px] font-medium text-white leading-snug">
                  {item}
                </span>
                <div
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                    isChecked ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── 6. PAIN POINTS (Q17 — 14 Items in compact 3-column grid, zero scroll) ──
  if (variant === 'pain-points') {
    const items = question.skills || [];
    const selected = selectedValues as string[];

    return (
      <div className="space-y-2">
        <span className="text-[11px] text-slate-400 block">
          {selected.length} flagged to avoid
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {items.map((item) => {
            const isChecked = selected.includes(item);
            const icon = getPainPointIcon(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={isChecked}
                onClick={() => onMultiSelectToggle(item)}
                className={`px-2.5 py-2 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                  isChecked
                    ? 'bg-rose-500/15 border-rose-500/40 text-white ring-1 ring-rose-500/30'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isChecked
                      ? 'bg-rose-600 text-white'
                      : isLight
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-slate-800/80 text-slate-400'
                  }`}
                >
                  {renderTokenIcon(icon, 'w-3.5 h-3.5')}
                </div>
                <span className="flex-1 text-[11px] font-medium text-white leading-snug">
                  {item}
                </span>
                <div
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                    isChecked ? 'bg-rose-600 border-rose-400 text-white' : 'border-slate-700'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── 7. NON-NEGOTIABLES (Q21 — 12 Items in compact 3-column grid, zero scroll) ──
  const items = question.skills || [];
  const selected = selectedValues as string[];

  return (
    <div className="space-y-2">
      <span className="text-[11px] text-slate-400 block">
        {selected.length} must-haves selected
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
        {items.map((item) => {
          const isChecked = selected.includes(item);
          const meta = getNonNegotiableMeta(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isChecked}
              onClick={() => onMultiSelectToggle(item)}
              className={`p-2 rounded-xl border text-left transition-all flex items-start gap-2 ${
                isChecked
                  ? 'bg-emerald-600/20 border-emerald-500 text-white ring-1 ring-emerald-500/40'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isChecked
                    ? 'bg-emerald-600 text-white'
                    : isLight
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {renderTokenIcon(meta.icon, 'w-3.5 h-3.5')}
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <span className="text-[11px] font-semibold text-white block leading-snug">
                  {meta.title}
                </span>
                {meta.detail && (
                  <span className="text-[10px] text-slate-400 block leading-tight">
                    {meta.detail}
                  </span>
                )}
              </div>
              <div
                className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  isChecked ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-slate-700'
                }`}
              >
                {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NotClearRow({
  option,
  active,
  isLight,
  onClick,
}: {
  option: any;
  active: boolean;
  isLight: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`w-full px-3.5 py-2.5 rounded-xl border border-dashed text-left transition-all flex items-center justify-between gap-3 ${
        active
          ? 'bg-indigo-600/25 border-indigo-400 text-white ring-1 ring-indigo-400'
          : isLight
          ? 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
          : 'bg-slate-900/40 border-slate-800 text-slate-300 hover:bg-slate-800/70'
      }`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
        <span className="text-xs font-semibold text-white">{option.label}</span>
        <span className="text-[11px] text-slate-400">{option.description}</span>
      </div>
      <div
        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
          active ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
        }`}
      >
        {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
      </div>
    </button>
  );
}
