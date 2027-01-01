import type { AssessmentAnswerState } from '@/lib/assessmentQuestions';

export type ChapterId = 'dna' | 'craft' | 'balance' | 'inventory' | 'purpose';

export interface AssessmentChapter {
  id: ChapterId;
  number: number;
  title: string;
  questionIndices: number[];
}

export const ASSESSMENT_CHAPTERS: AssessmentChapter[] = [
  { id: 'dna', number: 1, title: 'Work DNA', questionIndices: [0, 1, 2, 3, 4] },
  { id: 'craft', number: 2, title: 'Style & Craft', questionIndices: [5, 6, 7, 8, 9] },
  { id: 'balance', number: 3, title: 'Balance & Pace', questionIndices: [10, 11, 12, 13, 14, 15] },
  { id: 'inventory', number: 4, title: 'Skills & Sectors', questionIndices: [16, 17, 18] },
  { id: 'purpose', number: 5, title: 'Purpose & Priorities', questionIndices: [19, 20] },
];

export interface MilestoneCelebrationConfig {
  id: 'halfway' | 'almost_there' | 'few_more';
  message: string;
  subtitle: string;
  tone: 'indigo' | 'purple' | 'emerald';
  targetStepIndex: number;
}

/**
 * Returns the standalone milestone celebration screen configuration when advancing:
 * - After completing Question 10 (index 9 -> 10): "You're halfway done!"
 * - After completing Question 15 (index 14 -> 15): "Almost there!"
 * - Entering Question 18 (toIndex === 17): "Just a few more questions!"
 */
export function getMilestoneForTransition(
  fromIndex: number,
  toIndex: number,
  seenMilestones: Set<string>,
): MilestoneCelebrationConfig | null {
  if (fromIndex === 9 && toIndex === 10 && !seenMilestones.has('halfway')) {
    return {
      id: 'halfway',
      message: "You're halfway done!",
      subtitle: 'Your core work preferences are taking shape — keep the momentum going.',
      tone: 'indigo',
      targetStepIndex: 10,
    };
  }
  if (fromIndex === 14 && toIndex === 15 && !seenMilestones.has('almost_there')) {
    return {
      id: 'almost_there',
      message: 'Almost there!',
      subtitle: 'Great progress — just a few steps left to unlock your career matches.',
      tone: 'purple',
      targetStepIndex: 15,
    };
  }
  if (toIndex === 17 && !seenMilestones.has('few_more')) {
    return {
      id: 'few_more',
      message: 'Just a few more questions!',
      subtitle: 'These final selections will fine-tune your personalized career recommendations.',
      tone: 'emerald',
      targetStepIndex: 17,
    };
  }
  return null;
}

export type QuestionUiVariant =
  | 'spectrum'
  | 'card-grid'
  | 'balance-split'
  | 'pain-points'
  | 'skills-matrix'
  | 'industry-grid'
  | 'non-negotiables';

export type IconToken =
  | 'cpu'
  | 'wrench'
  | 'layers'
  | 'users'
  | 'sparkles'
  | 'home'
  | 'building'
  | 'briefcase'
  | 'compass'
  | 'code'
  | 'hammer'
  | 'film'
  | 'landmark'
  | 'trending'
  | 'shield'
  | 'wallet'
  | 'calculator'
  | 'bar-chart'
  | 'brain'
  | 'message'
  | 'lightbulb'
  | 'target'
  | 'check-square'
  | 'crown'
  | 'palette'
  | 'heart-handshake'
  | 'stethoscope'
  | 'graduation'
  | 'globe'
  | 'camera'
  | 'megaphone'
  | 'pen-tool'
  | 'scale'
  | 'flame'
  | 'settings'
  | 'footprints'
  | 'laptop'
  | 'zap'
  | 'book'
  | 'clock'
  | 'calendar'
  | 'flag'
  | 'eye'
  | 'eye-off'
  | 'alert'
  | 'car'
  | 'armchair'
  | 'repeat'
  | 'user-x'
  | 'lock'
  | 'file-warning'
  | 'plane'
  | 'moon'
  | 'award'
  | 'bot'
  | 'leaf'
  | 'activity'
  | 'trophy'
  | 'utensils'
  | 'hard-hat'
  | 'gavel'
  | 'train'
  | 'dumbbell';

export interface OptionPresentationMeta {
  icon: IconToken;
  techPct?: number;
  practicalPct?: number;
}

export interface QuestionPresentationConfig {
  uiVariant: QuestionUiVariant;
  spectrumLeft?: string;
  spectrumRight?: string;
  optionMeta?: Record<string, OptionPresentationMeta>;
}

export const QUESTION_PRESENTATION_MAP: Record<string, QuestionPresentationConfig> = {
  technicalOrientation: {
    uiVariant: 'spectrum',
    spectrumLeft: 'People & Creative',
    spectrumRight: 'Software & AI',
    optionMeta: {
      '9': { icon: 'code' },
      '7': { icon: 'wrench' },
      '5': { icon: 'layers' },
      '2': { icon: 'users' },
      not_clear: { icon: 'compass' },
    },
  },
  workMode: {
    uiVariant: 'card-grid',
    optionMeta: {
      remote: { icon: 'home' },
      hybrid: { icon: 'laptop' },
      onsite: { icon: 'building' },
      field: { icon: 'compass' },
      not_clear: { icon: 'sparkles' },
    },
  },
  outputMedium: {
    uiVariant: 'card-grid',
    optionMeta: {
      '9': { icon: 'code' },
      '7': { icon: 'hammer' },
      '5': { icon: 'film' },
      '2': { icon: 'landmark' },
      not_clear: { icon: 'layers' },
    },
  },
  financialStrategy: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Calm Stability',
    spectrumRight: 'High Upside',
    optionMeta: {
      '10': { icon: 'trending' },
      '8': { icon: 'briefcase' },
      '4': { icon: 'shield' },
      '2': { icon: 'wallet' },
      not_clear: { icon: 'compass' },
    },
  },
  mathAnalyticalAptitude: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Verbal & People',
    spectrumRight: 'Advanced Math',
    optionMeta: {
      '9': { icon: 'calculator' },
      '7': { icon: 'bar-chart' },
      '5': { icon: 'brain' },
      '2': { icon: 'message' },
      not_clear: { icon: 'compass' },
    },
  },
  ambiguityTolerance: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Strict Protocols',
    spectrumRight: 'Open Freedom',
    optionMeta: {
      '9': { icon: 'lightbulb' },
      '6': { icon: 'target' },
      '4': { icon: 'layers' },
      '2': { icon: 'check-square' },
      not_clear: { icon: 'compass' },
    },
  },
  leadershipScope: {
    uiVariant: 'card-grid',
    optionMeta: {
      '9': { icon: 'crown' },
      '7': { icon: 'palette' },
      '5': { icon: 'heart-handshake' },
      '2': { icon: 'target' },
      not_clear: { icon: 'sparkles' },
    },
  },
  helpingAndHumanImpact: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Products & Systems',
    spectrumRight: 'Direct Care',
    optionMeta: {
      '10': { icon: 'stethoscope' },
      '7': { icon: 'graduation' },
      '5': { icon: 'globe' },
      '2': { icon: 'cpu' },
      not_clear: { icon: 'heart-handshake' },
    },
  },
  creativeDesignAptitude: {
    uiVariant: 'card-grid',
    optionMeta: {
      '9': { icon: 'camera' },
      '7': { icon: 'megaphone' },
      '5': { icon: 'pen-tool' },
      '2': { icon: 'scale' },
      not_clear: { icon: 'sparkles' },
    },
  },
  physicalDexterityTacticalCraft: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Desk-Based',
    spectrumRight: 'Peak Physical',
    optionMeta: {
      '9': { icon: 'flame' },
      '7': { icon: 'settings' },
      '4': { icon: 'footprints' },
      '2': { icon: 'laptop' },
      not_clear: { icon: 'compass' },
    },
  },
  technicalPracticalBalance: {
    uiVariant: 'balance-split',
    optionMeta: {
      '1': { icon: 'wrench', techPct: 0, practicalPct: 100 },
      '9': { icon: 'code', techPct: 100, practicalPct: 0 },
      '7': { icon: 'cpu', techPct: 70, practicalPct: 30 },
      '6': { icon: 'layers', techPct: 60, practicalPct: 40 },
      '3': { icon: 'hammer', techPct: 30, practicalPct: 70 },
      not_clear: { icon: 'compass' },
    },
  },
  governanceLawPublicService: {
    uiVariant: 'card-grid',
    optionMeta: {
      '10': { icon: 'shield' },
      '8': { icon: 'train' },
      '6': { icon: 'gavel' },
      '2': { icon: 'trending' },
      not_clear: { icon: 'globe' },
    },
  },
  continuousLearning: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Timeless Craft',
    spectrumRight: 'Fast-Changing Tech',
    optionMeta: {
      '9': { icon: 'zap' },
      '7': { icon: 'book' },
      '4': { icon: 'landmark' },
      '2': { icon: 'palette' },
      not_clear: { icon: 'sparkles' },
    },
  },
  feedbackHorizon: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Multi-Year Legacy',
    spectrumRight: 'Same-Day Results',
    optionMeta: {
      '9': { icon: 'zap' },
      '7': { icon: 'clock' },
      '5': { icon: 'calendar' },
      '2': { icon: 'flag' },
      not_clear: { icon: 'compass' },
    },
  },
  publicVisibility: {
    uiVariant: 'card-grid',
    optionMeta: {
      '9': { icon: 'camera' },
      '7': { icon: 'megaphone' },
      '5': { icon: 'users' },
      '2': { icon: 'eye-off' },
      not_clear: { icon: 'eye' },
    },
  },
  pressureDynamics: {
    uiVariant: 'spectrum',
    spectrumLeft: 'Calm Routine',
    spectrumRight: 'Live Crisis',
    optionMeta: {
      '9': { icon: 'flame' },
      '7': { icon: 'target' },
      '4': { icon: 'calendar' },
      '2': { icon: 'leaf' },
      not_clear: { icon: 'compass' },
    },
  },
  lifestylePainPoints: { uiVariant: 'pain-points' },
  existingSkills: { uiVariant: 'skills-matrix' },
  preferredIndustries: { uiVariant: 'industry-grid' },
  coreLifeDriver: {
    uiVariant: 'card-grid',
    optionMeta: {
      '10': { icon: 'landmark' },
      '8': { icon: 'trending' },
      '6': { icon: 'film' },
      '4': { icon: 'heart-handshake' },
      not_clear: { icon: 'sparkles' },
    },
  },
  nonNegotiables: { uiVariant: 'non-negotiables' },
};

export interface SkillDomainGroup {
  id: string;
  label: string;
  matchKeywords: string[];
}

export const SKILL_DOMAIN_GROUPS: SkillDomainGroup[] = [
  {
    id: 'software_data',
    label: 'Software',
    matchKeywords: ['programming', 'mathematics', 'website', 'data analysis'],
  },
  {
    id: 'engineering_hardware',
    label: 'Engineering',
    matchKeywords: [
      'electronics',
      '3d cad',
      'plc programming',
      'robotics',
      'clean energy',
      'smart buildings',
      'industrial manufacturing',
    ],
  },
  {
    id: 'business_strategy',
    label: 'Business',
    matchKeywords: [
      'product management',
      'enterprise client',
      'business budgeting',
      'sales,',
      'team leadership',
    ],
  },
  {
    id: 'creative_media',
    label: 'Creative',
    matchKeywords: ['brand marketing', 'creative writing', 'graphic design', 'film acting', 'fashion modeling'],
  },
  {
    id: 'healthcare_bio',
    label: 'Health',
    matchKeywords: ['medical devices', 'biology, anatomy', 'patient care'],
  },
  {
    id: 'gov_ops_perf',
    label: 'Gov & Ops',
    matchKeywords: ['law,', 'public administration', 'railway logistics', 'sports training', 'aviation', 'cooking'],
  },
];

export function getSkillDomainId(skillText: string): string {
  const lower = skillText.toLowerCase();
  for (const grp of SKILL_DOMAIN_GROUPS) {
    if (grp.matchKeywords.some((kw) => lower.includes(kw))) {
      return grp.id;
    }
  }
  return 'gov_ops_perf';
}

export function getIndustryIcon(industryText: string): IconToken {
  const lower = industryText.toLowerCase();
  if (lower.includes('medical devices')) return 'activity';
  if (lower.includes('technology & software')) return 'code';
  if (lower.includes('industrial automation')) return 'bot';
  if (lower.includes('renewable')) return 'leaf';
  if (lower.includes('smart buildings')) return 'building';
  if (lower.includes('business strategy')) return 'briefcase';
  if (lower.includes('indian government')) return 'landmark';
  if (lower.includes('cinema')) return 'film';
  if (lower.includes('fashion')) return 'sparkles';
  if (lower.includes('sports')) return 'trophy';
  if (lower.includes('medicine, surgery')) return 'stethoscope';
  if (lower.includes('finance, banking')) return 'trending';
  if (lower.includes('law, judiciary')) return 'gavel';
  if (lower.includes('civil engineering')) return 'hard-hat';
  if (lower.includes('aviation')) return 'plane';
  if (lower.includes('hospitality')) return 'utensils';
  return 'graduation';
}

export function getPainPointIcon(text: string): IconToken {
  const lower = text.toLowerCase();
  if (lower.includes('commuting')) return 'car';
  if (lower.includes('sitting still')) return 'armchair';
  if (lower.includes('repetitive')) return 'repeat';
  if (lower.includes('isolation')) return 'user-x';
  if (lower.includes('micromanagement')) return 'lock';
  if (lower.includes('bureaucracy')) return 'file-warning';
  if (lower.includes('60+ hour')) return 'flame';
  if (lower.includes('low pay')) return 'wallet';
  if (lower.includes('no clear path')) return 'trending';
  if (lower.includes('meaningful difference')) return 'compass';
  if (lower.includes('frequent travel')) return 'plane';
  if (lower.includes('unstable income')) return 'alert';
  if (lower.includes('night shifts')) return 'moon';
  return 'award';
}

export function getNonNegotiableMeta(text: string): { title: string; detail: string; icon: IconToken } {
  const parenIndex = text.indexOf('(');
  const title = parenIndex > 0 ? text.slice(0, parenIndex).trim() : text;
  const detail =
    parenIndex > 0
      ? text.slice(parenIndex + 1, text.endsWith(')') ? text.length - 1 : text.length).trim()
      : '';

  const lower = text.toLowerCase();
  let icon: IconToken = 'shield';
  if (lower.includes('fitness')) icon = 'dumbbell';
  else if (lower.includes('predictable')) icon = 'clock';
  else if (lower.includes('earning')) icon = 'trending';
  else if (lower.includes('family')) icon = 'home';
  else if (lower.includes('remote')) icon = 'laptop';
  else if (lower.includes('security')) icon = 'shield';
  else if (lower.includes('ethical')) icon = 'heart-handshake';
  else if (lower.includes('creative freedom')) icon = 'lightbulb';
  else if (lower.includes('low stress')) icon = 'leaf';
  else if (lower.includes('close to home')) icon = 'compass';
  else if (lower.includes('advancement')) icon = 'award';
  else if (lower.includes('prestige')) icon = 'crown';

  return { title, detail, icon };
}

export function isQuestionAnswered(answers: AssessmentAnswerState, questionId: string): boolean {
  const raw = answers[questionId as keyof AssessmentAnswerState];
  if (Array.isArray(raw)) return raw.length > 0;
  return raw !== undefined && raw !== null && raw !== '';
}
