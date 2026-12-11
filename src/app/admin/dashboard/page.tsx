'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { track, trackError } from '@/lib/telemetry';
import { formatDuration } from '@/lib/perf';
import ProfileAvatar from '@/components/ProfileAvatar';

const AdminUserAnalyticsTab = dynamic(
  () => import('@/components/admin/AdminUserAnalyticsTab'),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-3xl bg-slate-900/60 border border-slate-800" />
        <div className="h-80 rounded-3xl bg-slate-900/60 border border-slate-800" />
      </div>
    ),
  },
);

const AdminUserDirectoryTab = dynamic(
  () => import('@/components/admin/AdminUserDirectoryTab'),
  {
    ssr: false,
    loading: () => <div className="h-80 rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />,
  },
);

const AdminMonitoringTab = dynamic(
  () => import('@/components/admin/AdminMonitoringTab'),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 rounded-3xl bg-slate-900/60 border border-slate-800" />
        <div className="h-72 rounded-3xl bg-slate-900/60 border border-slate-800" />
      </div>
    ),
  },
);
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Calendar,
  Activity,
  ExternalLink,
  BarChart3,
  Users,
  Server,
  Lock,
  LogIn,
} from 'lucide-react';

type AdminTab =
  | 'analytics'
  | 'users'
  | 'monitoring'
  | 'verification'
  | 'bookings'
  | 'reports';

export default function AdminDashboardPage() {
  const [data, setData] = useState<any | null>(null);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [monitoring, setMonitoring] = useState<any | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(true);
  const [monitoringLoading, setMonitoringLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [range, setRange] = useState<string>('30d');
  const [category, setCategory] = useState<string>('all');
  const [maintenanceNotice, setMaintenanceNotice] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/overview');
      if (res.status === 401 || res.status === 403) {
        const errJson = await res.json().catch(() => ({}));
        setAuthError(errJson.error || 'Admin access is required to view this dashboard.');
        setData(null);
        return;
      }
      setAuthError(null);
      const json = await res.json();
      setData(json);
      track('admin_dashboard_viewed', {
        totalUsers: json.kpis?.totalUsers,
        pendingVerifications: json.kpis?.pendingVerifications,
      });
    } catch (e: any) {
      trackError(e, { component: 'AdminDashboardPage', action: 'fetchOverview' });
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const analyticsAbortRef = useRef<AbortController | null>(null);

  const fetchAnalytics = useCallback(async (targetRange: string, targetCat: string) => {
    analyticsAbortRef.current?.abort();
    const controller = new AbortController();
    analyticsAbortRef.current = controller;
    try {
      setAnalyticsLoading(true);
      const res = await fetch(
        `/api/admin/analytics?range=${encodeURIComponent(targetRange)}&category=${encodeURIComponent(targetCat)}`,
        { signal: controller.signal },
      );
      if (res.status === 401 || res.status === 403) return;
      const json = await res.json();
      if (!controller.signal.aborted) {
        setAnalytics(json);
      }
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      trackError(e, { component: 'AdminDashboardPage', action: 'fetchAnalytics' });
    } finally {
      if (!controller.signal.aborted) {
        setAnalyticsLoading(false);
      }
    }
  }, []);

  const fetchMonitoring = useCallback(async () => {
    try {
      setMonitoringLoading(true);
      const res = await fetch('/api/admin/monitoring');
      if (res.status === 401 || res.status === 403) return;
      const json = await res.json();
      setMonitoring(json);
    } catch (e: any) {
      trackError(e, { component: 'AdminDashboardPage', action: 'fetchMonitoring' });
    } finally {
      setMonitoringLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
    fetchMonitoring();
  }, [fetchOverview, fetchMonitoring]);

  useEffect(() => {
    fetchAnalytics(range, category);
    return () => {
      analyticsAbortRef.current?.abort();
    };
  }, [range, category, fetchAnalytics]);

  const handleVerifyMentor = async (mentorProfileId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      setActionLoading(true);
      await fetch('/api/admin/verify-mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mentorProfileId,
          status,
          notes:
            status === 'APPROVED'
              ? 'Corporate identity & credentials confirmed.'
              : 'Insufficient verification documentation.',
        }),
      });
      track('admin_mentor_verified', { mentorProfileId, status });
      fetchOverview();
      fetchMonitoring();
    } catch (e: any) {
      trackError(e, { component: 'AdminDashboardPage', action: 'verifyMentor', mentorProfileId, status });
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveReport = async (reportId: string, status: string) => {
    try {
      setActionLoading(true);
      await fetch('/api/admin/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId,
          status,
          adminNotes: 'Reviewed and addressed by Trust & Safety team.',
        }),
      });
      track('admin_report_resolved', { reportId, status });
      fetchOverview();
      fetchMonitoring();
    } catch (e: any) {
      trackError(e, { component: 'AdminDashboardPage', action: 'resolveReport', reportId, status });
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMaintenanceAction = async (action: string, logId?: string) => {
    try {
      setMaintenanceNotice(null);
      const res = await fetch('/api/admin/monitoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, logId }),
      });
      const json = await res.json();
      if (json.message) {
        setMaintenanceNotice(json.message);
      } else if (action === 'resolve_log') {
        setMaintenanceNotice('Diagnostic log marked as resolved.');
      }
      await Promise.all([fetchMonitoring(), fetchOverview()]);
    } catch (e: any) {
      trackError(e, { component: 'AdminDashboardPage', action: 'maintenanceAction' });
    }
  };

  if (loading && !data && !authError) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-16 animate-pulse space-y-6">
        <div className="h-44 rounded-3xl bg-slate-900/60 border border-slate-800" />
        <div className="h-80 rounded-3xl bg-slate-900/60 border border-slate-800" />
      </div>
    );
  }

  if (authError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="rounded-3xl glass-panel p-8 sm:p-10 border border-amber-500/30 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Protected Admin Route
            </span>
            <h1 className="text-2xl font-extrabold text-white">Admin Access Required</h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
              {authError} Please sign in using your Administrator credentials to access this portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In as Admin</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { kpis, pendingMentors = [], recentBookings = [], reports = [] } = data || {};
  const studentRet = analytics?.retention?.student;
  const mentorRet = analytics?.retention?.mentor;
  const healthStatus = monitoring?.health?.status || 'HEALTHY';

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-8 sm:py-12 space-y-8">
      {/* Top Banner & Platform KPIs */}
      <div className="rounded-2xl sm:rounded-3xl glass-panel banner-amber p-5 sm:p-8 md:p-10 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Platform Administration
              </span>
              <span className="text-xs text-slate-400">
                User Analytics, Retention, Trust & Website Maintenance
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white">
              Executive Admin Control Center
            </h1>
          </div>

          <div
            className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl font-medium self-start sm:self-auto border ${
              healthStatus === 'HEALTHY'
                ? 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30'
                : healthStatus === 'ATTENTION'
                ? 'text-amber-300 bg-amber-950/40 border-amber-500/30'
                : 'text-rose-300 bg-rose-950/40 border-rose-500/30'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>
              System: {healthStatus} ({monitoring?.health?.dbLatencyMs ?? '—'}ms DB)
            </span>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 pt-6 border-t border-slate-800/80">
          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Users</span>
            <span className="text-lg sm:text-2xl font-extrabold text-white">{kpis?.totalUsers || 0}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {kpis?.totalStudents || 0} Students • {kpis?.totalMentors || 0} Hosts
            </span>
          </div>

          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Tracked Tab Clicks</span>
            <span className="text-lg sm:text-2xl font-extrabold text-indigo-400">
              {analytics?.summary?.totalClicks ?? kpis?.totalTabClicks ?? 0}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {analytics?.summary?.totalStudentClicks ?? 0} Stu • {analytics?.summary?.totalMentorClicks ?? 0} Host
            </span>
          </div>

          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Avg Retention Span</span>
            <span className="text-lg sm:text-2xl font-extrabold text-emerald-400">
              {studentRet ? `${studentRet.avgRetentionPeriodDays}d` : '—'} /{' '}
              {mentorRet ? `${mentorRet.avgRetentionPeriodDays}d` : '—'}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Stu ({formatDuration(studentRet?.avgSessionDurationSec)}) • Host ({formatDuration(mentorRet?.avgSessionDurationSec)})
            </span>
          </div>

          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Verification Queue</span>
            <span className="text-lg sm:text-2xl font-extrabold text-amber-400">
              {kpis?.pendingVerifications || 0} Pending
            </span>
            <span className="text-[10px] text-amber-300/80 block mt-0.5">Requires Host Review</span>
          </div>

          <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-slate-900/70 border border-slate-800 col-span-2 lg:col-span-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Errors & Reports</span>
            <span className="text-lg sm:text-2xl font-extrabold text-rose-400">
              {(kpis?.unresolvedErrors || 0) + (kpis?.openReports || 0)} Open
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {kpis?.unresolvedErrors || 0} Errors • {kpis?.openReports || 0} Safety Reports
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'analytics'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>User Analytics & Tab Clicks</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Directory & Retention ({analytics?.userDirectory?.length || kpis?.totalUsers || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('monitoring')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'monitoring'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>Monitoring & Maintenance</span>
        </button>

        <button
          onClick={() => setActiveTab('verification')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'verification'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Mentor Verification ({pendingMentors.length})
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'bookings'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Shadow Bookings ({recentBookings.length})
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === 'reports'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Safety Reports ({reports.length})
        </button>
      </div>

      {/* TAB 1: User Analytics, Tab Clicks & Retention */}
      {activeTab === 'analytics' && (
        <AdminUserAnalyticsTab
          analytics={analytics}
          loading={analyticsLoading}
          range={range}
          category={category}
          onRangeChange={setRange}
          onCategoryChange={setCategory}
        />
      )}

      {/* TAB 2: User Directory & Individual Retention */}
      {activeTab === 'users' && (
        <AdminUserDirectoryTab
          users={analytics?.userDirectory || []}
          loading={analyticsLoading}
        />
      )}

      {/* TAB 3: Website Monitoring & Maintenance */}
      {activeTab === 'monitoring' && (
        <AdminMonitoringTab
          monitoring={monitoring}
          loading={monitoringLoading}
          onRefresh={fetchMonitoring}
          onMaintenanceAction={handleMaintenanceAction}
          actionNotice={maintenanceNotice}
        />
      )}

      {/* TAB 4: Verification Queue */}
      {activeTab === 'verification' && (
        <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              Pending Professional Identity Verifications
            </h2>
            <span className="text-xs text-slate-400">
              Audit corporate credentials & background before public marketplace publishing
            </span>
          </div>

          {pendingMentors.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
              Verification queue is empty. All current mentors have been reviewed!
            </div>
          ) : (
            <div className="space-y-4">
              {pendingMentors.map((m: any) => (
                <div
                  key={m.id}
                  className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <ProfileAvatar
                      name={m.user?.name}
                      role="MENTOR"
                      gender={m.user?.gender}
                      size="lg"
                      verified={m.isVerified}
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{m.user?.name}</h4>
                        <span className="text-xs text-slate-400">({m.user?.email})</span>
                      </div>
                      <p className="text-xs text-indigo-300 font-medium">
                        {m.title} @ <strong className="text-white">{m.company}</strong>
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Industry: {m.industry} • Experience: {m.experienceYears} yrs • Location:{' '}
                        {m.user?.location || 'Remote'}
                      </p>
                      {m.verificationNotes && (
                        <p className="text-xs text-amber-300/90 italic pt-1">
                          Applicant Submission Note: &ldquo;{m.verificationNotes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 self-stretch sm:self-end lg:self-center justify-end sm:justify-start">
                    <button
                      disabled={actionLoading}
                      onClick={() => handleVerifyMentor(m.id, 'APPROVED')}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve & Verify</span>
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleVerifyMentor(m.id, 'REJECTED')}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject Application</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Recent Bookings Oversight */}
      {activeTab === 'bookings' && (
        <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            Platform Job Shadowing Activity
          </h2>

          <div className="space-y-3">
            {recentBookings.map((b: any) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-white">{b.student?.name}</span>
                    <span className="text-slate-500">shadowing</span>
                    <span className="font-bold text-indigo-300">
                      {b.mentorProfile?.user?.name} ({b.mentorProfile?.company})
                    </span>
                  </div>
                  <p className="text-slate-400">
                    {b.sessionDate} • {b.sessionTime} ({b.sessionMode})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      b.status === 'APPROVED'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : b.status === 'COMPLETED'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {b.status}
                  </span>
                  {b.meetingUrl && (
                    <a
                      href={b.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
                    >
                      Room Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: Reports & Moderation */}
      {activeTab === 'reports' && (
        <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            Safety & Content Reports
          </h2>

          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
                No safety or content reports filed.
              </div>
            ) : (
              reports.map((r: any) => (
                <div
                  key={r.id}
                  className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">
                        {r.targetType}
                      </span>
                      <span className="font-semibold text-white">{r.targetName || r.targetId}</span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold">
                        {r.status}
                      </span>
                    </div>
                    <p className="text-slate-300">
                      <strong>Reason:</strong> {r.reason}
                    </p>
                    <p className="text-slate-500 text-[11px]">
                      Filed by {r.reporter?.name} ({r.reporter?.email})
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      disabled={actionLoading}
                      onClick={() => handleResolveReport(r.id, 'RESOLVED')}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      Mark Resolved
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleResolveReport(r.id, 'DISMISSED')}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-400 hover:text-white"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
