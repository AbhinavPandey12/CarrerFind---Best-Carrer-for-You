'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { track, trackError, trackTabClick } from '@/lib/telemetry';
import { throttleRaf } from '@/lib/perf';
import ProfileAvatar from '@/components/ProfileAvatar';
import {
  Compass,
  Menu,
  X,
  LogOut,
  Bookmark,
  ChevronDown,
  LayoutDashboard,
  Sun,
  Moon,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Calendar,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  /* ─── Initialize Theme ──────────────────────────────────────── */
  useEffect(() => {
    try {
      const isLight = document.documentElement.classList.contains('light');
      const stored = localStorage.getItem('careerfind-theme');
      if (stored === 'light' || (!stored && isLight)) {
        setTheme('light');
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      } else {
        setTheme('dark');
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      }
    } catch {
      // Ignore localStorage restrictions
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      if (nextTheme === 'light') {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
        localStorage.setItem('careerfind-theme', 'light');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
        localStorage.setItem('careerfind-theme', 'dark');
      }
    } catch {
      // Ignore localStorage restrictions
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('careerfind-theme-change', { detail: { theme: nextTheme } }));
    }
    track('theme_toggled', { theme: nextTheme });
  };

  const dropdownRef = useRef<HTMLDivElement>(null);
  const avatarBtnRef = useRef<HTMLButtonElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  /* ─── Data Fetching ─────────────────────────────────────────── */
  const fetchUser = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch('/api/auth/me', { signal });
      const data = await res.json();
      if (!signal?.aborted) {
        setCurrentUser(data.user ?? null);
      }
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      trackError(e, { component: 'Navbar', action: 'fetchUser' });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchUser(controller.signal);
    return () => controller.abort();
  }, [pathname, fetchUser]);

  /* ─── Close menus on route change ──────────────────────────── */
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  /* ─── Auto-close mobile drawer when resizing to desktop ────── */
  useEffect(() => {
    const handleResize = throttleRaf(() => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    });
    window.addEventListener('resize', handleResize);
    return () => {
      handleResize.cancel();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  /* ─── Keyboard & outside-click accessibility ────────────────── */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (userDropdownOpen) {
          setUserDropdownOpen(false);
          avatarBtnRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          hamburgerRef.current?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [userDropdownOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!userDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [userDropdownOpen]);

  /* Lock body scroll when mobile drawer is open */
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  /* ─── Logout handler ────────────────────────────────────────── */
  const handleLogout = async () => {
    track('user_logged_out', { userId: currentUser?.id, role: currentUser?.role });
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e: any) {
      trackError(e, { component: 'Navbar', action: 'handleLogout' });
    }
    setCurrentUser(null);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  /* ─── Navigation links ──────────────────────────────────────── */
  const navLinks: Array<{
    name: string;
    href: string;
    tabKey: string;
    external?: boolean;
  }> = [
    { name: 'Explore Careers', href: '/careers', tabKey: 'nav_explore_careers' },
    { name: 'Assessment', href: '/assessment', tabKey: 'nav_assessment' },
    { name: 'Day in the Life', href: '/videos', tabKey: 'nav_day_in_life' },
    { name: 'Job Shadowing', href: '/shadowing', tabKey: 'nav_job_shadowing' },
    { name: 'Compare', href: '/student/compare', tabKey: 'nav_compare' },
    {
      name: 'Build your Resume',
      href: 'https://resumebuilder-omega-nine.vercel.app/builder',
      tabKey: 'nav_build_resume',
      external: true,
    },
  ];

  const getDashboardLink = () => {
    if (!currentUser) return '/student/dashboard';
    if (currentUser.role === 'MENTOR') return '/mentor/dashboard';
    if (currentUser.role === 'ADMIN') return '/admin/dashboard';
    return '/student/dashboard';
  };

  const getDashboardLabel = () => {
    if (!currentUser) return 'Dashboard';
    if (currentUser.role === 'MENTOR') return 'Mentor Portal';
    if (currentUser.role === 'ADMIN') return 'Admin Portal';
    return 'Dashboard';
  };

  const roleMeta = useMemo(() => {
    if (currentUser?.role === 'MENTOR') {
      return {
        label: 'Mentor',
        Icon: Briefcase,
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        iconBgClass: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40',
        buttonClass: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30',
      };
    }
    if (currentUser?.role === 'ADMIN') {
      return {
        label: 'Admin',
        Icon: ShieldCheck,
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        iconBgClass: 'bg-amber-600/20 text-amber-300 border-amber-500/40',
        buttonClass: 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30',
      };
    }
    return {
      label: 'Student / Professional',
      Icon: GraduationCap,
      badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      iconBgClass: 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40',
      buttonClass: 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30',
    };
  }, [currentUser?.role]);
  const RoleIcon = roleMeta.Icon;

  /** Exact match for single-segment roots, prefix match for sub-pages */
  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <header role="banner" className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#0b0f19]/85 backdrop-blur-xl">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        {/* ── Main Navigation Bar ─────────────────────────────── */}
        <div className="flex items-center justify-between h-16">

          {/* LEFT: Brand Logo + Desktop Nav Links */}
          <div className="flex items-center gap-7 xl:gap-8 min-w-0">
            {/* Brand Logo */}
            <NextLink
              href="/"
              className="flex items-center gap-2.5 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg p-0.5"
              aria-label="CareerFind Home"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold tracking-tight text-white group-hover:text-slate-200 transition-colors">
                Career<span className="text-indigo-400">Find</span>
              </span>
            </NextLink>

            {/* Desktop Navigation Links (visible at 100% zoom on desktop/laptop) */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const active = !link.external && isLinkActive(link.href);
                const linkClassName = `px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  active
                    ? 'text-white bg-white/[0.08] font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`;
                const handleClick = () =>
                  trackTabClick(link.tabKey, link.name, {
                    tabCategory: 'navigation',
                    route: link.href,
                    useBeacon: Boolean(link.external),
                  });

                return link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={handleClick}
                    className={linkClassName}
                  >
                    {link.name}
                  </a>
                ) : (
                  <NextLink
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={handleClick}
                    className={linkClassName}
                  >
                    {link.name}
                  </NextLink>
                );
              })}
            </nav>
          </div>

          {/* RIGHT: Desktop Actions (Dashboard, Profile/Auth) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* User Profile or Sign In / Sign Up */}
            {currentUser ? (
              <div className="flex items-center gap-2.5">
                {/* Direct Dashboard Link */}
                <NextLink
                  href={getDashboardLink()}
                  onClick={() =>
                    trackTabClick(
                      currentUser.role === 'MENTOR'
                        ? 'nav_mentor_portal'
                        : currentUser.role === 'ADMIN'
                        ? 'nav_admin_portal'
                        : 'nav_student_dashboard',
                      getDashboardLabel(),
                      { tabCategory: 'portal', route: getDashboardLink() },
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-sm transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${roleMeta.buttonClass}`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>{getDashboardLabel()}</span>
                </NextLink>

                {/* Role-Based Profile Icon & Avatar Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    ref={avatarBtnRef}
                    onClick={() => setUserDropdownOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={userDropdownOpen}
                    aria-label={`Account menu for ${currentUser.name}`}
                    className="flex items-center gap-1.5 p-1 rounded-full hover:ring-2 hover:ring-indigo-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-all"
                  >
                    <ProfileAvatar
                      name={currentUser.name}
                      role={currentUser.role}
                      gender={currentUser.gender}
                      size="xs"
                    />
                    <ChevronDown
                      className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${
                        userDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown menu */}
                  {userDropdownOpen && (
                    <div
                      role="menu"
                      aria-label="User account menu"
                      className="absolute right-0 top-full mt-2 w-60 rounded-xl glass-panel p-1.5 shadow-2xl z-50 border border-slate-700/80 bg-slate-900/95 backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-100"
                    >
                        {/* User Identity Header */}
                        <div className="px-3 py-2.5 border-b border-white/[0.06] flex items-start gap-2.5">
                          <ProfileAvatar
                            name={currentUser.name}
                            role={currentUser.role}
                            gender={currentUser.gender}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {currentUser.email}
                            </p>
                            <span className={`mt-1 inline-flex items-center gap-1 text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${roleMeta.badgeClass}`}>
                              <RoleIcon className="w-2.5 h-2.5" />
                              {roleMeta.label}
                            </span>
                          </div>
                        </div>

                        {/* Navigation Links inside Dropdown */}
                        <div className="py-1">
                          <NextLink
                            href={getDashboardLink()}
                            role="menuitem"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                          >
                            <LayoutDashboard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{getDashboardLabel()}</span>
                          </NextLink>

                          {currentUser.role === 'STUDENT' && (
                            <NextLink
                              href="/student/saved"
                              role="menuitem"
                              onClick={() => {
                                setUserDropdownOpen(false);
                                trackTabClick('nav_saved_watchlist', 'Saved Careers & Watchlist', {
                                  tabCategory: 'portal',
                                  route: '/student/saved',
                                });
                              }}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                            >
                              <Bookmark className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>Saved Careers & Watchlist</span>
                            </NextLink>
                          )}

                          {currentUser.role === 'MENTOR' && (
                            <NextLink
                              href="/mentor/availability"
                              role="menuitem"
                              onClick={() => {
                                setUserDropdownOpen(false);
                                trackTabClick('nav_mentor_availability', 'Manage Availability Slots', {
                                  tabCategory: 'portal',
                                  route: '/mentor/availability',
                                });
                              }}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                            >
                              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>Manage Availability Slots</span>
                            </NextLink>
                          )}
                        </div>

                        {/* Theme Toggle in Profile Menu */}
                        <div className="border-t border-white/[0.06] py-1 px-1">
                          <button
                            role="menuitem"
                            type="button"
                            onClick={toggleTheme}
                            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors group cursor-pointer"
                            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                          >
                            <div className="flex items-center gap-2">
                              {theme === 'dark' ? (
                                <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                              ) : (
                                <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              )}
                              <span>Theme</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400 font-medium capitalize">
                                {theme === 'dark' ? 'Dark' : 'Light'}
                              </span>
                              <div
                                className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex items-center ${
                                  theme === 'dark' ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
                                }`}
                              >
                                <div className="w-3 h-3 rounded-full bg-white shadow-sm" />
                              </div>
                            </div>
                          </button>
                        </div>

                        {/* Sign Out Action */}
                        <div className="border-t border-white/[0.06] pt-1">
                          <button
                            role="menuitem"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <LogOut className="w-3.5 h-3.5 shrink-0" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
                </button>
                <NextLink
                  href="/auth/login"
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-white/[0.05]"
                >
                  Log In
                </NextLink>
                <NextLink
                  href="/auth/login?mode=signup"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold btn-contrast-cta transition-all shadow-sm whitespace-nowrap"
                >
                  Sign Up
                </NextLink>
              </div>
            )}
          </div>

          {/* RIGHT: Mobile Controls (< 1024px) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
            <button
              ref={hamburgerRef}
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-all"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Navigation Drawer ─────────────────────────── */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 z-30 lg:hidden bg-black/60 backdrop-blur-sm"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-down Drawer Menu */}
          <nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            className="relative z-40 lg:hidden border-b border-white/[0.08] bg-slate-950/98 backdrop-blur-2xl animate-in slide-in-from-top-2 duration-200"
          >
            <div className="w-full px-4 sm:px-6 pt-3 pb-6 space-y-3">

              {/* Direct Dashboard Link (when authenticated) */}
              {currentUser && (
                <NextLink
                  href={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-xl bg-indigo-600/15 border border-indigo-500/30 text-white font-medium text-xs hover:bg-indigo-600/25 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Go to {getDashboardLabel()}</span>
                  </div>
                  <span className="text-[10px] text-indigo-300 font-mono" aria-hidden="true">→</span>
                </NextLink>
              )}

              {/* Main Nav Links */}
              <div className="space-y-1" role="list">
                {navLinks.map((link) => {
                  const active = !link.external && isLinkActive(link.href);
                  const mobileLinkClassName = `flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'text-white bg-white/[0.08] font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                  }`;
                  const handleMobileClick = () => {
                    setMobileMenuOpen(false);
                    trackTabClick(link.tabKey, link.name, {
                      tabCategory: 'navigation',
                      route: link.href,
                      useBeacon: Boolean(link.external),
                    });
                  };

                  return link.external ? (
                    <a
                      key={link.href}
                      href={link.href}
                      role="listitem"
                      onClick={handleMobileClick}
                      className={mobileLinkClassName}
                    >
                      {link.name}
                    </a>
                  ) : (
                    <NextLink
                      key={link.href}
                      href={link.href}
                      role="listitem"
                      aria-current={active ? 'page' : undefined}
                      onClick={handleMobileClick}
                      className={mobileLinkClassName}
                    >
                      {link.name}
                    </NextLink>
                  );
                })}

                <NextLink
                  href="/about"
                  role="listitem"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.04] transition-colors"
                >
                  About & Safety Policies
                </NextLink>
              </div>

              {/* Mobile Drawer Theme Toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300 hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {theme === 'dark' ? (
                      <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span>Theme</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-medium capitalize">
                      {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                    </span>
                    <div
                      className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex items-center ${
                        theme === 'dark' ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <div className="w-3 h-3 rounded-full bg-white shadow-sm" />
                    </div>
                  </div>
                </button>
              </div>

              {/* Mobile Drawer Auth Footer */}
              <div className="border-t border-white/[0.07] pt-3">
                {currentUser ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProfileAvatar
                        name={currentUser.name}
                        role={currentUser.role}
                        gender={currentUser.gender}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
                        <p className="text-[10px] text-slate-400">{roleMeta.label}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <NextLink
                      href="/auth/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 text-center py-2.5 text-sm font-medium text-slate-200 rounded-xl bg-white/[0.06] border border-white/[0.08] hover:bg-white/[0.1] transition-colors"
                    >
                      Log In
                    </NextLink>
                    <NextLink
                      href="/auth/login?mode=signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 text-center py-2.5 text-sm font-semibold rounded-xl btn-contrast-cta transition-all"
                    >
                      Sign Up
                    </NextLink>
                  </div>
                )}
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
