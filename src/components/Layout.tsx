import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  Building2,
  ClipboardCheck,
  Compass,
  FileCheck2,
  GraduationCap,
  Home,
  Info,
  Landmark,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './Logo';

const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [
      { to: '/', label: 'Home', icon: Home },
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/eligibility', label: 'Check Eligibility', icon: ClipboardCheck },
    ],
  },
  {
    title: 'Explore Schemes',
    items: [
      { to: '/scholarships', label: 'Scholarships', icon: GraduationCap },
      { to: '/government-schemes', label: 'Government Schemes', icon: Landmark },
      { to: '/central-schemes', label: 'Central Government Schemes', icon: Building2 },
      { to: '/karnataka-schemes', label: 'Karnataka Schemes', icon: MapPin },
      { to: '/directory', label: 'Scheme Directory', icon: Compass },
    ],
  },
  {
    title: 'Planning & Guidance',
    items: [
      { to: '/saved', label: 'Saved Schemes', icon: Bookmark },
      { to: '/guidance', label: 'Application Guidance', icon: FileCheck2 },
      { to: '/awareness', label: 'Awareness & FAQs', icon: BookOpen },
    ],
  },
  {
    title: 'Trust & Information',
    items: [
      { to: '/about', label: 'About Us', icon: Info },
      { to: '/privacy', label: 'Privacy Policy', icon: ShieldCheck },
    ],
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { dbUser, firebaseUser, logout, toast, dismissToast, savedSchemes } = useApp();
  const location = useLocation();

  const pageTitle = (() => {
    const p = location.pathname;
    if (p === '/') return 'Home';
    if (p === '/dashboard') return 'Personal Dashboard';
    if (p === '/eligibility') return 'Eligibility Checker';
    if (p === '/scholarships') return 'Scholarships';
    if (p === '/government-schemes') return 'Government Schemes';
    if (p === '/central-schemes') return 'Central Government Schemes';
    if (p === '/karnataka-schemes') return 'Karnataka State Schemes';
    if (p === '/directory') return 'Official Portal Directory';
    if (p === '/saved') return 'Saved Schemes & Tracking';
    if (p.startsWith('/guidance')) return 'Application Guidance';
    if (p === '/awareness') return 'Awareness & FAQs';
    if (p === '/about') return 'About Us';
    if (p === '/privacy') return 'Privacy Policy';
    if (p === '/auth') return 'Account Sign In';
    if (p === '/admin') return 'Admin Scheme Management';
    return 'Scheme Discovery';
  })();

  const renderNavLinks = (onItemClick?: () => void) => (
    <div className="space-y-6">
      {NAV_SECTIONS.map((section) => (
        <div key={section.title}>
          <p className="px-3 text-[11px] font-semibold tracking-wide text-slate-400">
            {section.title}
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onItemClick}
                    className={({ isActive }) =>
                      `flex min-h-[40px] items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#0F2440] text-white'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.to === '/saved' && savedSchemes.length > 0 && (
                      <span className="font-mono text-xs tabular-nums opacity-80">
                        {savedSchemes.length}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {dbUser?.role === 'admin' && (
        <div>
          <p className="px-3 text-[11px] font-semibold tracking-wide text-slate-400">
            Administration
          </p>
          <ul className="mt-1.5 space-y-0.5">
            <li>
              <NavLink
                to="/admin"
                onClick={onItemClick}
                className={({ isActive }) =>
                  `flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-700 text-white'
                      : 'text-teal-800 hover:bg-teal-50'
                  }`
                }
              >
                <Shield className="h-4 w-4 shrink-0" />
                <span>Admin Panel</span>
              </NavLink>
            </li>
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap">
            <BrandLogo className="h-8 w-8 shrink-0" />
            <span className="font-display text-sm font-bold tracking-tight text-[#0F2440]">
              SchemeChecker
            </span>
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          {renderNavLinks()}
        </nav>

        <div className="border-t border-slate-200 p-4">
          {firebaseUser ? (
            <div className="space-y-3">
              <div className="text-xs">
                <p className="truncate font-semibold text-slate-900">
                  {dbUser?.displayName || firebaseUser.displayName || 'Signed-in User'}
                </p>
                <p className="truncate text-slate-500">{firebaseUser.email}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#19365E]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login / Register</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5"
              >
                <BrandLogo className="h-8 w-8 shrink-0" />
                <span className="font-display text-sm font-bold text-[#0F2440]">
                  SchemeChecker
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-5">
              {renderNavLinks(() => setMobileOpen(false))}
            </nav>
            <div className="border-t border-slate-200 p-4">
              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-medium text-white"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login / Register</span>
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean 3-zone Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate font-display text-sm font-semibold text-slate-900 sm:text-base">
              {pageTitle}
            </span>
          </div>

          <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <Link
              to="/scholarships"
              className="whitespace-nowrap shrink-0 hover:text-slate-900"
            >
              Scholarships
            </Link>
            <Link
              to="/government-schemes"
              className="whitespace-nowrap shrink-0 hover:text-slate-900"
            >
              Schemes
            </Link>
            <Link
              to="/directory"
              className="whitespace-nowrap shrink-0 hover:text-slate-900"
            >
              Official Portals
            </Link>
            <Link
              to="/privacy"
              className="whitespace-nowrap shrink-0 hover:text-slate-900"
            >
              Privacy
            </Link>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/eligibility"
              className="inline-flex min-h-[40px] items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              Check Eligibility
            </Link>
          </div>
        </header>

        {/* Global Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={`text-xs font-semibold ${
                    toast.type === 'error'
                      ? 'text-rose-700'
                      : toast.type === 'success'
                      ? 'text-emerald-700'
                      : 'text-[#0F2440]'
                  }`}
                >
                  {toast.type === 'error'
                    ? 'Action Failed'
                    : toast.type === 'success'
                    ? 'Success'
                    : 'Notice'}
                </p>
                <p className="mt-0.5 text-sm text-slate-700">{toast.text}</p>
              </div>
              <button
                type="button"
                aria-label="Dismiss message"
                onClick={dismissToast}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>

        {/* Quiet Institutional Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-8 sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-lg space-y-2">
              <div className="flex items-center gap-2">
                <BrandLogo className="h-7 w-7" />
                <span className="font-display text-sm font-bold text-[#0F2440]">
                  Scholarship &amp; Government Scheme Eligibility Checker
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Educational and informational scheme discovery platform. Not a
                government website and not affiliated with any government ministry
                or department. Always verify final eligibility, deadlines, and
                application steps directly on official government portals.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <Link to="/eligibility" className="hover:text-slate-900">
                Eligibility Checker
              </Link>
              <Link to="/directory" className="hover:text-slate-900">
                Official Portals
              </Link>
              <Link to="/awareness" className="hover:text-slate-900">
                Awareness &amp; FAQs
              </Link>
              <Link to="/about" className="hover:text-slate-900">
                About Us
              </Link>
              <Link to="/privacy" className="hover:text-slate-900">
                Privacy Policy
              </Link>
              <Link to="/auth" className="hover:text-slate-900">
                {firebaseUser ? 'Account' : 'Login / Register'}
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
