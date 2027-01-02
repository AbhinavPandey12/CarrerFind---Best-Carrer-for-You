export const DEFAULT_COMPARE_SLUGS = [
  'ai-engineer',
  'ml-engineer',
  'ai-product-manager',
  'forward-deployed-engineer',
] as const;

const COMPARE_STATE_PREFIX = 'careerfind_compare_state:';

export interface StoredCompareState {
  assessmentKey: string | null;
  selectedSlugs: string[];
}

export function getCompareStorageScope(userId?: string | null): string {
  return userId ? `user:${userId}` : 'guest';
}

function sanitizeSlugs(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const valid: string[] = [];
  for (const item of input) {
    if (typeof item === 'string' && item.trim().length > 0 && !valid.includes(item)) {
      valid.push(item);
      if (valid.length === 4) break;
    }
  }
  return valid;
}

export function readCompareState(scope: string): StoredCompareState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${COMPARE_STATE_PREFIX}${scope}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const validSlugs = sanitizeSlugs(parsed.selectedSlugs);
    if (validSlugs.length === 0) return null;
    return {
      assessmentKey: typeof parsed.assessmentKey === 'string' ? parsed.assessmentKey : null,
      selectedSlugs: validSlugs,
    };
  } catch {
    return null;
  }
}

export function saveCompareState(scope: string, state: StoredCompareState): void {
  if (typeof window === 'undefined') return;
  try {
    const validSlugs = sanitizeSlugs(state.selectedSlugs);
    window.localStorage.setItem(
      `${COMPARE_STATE_PREFIX}${scope}`,
      JSON.stringify({
        assessmentKey: state.assessmentKey ?? null,
        selectedSlugs: validSlugs,
      }),
    );
  } catch {
    // ignore storage errors
  }
}
