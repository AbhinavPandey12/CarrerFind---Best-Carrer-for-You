'use client';

import React, { useMemo, useState } from 'react';
import {
  Users,
  Search,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Clock,
  MousePointerClick,
} from 'lucide-react';
import { formatDuration } from './AdminUserAnalyticsTab';
import ProfileAvatar from '@/components/ProfileAvatar';
import { useDebouncedValue, useIncrementalSlice } from '@/lib/perf';

interface AdminUserDirectoryTabProps {
  users: any[];
  loading: boolean;
}

const AdminUserDirectoryTab = React.memo(function AdminUserDirectoryTab({
  users,
  loading,
}: AdminUserDirectoryTabProps) {
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'STUDENT' | 'MENTOR' | 'ADMIN'>('ALL');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 180);
  const [sortBy, setSortBy] = useState<'retentionDays' | 'totalClicks' | 'sessionsCount' | 'avgSessionSec'>(
    'totalClicks',
  );

  const filteredUsers = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return (users || [])
      .filter((u) => (roleFilter === 'ALL' ? true : u.role === roleFilter))
      .filter(
        (u) =>
          !q ||
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.company?.toLowerCase().includes(q) ||
          u.headline?.toLowerCase().includes(q),
      )
      .sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0));
  }, [users, roleFilter, debouncedSearch, sortBy]);

  const { visibleItems: visibleUsers, hasMore: hasMoreUsers, sentinelRef } =
    useIncrementalSlice(filteredUsers, 30);

  const roleCounts = useMemo(() => {
    const counts = { ALL: users.length, STUDENT: 0, MENTOR: 0, ADMIN: 0 };
    for (const u of users) {
      if (u.role === 'STUDENT') counts.STUDENT += 1;
      else if (u.role === 'MENTOR') counts.MENTOR += 1;
      else if (u.role === 'ADMIN') counts.ADMIN += 1;
    }
    return counts;
  }, [users]);

  if (loading && users.length === 0) {
    return <div className="h-80 rounded-3xl bg-slate-900/60 border border-slate-800 animate-pulse" />;
  }

  return (
    <div className="rounded-3xl glass-panel p-6 sm:p-8 border border-slate-800 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            User Directory, Individual Retention & Tab Activity
          </h2>
          <p className="text-xs text-slate-400">
            Inspect every Student and Host/Mentor’s session count, average duration, retention period, and most-used tab
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: `All (${roleCounts.ALL})` },
            { id: 'STUDENT', label: `Students (${roleCounts.STUDENT})` },
            { id: 'MENTOR', label: `Host / Mentors (${roleCounts.MENTOR})` },
            { id: 'ADMIN', label: `Admins (${roleCounts.ADMIN})` },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setRoleFilter(r.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                roleFilter === r.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900/70 text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, company, or headline..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 font-medium"
        >
          <option value="totalClicks">Sort by Most Tab Clicks</option>
          <option value="retentionDays">Sort by Longest Retention Period</option>
          <option value="sessionsCount">Sort by Most Sessions</option>
          <option value="avgSessionSec">Sort by Avg Session Time</option>
        </select>
      </div>

      {/* Directory Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="py-3 px-3">User</th>
              <th className="py-3 px-3">Role & Status</th>
              <th className="py-3 px-3 text-right">Sessions</th>
              <th className="py-3 px-3 text-right">Tab Clicks</th>
              <th className="py-3 px-3 text-right">Avg Session</th>
              <th className="py-3 px-3 text-right">Retention Period</th>
              <th className="py-3 px-3">Most Clicked Tab</th>
              <th className="py-3 px-3 text-right">Last Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No users match your search criteria.
                </td>
              </tr>
            ) : (
              visibleUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <ProfileAvatar
                        name={u.name}
                        role={u.role}
                        gender={u.gender}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate max-w-[180px]">{u.name}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[180px]">{u.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'STUDENT'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : u.role === 'MENTOR'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {u.role === 'STUDENT' && <GraduationCap className="w-3 h-3" />}
                        {u.role === 'MENTOR' && <Briefcase className="w-3 h-3" />}
                        {u.role === 'ADMIN' && <ShieldCheck className="w-3 h-3" />}
                        {u.role === 'MENTOR' ? 'HOST / MENTOR' : u.role}
                      </span>
                      {u.role === 'MENTOR' && u.verificationStatus && (
                        <span className="text-[10px] text-slate-400">
                          {u.company} • {u.verificationStatus}
                        </span>
                      )}
                      {u.role === 'STUDENT' && u.academicLevel && (
                        <span className="text-[10px] text-slate-400">{u.academicLevel}</span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-semibold text-white">
                    {u.sessionsCount}
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-indigo-300">
                    <span className="inline-flex items-center gap-1">
                      <MousePointerClick className="w-3 h-3 text-slate-500" />
                      {u.totalClicks}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {formatDuration(u.avgSessionSec)}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right font-mono">
                    <span className="font-bold text-emerald-300">{u.retentionDays} days</span>
                  </td>

                  <td className="py-3 px-3">
                    <span className="text-slate-200 font-medium">{u.favoriteTab}</span>
                    {u.favoriteTabCount > 0 && (
                      <span className="text-[10px] text-slate-500 ml-1">({u.favoriteTabCount}x)</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-right text-[11px] text-slate-400">
                    {u.lastSeenAt ? new Date(u.lastSeenAt).toLocaleDateString() : 'Never'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {hasMoreUsers && <div ref={sentinelRef} className="h-px w-full" aria-hidden="true" />}
      </div>
    </div>
  );
});

export default AdminUserDirectoryTab;
