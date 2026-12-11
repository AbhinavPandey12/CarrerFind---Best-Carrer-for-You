'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { sendRetentionHeartbeat } from '@/lib/telemetry';

const HEARTBEAT_INTERVAL_MS = 20000;

/**
 * Global invisible tracker that records page views and active session
 * retention duration (via periodic heartbeats + visibility/unload beacons).
 */
export default function AnalyticsTracker() {
  const pathname = usePathname();
  const pathnameRef = useRef<string>(pathname);
  const lastFlushRef = useRef<number>(Date.now());
  const isFirstMountRef = useRef<boolean>(true);

  pathnameRef.current = pathname;

  const flushActiveDuration = (useBeacon = false) => {
    const now = Date.now();
    const deltaSec = Math.round((now - lastFlushRef.current) / 1000);
    lastFlushRef.current = now;
    if (deltaSec > 0) {
      sendRetentionHeartbeat({
        type: 'session_heartbeat',
        route: pathnameRef.current,
        durationDeltaSec: Math.min(deltaSec, 300),
        useBeacon,
      });
    }
  };

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      lastFlushRef.current = Date.now();
      sendRetentionHeartbeat({
        type: 'session_start',
        route: pathname,
        durationDeltaSec: 0,
      });
    } else {
      const now = Date.now();
      const deltaSec = Math.max(0, Math.min(300, Math.round((now - lastFlushRef.current) / 1000)));
      lastFlushRef.current = now;
      sendRetentionHeartbeat({
        type: 'page_view',
        route: pathname,
        durationDeltaSec: deltaSec,
      });
    }
  }, [pathname]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        flushActiveDuration(false);
      } else {
        // Reset baseline while hidden so hidden idle time isn't counted as active retention
        lastFlushRef.current = Date.now();
      }
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushActiveDuration(true);
      } else {
        lastFlushRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      flushActiveDuration(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  return null;
}
