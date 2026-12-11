'use client';

import React, { useMemo, useState } from 'react';
import { useThemeMode } from '@/lib/useThemeMode';
import { useDebouncedValue, useIncrementalSlice, formatDuration } from '@/lib/perf';
export { formatDuration };
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  LineChart,
  Line,
} from 'recharts';
import {
  MousePointerClick,
  Clock,
  TrendingUp,
  Award,
  Search,
  Download,
  GraduationCap,
  Briefcase,
  Flame,
  Repeat,
  Users,
} from 'lucide-react';

interface AdminUserAnalyticsTabProps {
  analytics: any;
  loading: boolean;
  range: string;
  category: string;
  onRangeChange: (nextRange: string) => void;
  onCategoryChange: (nextCategory: string) => void;
}

// formatDuration imported & re-exported from @/lib/perf

const AdminUserAnalyticsTab = React.memo(function AdminUserAnalyticsTab({
  analytics,
  loading,
  range,
  category,
  onRangeChange,
  onCategoryChange,
}: AdminUserAnalyticsTabProps) {
  const { isLight, chartPalette } = useThemeMode();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 180);
  const [sortBy, setSortBy] = useState<'totalClicks' | 'studentClicks' | 'mentorClicks'>('totalClicks');

  const tabBreakdown: any[] = analytics?.tabBreakdown || [];
  const filteredTabs = useMemo(() => {
    const q = debouncedSearchQuery.trim().toLowerCase();
    return tabBreakdown
      .filter(
        (t) =>
          !q ||
          t.tabLabel.toLowerCase().includes(q) ||
          t.tabKey.toLowerCase().includes(q) ||
          t.route.toLowerCase().includes(q),
      )
      .sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0));
  }, [tabBreakdown, debouncedSearchQuery, sortBy]);

  const { visibleItems: visibleTabs, hasMore: hasMoreTabs, sentinelRef } =
    useIncrementalSlice(filteredTabs, 30);

  const topChartData = useMemo(() => {
    return tabBreakdown.slice(0, 10).map((t) => ({
      name: t.tabLabel.length > 22 ? t.tabLabel.slice(0, 20) + '…' : t.tabLabel,
      fullName: t.tabLabel,
      Students: t.studentClicks,
      'Host / Mentors': t.mentorClicks,
    }));
  }, [tabBreakdown]);

  const durationChartData = useMemo(() => {
    const sBuckets = analytics?.retention?.student?.durationBuckets || [];
    const mBuckets = analytics?.retention?.mentor?.durationBuckets || [];
    return sBuckets.map((b: any, i: number) => ({
      bucket: b.label,
      Students: b.count,
      'Host / Mentors': mBuckets[i]?.count || 0,
    }));
  }, [analytics]);

  const handleExportCsv = () => {
    if (!tabBreakdown.length) return;
    const headers = [
      'Tab Key',
      'Tab Label',
      'Category',
      'Route',
      'Student Clicks',
      'Student Share (%)',
      'Unique Students',
      'Host/Mentor Clicks',
      'Host/Mentor Share (%)',
      'Unique Host/Mentors',
      'Total Clicks',
    ];
    const rows = tabBreakdown.map((t) => [
      t.tabKey,
      `"${String(t.tabLabel).replace(/"/g, '""')}"`,
      t.tabCategory,
      t.route,
      t.studentClicks,
      t.studentSharePct,
      t.uniqueStudents,
      t.mentorClicks,
      t.mentorSharePct,
      t.uniqueMentors,
      t.totalClicks,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careerfind-tab-analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-3xl bg-slate-900/60 border border-slate-800" />
        <div className="h-80 rounded-3xl bg-slate-900/60 border border-slate-800" />
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const studentRet = analytics?.retention?.student || {};
  const mentorRet = analytics?.retention?.mentor || {};
  const cohortComparison = analytics?.retention?.cohortComparison || [];
  const dailyTrend = analytics?.dailyTrend || [];
  const topOverall = analytics?.topOverallTabs || [];
  const topStudents = analytics?.topStudentTabs || [];
  const topMentors = analytics?.topMentorTabs || [];

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="rounded-2xl glass-panel p-4 sm:p-5 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1">Time Window:</span>
          {[
            { id: '7d', label: 'Last 7 Days' },
            { id: '14d', label: 'Last 14 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => onRangeChange(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                range === opt.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900/70 text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 font-medium"
          >
            <option value="all">All Tab Categories</option>
            <option value="navigation">Primary Navigation Tabs</option>
            <option value="career_detail">Career Dossier Tabs</option>
            <option value="portal">Student & Mentor Portal Tabs</option>
            <option value="discovery_filter">Discovery Filter Tabs</option>
          </select>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top Insights Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Most Clicked Tab Overall
            </span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-base sm:text-lg font-extrabold text-white truncate">
            {summary.mostClickedOverall?.tabLabel || 'No clicks yet'}
          </p>
          <p className="text-xs text-slate-400">
            <strong className="text-amber-400">{summary.mostClickedOverall?.totalClicks || 0}</strong> total clicks (
            {summary.mostClickedOverall?.studentClicks || 0} Students •{' '}
            {summary.mostClickedOverall?.mentorClicks || 0} Hosts)
          </p>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-indigo-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Student Retention & Top Tab
            </span>
            <GraduationCap className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-base sm:text-lg font-extrabold text-white">
            {studentRet.avgRetentionPeriodDays || 0} days avg span
          </p>
          <p className="text-xs text-slate-400 truncate">
            Avg session: <strong className="text-indigo-300">{formatDuration(studentRet.avgSessionDurationSec)}</strong>{' '}
            • Top: <span className="text-white">{summary.mostClickedStudent?.tabLabel || '—'}</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-emerald-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Host / Mentor Retention & Top Tab
            </span>
            <Briefcase className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-base sm:text-lg font-extrabold text-white">
            {mentorRet.avgRetentionPeriodDays || 0} days avg span
          </p>
          <p className="text-xs text-slate-400 truncate">
            Avg session: <strong className="text-emerald-300">{formatDuration(mentorRet.avgSessionDurationSec)}</strong>{' '}
            • Top: <span className="text-white">{summary.mostClickedMentor?.tabLabel || '—'}</span>
          </p>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Click Split
            </span>
            <MousePointerClick className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-base sm:text-lg font-extrabold text-white">
            {summary.totalClicks || 0} Tab Clicks
          </p>
          <p className="text-xs text-slate-400">
            <strong className="text-indigo-300">{summary.totalStudentClicks || 0}</strong> Students •{' '}
            <strong className="text-emerald-300">{summary.totalMentorClicks || 0}</strong> Host/Mentors
          </p>
        </div>
      </div>

      {/* Grouped Bar Chart: Tab Clicks Students vs Host/Mentors */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <MousePointerClick className="w-5 h-5 text-indigo-400" />
              Tab Clicks Comparison: Students vs. Host / Mentors
            </h2>
            <p className="text-xs text-slate-400">
              Top 10 most-interacted website tabs broken down separately by Student and Host/Mentor role
            </p>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topChartData} margin={{ top: 10, right: 16, left: 0, bottom: 36 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.gridStroke} />
              <XAxis
                dataKey="name"
                tick={{ fill: chartPalette.tickColor, fontSize: 11 }}
                angle={-18}
                textAnchor="end"
                interval={0}
                height={60}
              />
              <YAxis tick={{ fill: chartPalette.tickColor, fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: chartPalette.tooltipBg,
                  border: `1px solid ${chartPalette.tooltipBorder}`,
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: chartPalette.tooltipText,
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} formatter={(v) => <span style={{ color: chartPalette.legendColor }}>{v}</span>} />
              <Bar dataKey="Students" fill={isLight ? '#4f46e5' : '#6366f1'} radius={[6, 6, 0, 0]} />
              <Bar dataKey="Host / Mentors" fill={isLight ? '#059669' : '#10b981'} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Most Clicked Tabs Leaderboards (Overall, Students, Host/Mentors) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overall Top Tabs */}
        <div className="rounded-3xl glass-panel p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Most Clicked Tabs (Overall)
          </h3>
          <div className="space-y-3">
            {topOverall.slice(0, 6).map((t: any, idx: number) => {
              const maxClicks = topOverall[0]?.totalClicks || 1;
              const pct = Math.round((t.totalClicks / maxClicks) * 100);
              return (
                <div key={t.tabKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate pr-2">
                      #{idx + 1} {t.tabLabel}
                    </span>
                    <span className="font-mono font-bold text-amber-400 shrink-0">{t.totalClicks}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{t.studentClicks} Students</span>
                    <span>{t.mentorClicks} Host/Mentors</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Student Tabs */}
        <div className="rounded-3xl glass-panel p-6 border border-indigo-500/20 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            Most Clicked by Students
          </h3>
          <div className="space-y-3">
            {topStudents.slice(0, 6).map((t: any, idx: number) => {
              const maxClicks = topStudents[0]?.studentClicks || 1;
              const pct = Math.round((t.studentClicks / maxClicks) * 100);
              return (
                <div key={t.tabKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate pr-2">
                      #{idx + 1} {t.tabLabel}
                    </span>
                    <span className="font-mono font-bold text-indigo-300 shrink-0">
                      {t.studentClicks} ({t.studentSharePct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    {t.uniqueStudents} unique student{t.uniqueStudents === 1 ? '' : 's'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Host / Mentor Tabs */}
        <div className="rounded-3xl glass-panel p-6 border border-emerald-500/20 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-400" />
            Most Clicked by Host / Mentors
          </h3>
          <div className="space-y-3">
            {topMentors.slice(0, 6).map((t: any, idx: number) => {
              const maxClicks = topMentors[0]?.mentorClicks || 1;
              const pct = Math.round((t.mentorClicks / maxClicks) * 100);
              return (
                <div key={t.tabKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate pr-2">
                      #{idx + 1} {t.tabLabel}
                    </span>
                    <span className="font-mono font-bold text-emerald-300 shrink-0">
                      {t.mentorClicks} ({t.mentorSharePct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    {t.uniqueMentors} unique host/mentor{t.uniqueMentors === 1 ? '' : 's'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Retention Period & Session Analytics */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Student Retention Card */}
          <div className="rounded-3xl glass-panel p-6 border border-indigo-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-400" />
                Student Retention Period & Engagement
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {studentRet.activeUsers || 0} / {studentRet.registeredUsers || 0} Active
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Retention Span</span>
                <span className="text-lg font-extrabold text-indigo-300">
                  {studentRet.avgRetentionPeriodDays || 0} days
                </span>
                <span className="text-[10px] text-slate-500 block">Max: {studentRet.maxRetentionPeriodDays || 0}d</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Session Time</span>
                <span className="text-lg font-extrabold text-white">
                  {formatDuration(studentRet.avgSessionDurationSec)}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Median: {formatDuration(studentRet.medianSessionDurationSec)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Multi-Day Return</span>
                <span className="text-lg font-extrabold text-emerald-400">{studentRet.returnRatePct || 0}%</span>
                <span className="text-[10px] text-slate-500 block">
                  {studentRet.totalSessions || 0} total sessions
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">DAU / WAU / MAU</span>
                <span className="text-sm font-bold text-white">
                  {studentRet.dau || 0} / {studentRet.wau || 0} / {studentRet.mau || 0}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Weekly Stickiness</span>
                <span className="text-lg font-extrabold text-purple-300">{studentRet.stickinessPct || 0}%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Clicks / Session</span>
                <span className="text-lg font-extrabold text-white">{studentRet.avgClicksPerSession || 0}</span>
              </div>
            </div>
          </div>

          {/* Host / Mentor Retention Card */}
          <div className="rounded-3xl glass-panel p-6 border border-emerald-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-400" />
                Host / Mentor Retention Period & Engagement
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {mentorRet.activeUsers || 0} / {mentorRet.registeredUsers || 0} Active
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Retention Span</span>
                <span className="text-lg font-extrabold text-emerald-300">
                  {mentorRet.avgRetentionPeriodDays || 0} days
                </span>
                <span className="text-[10px] text-slate-500 block">Max: {mentorRet.maxRetentionPeriodDays || 0}d</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Session Time</span>
                <span className="text-lg font-extrabold text-white">
                  {formatDuration(mentorRet.avgSessionDurationSec)}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Median: {formatDuration(mentorRet.medianSessionDurationSec)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Multi-Day Return</span>
                <span className="text-lg font-extrabold text-emerald-400">{mentorRet.returnRatePct || 0}%</span>
                <span className="text-[10px] text-slate-500 block">
                  {mentorRet.totalSessions || 0} total sessions
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">DAU / WAU / MAU</span>
                <span className="text-sm font-bold text-white">
                  {mentorRet.dau || 0} / {mentorRet.wau || 0} / {mentorRet.mau || 0}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Weekly Stickiness</span>
                <span className="text-lg font-extrabold text-teal-300">{mentorRet.stickinessPct || 0}%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Clicks / Session</span>
                <span className="text-lg font-extrabold text-white">{mentorRet.avgClicksPerSession || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Retention Curve & Daily Activity Trend */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl glass-panel p-6 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <Repeat className="w-4 h-4 text-purple-400" />
                Cohort Retention Curve (% Retained Across Days)
              </h3>
              <p className="text-xs text-slate-400">
                Share of active users returning over Day 1, Day 3, Day 7, Day 14, and Day 30 checkpoints
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cohortComparison} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.gridStroke} />
                  <XAxis dataKey="day" tick={{ fill: chartPalette.tickColor, fontSize: 11 }} />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fill: chartPalette.tickColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartPalette.tooltipBg,
                      border: `1px solid ${chartPalette.tooltipBorder}`,
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: chartPalette.tooltipText,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: chartPalette.legendColor }}>{v}</span>} />
                  <Area
                    type="monotone"
                    dataKey="studentRetentionPct"
                    name="Students (%)"
                    stroke={isLight ? '#4f46e5' : '#6366f1'}
                    fill={isLight ? '#4f46e5' : '#6366f1'}
                    fillOpacity={0.22}
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="mentorRetentionPct"
                    name="Host / Mentors (%)"
                    stroke={isLight ? '#059669' : '#10b981'}
                    fill={isLight ? '#059669' : '#10b981'}
                    fillOpacity={0.18}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl glass-panel p-6 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Daily Tab Clicks Trend (Students vs Host/Mentors)
              </h3>
              <p className="text-xs text-slate-400">
                Day-by-day interaction volume across the selected monitoring window
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyTrend} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.gridStroke} />
                  <XAxis dataKey="label" tick={{ fill: chartPalette.tickColor, fontSize: 11 }} minTickGap={18} />
                  <YAxis tick={{ fill: chartPalette.tickColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartPalette.tooltipBg,
                      border: `1px solid ${chartPalette.tooltipBorder}`,
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: chartPalette.tooltipText,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: chartPalette.legendColor }}>{v}</span>} />
                  <Line
                    type="monotone"
                    dataKey="studentClicks"
                    name="Student Clicks"
                    stroke={isLight ? '#4f46e5' : '#6366f1'}
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="mentorClicks"
                    name="Host / Mentor Clicks"
                    stroke={isLight ? '#059669' : '#10b981'}
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Session Duration Distribution */}
        <div className="rounded-3xl glass-panel p-6 border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Session Duration Distribution (Retention Depth)
            </h3>
            <p className="text-xs text-slate-400">
              How long Students vs. Host/Mentors remain actively engaged per session
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={durationChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartPalette.gridStroke} />
                <XAxis dataKey="bucket" tick={{ fill: chartPalette.tickColor, fontSize: 11 }} />
                <YAxis tick={{ fill: chartPalette.tickColor, fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartPalette.tooltipBg,
                    border: `1px solid ${chartPalette.tooltipBorder}`,
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: chartPalette.tooltipText,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: chartPalette.legendColor }}>{v}</span>} />
                <Bar dataKey="Students" fill={isLight ? '#4f46e5' : '#818cf8'} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Host / Mentors" fill={isLight ? '#059669' : '#34d399'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Complete Tab Clicks Breakdown Table */}
      <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              Complete Tab-by-Tab Click Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              Exact click counts, audience share, and unique active users per tab separately for Students and Host/Mentors
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter tabs..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 font-medium"
            >
              <option value="totalClicks">Sort by Total Clicks</option>
              <option value="studentClicks">Sort by Student Clicks</option>
              <option value="mentorClicks">Sort by Host/Mentor Clicks</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-3 px-3">Tab Name & Route</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-right text-indigo-300">Student Clicks</th>
                <th className="py-3 px-3 text-right">Unique Students</th>
                <th className="py-3 px-3 text-right text-emerald-300">Host/Mentor Clicks</th>
                <th className="py-3 px-3 text-right">Unique Hosts</th>
                <th className="py-3 px-3 text-right">Total Clicks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredTabs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No tab click events match your current filter.
                  </td>
                </tr>
              ) : (
                visibleTabs.map((t) => (
                  <tr key={t.tabKey} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3 px-3">
                      <p className="font-semibold text-white">{t.tabLabel}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{t.route}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 capitalize">
                        {t.tabCategory.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      <span className="font-bold text-indigo-300">{t.studentClicks}</span>{' '}
                      <span className="text-[10px] text-slate-500">({t.studentSharePct}%)</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">{t.uniqueStudents}</td>
                    <td className="py-3 px-3 text-right font-mono">
                      <span className="font-bold text-emerald-300">{t.mentorClicks}</span>{' '}
                      <span className="text-[10px] text-slate-500">({t.mentorSharePct}%)</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-300">{t.uniqueMentors}</td>
                    <td className="py-3 px-3 text-right font-mono font-extrabold text-white">
                      {t.totalClicks}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {hasMoreTabs && <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
});

export default AdminUserAnalyticsTab;
