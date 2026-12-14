/**
 * @module telemetry
 * Client-side telemetry and behavioral analytics for CareerFind.
 * Persists tab clicks, session retention heartbeats, and error diagnostics
 * to `/api/analytics/track` while keeping call sites lightweight.
 */

export interface TelemetryEvent {
  event: string;
  properties?: Record<string, unknown>;
  timestamp: string;
}

const SESSION_STORAGE_KEY = 'careerfind_session_token';

/** Retrieve or generate a per-tab-session identifier for retention & duration tracking. */
export function getSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    let token = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!token) {
      token =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `cf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, token);
    }
    return token;
  } catch {
    return null;
  }
}

function postAnalytics(payload: Record<string, unknown>, useBeacon = false): void {
  if (typeof window === 'undefined') return;
  try {
    const body = JSON.stringify(payload);
    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon('/api/analytics/track', blob)) {
        return;
      }
    }
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      // Swallow analytics network errors so UX is never disrupted
    });
  } catch {
    // Ignore restricted environments
  }
}

/** Core dispatch — logs in dev and bridges to analytics providers if configured. */
function dispatch(entry: TelemetryEvent): void {
  if (typeof window === 'undefined') return;

  if (process.env.NODE_ENV === 'development') {
    console.info(`[Telemetry] ${entry.event}`, entry.properties ?? {});
  }
}

/**
 * Track a named user action or system event.
 * Safe to call unconditionally — no-ops server-side.
 */
export function track(event: string, properties?: Record<string, unknown>): void {
  dispatch({ event, properties, timestamp: new Date().toISOString() });
}

/**
 * Track a tab click in the database for Admin analytics (Students vs Host/Mentors).
 */
export function trackTabClick(
  tabKey: string,
  tabLabel: string,
  options?: { tabCategory?: string; route?: string; useBeacon?: boolean },
): void {
  if (typeof window === 'undefined') return;
  const route = options?.route || window.location.pathname || '/';
  const tabCategory = options?.tabCategory || 'navigation';
  const sessionToken = getSessionToken();

  track('tab_clicked', { tabKey, tabLabel, tabCategory, route });
  postAnalytics(
    {
      type: 'tab_click',
      sessionToken,
      tabKey,
      tabLabel,
      tabCategory,
      route,
    },
    Boolean(options?.useBeacon),
  );
}

/**
 * Send a session retention heartbeat or page-view ping.
 */
export function sendRetentionHeartbeat(options: {
  type: 'session_start' | 'session_heartbeat' | 'page_view';
  route?: string;
  durationDeltaSec?: number;
  useBeacon?: boolean;
}): void {
  if (typeof window === 'undefined') return;
  const sessionToken = getSessionToken();
  if (!sessionToken) return;

  postAnalytics(
    {
      type: options.type,
      sessionToken,
      route: options.route || window.location.pathname || '/',
      durationDeltaSec: options.durationDeltaSec ?? 0,
    },
    Boolean(options.useBeacon),
  );
}

/**
 * Track an error with optional context. Normalises Error objects
 * and plain strings into a consistent structure, and forwards to SystemLog.
 */
export function trackError(
  err: unknown,
  context?: Record<string, unknown>,
): void {
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;

  dispatch({
    event: 'error_encountered',
    properties: {
      error_message: message,
      error_stack: process.env.NODE_ENV === 'development' ? stack : undefined,
      ...context,
    },
    timestamp: new Date().toISOString(),
  });

  if (typeof window !== 'undefined') {
    const source = String(context?.component || context?.source || 'ClientApp');
    // Avoid recursive logging if the analytics endpoint itself errors
    if (source !== 'Analytics') {
      postAnalytics({
        type: 'error',
        sessionToken: getSessionToken(),
        source,
        message,
        route: window.location.pathname || '/',
        metadata: context,
      });
    }
  }
}

/**
 * Measure the wall-clock duration of an async operation and emit
 * a telemetry event with the elapsed milliseconds.
 */
export async function measure<T>(
  label: string,
  fn: () => Promise<T>,
  extraProps?: Record<string, unknown>,
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    track(`${label}_completed`, {
      duration_ms: Date.now() - start,
      success: true,
      ...extraProps,
    });
    return result;
  } catch (err) {
    track(`${label}_failed`, {
      duration_ms: Date.now() - start,
      success: false,
      error_message: err instanceof Error ? err.message : String(err),
      ...extraProps,
    });
    throw err;
  }
}

/**
 * Measure a synchronous operation.
 */
export function measureSync<T>(
  label: string,
  fn: () => T,
  extraProps?: Record<string, unknown>,
): T {
  const start = Date.now();
  try {
    const result = fn();
    track(`${label}_completed`, {
      duration_ms: Date.now() - start,
      success: true,
      ...extraProps,
    });
    return result;
  } catch (err) {
    track(`${label}_failed`, {
      duration_ms: Date.now() - start,
      success: false,
      error_message: err instanceof Error ? err.message : String(err),
      ...extraProps,
    });
    throw err;
  }
}
