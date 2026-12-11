'use client';

import React, { useState, useMemo } from 'react';
import {
  Activity,
  Database,
  Server,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Wrench,
  Trash2,
  Download,
  Cpu,
  HardDrive,
} from 'lucide-react';
import { formatDuration } from './AdminUserAnalyticsTab';
import { useIncrementalSlice } from '@/lib/perf';

interface AdminMonitoringTabProps {
  monitoring: any;
  loading: boolean;
  onRefresh: () => void;
  onMaintenanceAction: (action: string, logId?: string) => Promise<void>;
  actionNotice: string | null;
}

const AdminMonitoringTab = React.memo(function AdminMonitoringTab({
  monitoring,
  loading,
  onRefresh,
  onMaintenanceAction,
  actionNotice,
}: AdminMonitoringTabProps) {
  const [logLevelFilter, setLogLevelFilter] = useState<'ALL' | 'ERROR' | 'WARN' | 'INFO'>('ALL');
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const rawLogs = monitoring?.logs;
  const logs: any[] = useMemo(
    () =>
      (rawLogs || []).filter((l: any) =>
        logLevelFilter === 'ALL' ? true : l.level === logLevelFilter,
      ),
    [rawLogs, logLevelFilter],
  );
  const { visibleItems: visibleLogs, hasMore: hasMoreLogs, sentinelRef } =
    useIncrementalSlice(logs, 25);

  const runAction = async (action: string, logId?: string) => {
    setBusyAction(logId || action);
    try {
      await onMaintenanceAction(action, logId);
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadAuditJson = () => {
    if (!monitoring) return;
    const blob = new Blob([JSON.stringify(monitoring, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careerfind-system-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !monitoring) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 rounded-3xl bg-slate-900/60 border border-slate-800" />
        <div className="h-72 rounded-3xl bg-slate-900/60 border border-slate-800" />
      </div>
    );
  }

  const health = monitoring?.health || {};
  const counts = monitoring?.tableCounts || {};
  const audits = monitoring?.audits || {};

  return (
    <div className="space-y-8">
      {actionNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <span className="font-medium">{actionNotice}</span>
        </div>
      )}

      {/* Runtime & DB Health Diagnostics */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Server className="w-5 h-5 text-emerald-400" />
              Website Runtime, Database & Health Monitoring
            </h2>
            <p className="text-xs text-slate-400">
              Live server telemetry, SQLite query latency, memory footprint, and maintenance controls
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 text-slate-200 hover:text-white flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => runAction('run_health_check')}
              disabled={!!busyAction}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Run Health Check</span>
            </button>
            <button
              onClick={() => runAction('cleanup_stale_bookings')}
              disabled={!!busyAction}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 flex items-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Cleanup Stale Bookings</span>
            </button>
            <button
              onClick={handleDownloadAuditJson}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Audit JSON</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">System Status</span>
            <span
              className={`text-lg font-extrabold ${
                health.status === 'HEALTHY'
                  ? 'text-emerald-400'
                  : health.status === 'ATTENTION'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {health.status || 'HEALTHY'}
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">{health.environment}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">SQLite Latency</span>
            <span className="text-lg font-extrabold text-indigo-300 font-mono">
              {health.dbLatencyMs || 0} ms
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Prisma Query Ping</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Server Uptime</span>
            <span className="text-lg font-extrabold text-white font-mono">
              {formatDuration(health.uptimeSec)}
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">{health.nodeVersion}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
              <Cpu className="w-3 h-3" /> Heap Memory
            </span>
            <span className="text-lg font-extrabold text-purple-300 font-mono">
              {health.heapUsedMb || 0} / {health.heapTotalMb || 0} MB
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">RSS: {health.memoryRssMb || 0} MB</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block flex items-center gap-1">
              <HardDrive className="w-3 h-3" /> Tracked Events
            </span>
            <span className="text-lg font-extrabold text-white font-mono">
              {(counts.tabClicks || 0) + (counts.sessions || 0)}
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">
              {counts.tabClicks || 0} clicks • {counts.sessions || 0} sessions
            </span>
          </div>
        </div>
      </div>

      {/* Database Inventory & Content Integrity Audits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Database Row Counts */}
        <div className="rounded-3xl glass-panel p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-400" />
            Database Inventory & Storage Counts
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'Total Users', value: counts.users },
              { label: 'Students', value: counts.students },
              { label: 'Verified Mentors', value: counts.verifiedMentors },
              { label: 'Careers', value: counts.careers },
              { label: 'Curated Videos', value: counts.videos },
              { label: 'Assessments', value: counts.assessments },
              { label: 'Shadow Bookings', value: counts.bookings },
              { label: 'Open Host Slots', value: `${counts.openSlots}/${counts.availabilitySlots}` },
              { label: 'Safety Reports', value: `${counts.openReports} open / ${counts.reports}` },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{item.label}</span>
                <span className="text-base font-bold text-white font-mono">{item.value ?? 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Content & Platform Integrity Audits */}
        <div className="rounded-3xl glass-panel p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Platform Integrity & Maintenance Checks
          </h3>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Verified Hosts with 0 Open Availability Slots</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold font-mono ${
                  audits.mentorsWithoutOpenSlotsCount > 0
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {audits.mentorsWithoutOpenSlotsCount || 0}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Careers Missing Curated Video Embeds</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold font-mono ${
                  audits.careersMissingVideosCount > 0
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {audits.careersMissingVideosCount || 0}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Stale Past-Due Pending Bookings</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold font-mono ${
                  audits.stalePendingBookingsCount > 0
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {audits.stalePendingBookingsCount || 0}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Unresolved Client/API Error Logs</span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold font-mono ${
                  audits.unresolvedErrorCount > 0
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {audits.unresolvedErrorCount || 0}
              </span>
            </div>
          </div>

          {audits.mentorsWithoutOpenSlots?.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/20 text-[11px] text-amber-200">
              <strong className="block mb-1">Hosts needing availability reminder:</strong>
              {audits.mentorsWithoutOpenSlots
                .map((m: any) => `${m.user?.name} (${m.company})`)
                .join(', ')}
            </div>
          )}
        </div>
      </div>

      {/* System & Error Logs Stream */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-400" />
              System Diagnostic & Error Logs ({logs.length})
            </h3>
            <p className="text-xs text-slate-400">
              Live operational events, client runtime errors, and admin maintenance actions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'ERROR', 'WARN', 'INFO'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLogLevelFilter(lvl)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors ${
                  logLevelFilter === lvl
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}

            <button
              onClick={() => runAction('clear_resolved_logs')}
              disabled={!!busyAction}
              className="px-3 py-1 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear Resolved</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {logs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
              No diagnostic logs found for this filter.
            </div>
          ) : (
            visibleLogs.map((entry: any) => (
              <div
                key={entry.id}
                className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        entry.level === 'ERROR'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : entry.level === 'WARN'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {entry.level}
                    </span>
                    <span className="font-mono font-semibold text-indigo-300">{entry.source}</span>
                    {entry.route && <span className="font-mono text-[11px] text-slate-500">{entry.route}</span>}
                    {entry.userRole && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {entry.userRole}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-200 break-words">{entry.message}</p>
                  <p className="text-[10px] text-slate-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  {entry.resolved ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => runAction('resolve_log', entry.id)}
                      disabled={busyAction === entry.id}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
          {hasMoreLogs && <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
});

export default AdminMonitoringTab;
