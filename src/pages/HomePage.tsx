import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Calendar,
  ClipboardCheck,
  Compass,
  ExternalLink,
  GraduationCap,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SchemeCard } from '../components/SchemeCard';
import {
  EDUCATION_LEVELS,
  INCOME_RANGES,
  INDIAN_STATES,
} from '../lib/eligibilityEngine';

export function HomePage() {
  const {
    schemes,
    stats,
    loadingPublic,
    publicError,
    savedSchemes,
    recentActivity,
    firebaseUser,
  } = useApp();
  const navigate = useNavigate();

  const [quickState, setQuickState] = useState('Karnataka');
  const [quickEdu, setQuickEdu] = useState('Undergraduate');
  const [quickIncome, setQuickIncome] = useState('₹1,00,000 – ₹2,50,000');

  const featuredSchemes = schemes.filter((s) => s.isFeatured).slice(0, 4);
  const popularScholarships = schemes
    .filter((s) => s.schemeType === 'Scholarship')
    .slice(0, 3);
  const recentlyAdded = [...schemes].slice(-3).reverse();

  const today = new Date().toISOString().slice(0, 10);
  const upcomingDeadlines = schemes
    .filter((s) => s.applicationDeadline && s.applicationDeadline >= today)
    .sort((a, b) =>
      (a.applicationDeadline || '').localeCompare(b.applicationDeadline || '')
    )
    .slice(0, 4);

  const handleQuickCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      state: quickState,
      educationLevel: quickEdu,
      incomeRange: quickIncome,
    });
    navigate(`/eligibility?${params.toString()}`);
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0F2440] text-white">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <p className="text-xs font-semibold tracking-wide text-teal-300">
              Privacy-First Discovery · Central &amp; State Portals
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-white [text-wrap:balance] sm:text-4xl lg:text-[2.65rem]">
              Find Government Scholarships &amp; Schemes You May Be Eligible For.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
              Discover financial assistance, scholarships and government benefits
              based on your eligibility — all in one place.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/eligibility"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-500 whitespace-nowrap shrink-0"
              >
                <span>Check My Eligibility</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/scholarships"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-400/40 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                Explore Scholarships
              </Link>
            </div>

            <p className="mt-5 flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal-300" />
              <span>
                No Aadhaar numbers, OTPs, bank details, or document uploads
                collected. Anonymous checking supported.
              </span>
            </p>
          </div>

          <div className="relative min-h-[240px] bg-slate-800 lg:col-span-5">
            <img
              src="/src/assets/images/hero_scholarship_campus_1796149583231.jpg"
              alt="Indian university students collaborating with laptops and notebooks in a bright library"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2440]/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0F2440]/40 lg:to-transparent" />
          </div>
        </div>
      </section>

      {/* Platform Dataset Statistics (strictly from live PostgreSQL database) */}
      <section aria-labelledby="dataset-stats-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="dataset-stats-heading"
            className="font-display text-xl font-bold text-slate-900"
          >
            Platform Dataset Statistics
          </h2>
          <span className="text-xs text-slate-500">
            Counts reflect curated records currently stored in our PostgreSQL
            database
          </span>
        </div>

        {publicError ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {publicError}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Total Schemes</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0F2440] tabular-nums">
                {loadingPublic ? '—' : stats?.totalSchemes ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">
                Central Government
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0F2440] tabular-nums">
                {loadingPublic ? '—' : stats?.centralSchemes ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">
                State Government
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0F2440] tabular-nums">
                {loadingPublic ? '—' : stats?.stateSchemes ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">
                Scholarship Schemes
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-teal-700 tabular-nums">
                {loadingPublic ? '—' : stats?.scholarshipSchemes ?? 0}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-5 sm:col-span-1">
              <p className="text-xs font-medium text-slate-500">
                Saved by You
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                {firebaseUser ? savedSchemes.length : '0'}
              </p>
              {!firebaseUser && (
                <Link
                  to="/auth"
                  className="mt-1 inline-block text-[11px] font-medium text-teal-700 hover:underline"
                >
                  Sign in to save schemes
                </Link>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Quick Access Cards */}
      <section aria-labelledby="quick-access-heading">
        <h2
          id="quick-access-heading"
          className="mb-4 font-display text-xl font-bold text-slate-900"
        >
          Quick Access
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              to: '/scholarships',
              title: 'Find Scholarships',
              desc: 'Browse merit, means-tested, and category scholarships from NSP & SSP.',
              icon: GraduationCap,
            },
            {
              to: '/government-schemes',
              title: 'Find Government Schemes',
              desc: 'Explore welfare schemes across skills, health, housing, and agriculture.',
              icon: Landmark,
            },
            {
              to: '/eligibility',
              title: 'Check Eligibility',
              desc: 'Match your education, state, and income band without registering.',
              icon: ClipboardCheck,
            },
            {
              to: '/saved',
              title: 'Saved Schemes',
              desc: 'Track personal application progress and verified deadlines.',
              icon: Bookmark,
            },
            {
              to: '/guidance',
              title: 'Application Links & Guidance',
              desc: 'Read document checklists and step-by-step official portal guidance.',
              icon: ExternalLink,
            },
            {
              to: '/directory',
              title: 'Scholarship Portal Directory',
              desc: 'Direct links to NSP, Karnataka SSP, SSP Post-Matric, and myScheme.',
              icon: Compass,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600/50 hover:bg-slate-50/70"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#0F2440] group-hover:bg-teal-50 group-hover:text-teal-700">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Eligibility Checker Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Quick Eligibility Checker
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Start with three details to pre-fill the full rule-based checker.
              Nothing is saved unless you opt in.
            </p>
          </div>
          <Link
            to="/eligibility"
            className="text-sm font-semibold text-teal-700 hover:underline whitespace-nowrap"
          >
            Open Full Eligibility Form →
          </Link>
        </div>

        <form
          onSubmit={handleQuickCheck}
          className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label
              htmlFor="quick-state"
              className="block text-xs font-semibold text-slate-700"
            >
              State of Residence
            </label>
            <select
              id="quick-state"
              value={quickState}
              onChange={(e) => setQuickState(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="quick-edu"
              className="block text-xs font-semibold text-slate-700"
            >
              Education Level
            </label>
            <select
              id="quick-edu"
              value={quickEdu}
              onChange={(e) => setQuickEdu(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="quick-income"
              className="block text-xs font-semibold text-slate-700"
            >
              Annual Family Income Range
            </label>
            <select
              id="quick-income"
              value={quickIncome}
              onChange={(e) => setQuickIncome(e.target.value)}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {INCOME_RANGES.map((inc) => (
                <option key={inc} value={inc}>
                  {inc}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="min-h-[42px] w-full rounded-lg bg-[#0F2440] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#19365E]"
            >
              Continue to Check
            </button>
          </div>
        </form>
      </section>

      {/* Recommended / Featured Schemes */}
      <section aria-labelledby="recommended-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2
              id="recommended-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              Recommended Schemes
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Key Central and Karnataka scholarship &amp; student assistance programs
              with verified official sources.
            </p>
          </div>
          <Link
            to="/scholarships"
            className="text-sm font-semibold text-teal-700 hover:underline whitespace-nowrap"
          >
            View All →
          </Link>
        </div>

        {loadingPublic ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {featuredSchemes.map((scheme) => (
              <SchemeCard key={scheme.id} scheme={scheme} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Scholarships + Recently Added + Deadlines */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Popular Scholarships
          </h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {popularScholarships.map((s) => (
              <li key={s.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to={`/guidance/${s.slug}`}
                  className="text-sm font-semibold text-slate-900 hover:text-teal-700"
                >
                  {s.schemeName}
                </Link>
                <p className="mt-0.5 text-xs text-slate-500">
                  {s.governmentLevel} · {s.benefitAmount || 'See official details'}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Recently Added &amp; Updated
          </h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {recentlyAdded.map((s) => (
              <li key={s.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to={`/guidance/${s.slug}`}
                  className="text-sm font-semibold text-slate-900 hover:text-teal-700"
                >
                  {s.schemeName}
                </Link>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {s.categoryName} · Verified {s.lastVerifiedDate}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900">
              Application Deadlines Approaching
            </h2>
            <Calendar className="h-4 w-4 text-slate-400" />
          </div>
          {upcomingDeadlines.length > 0 ? (
            <ul className="mt-4 divide-y divide-slate-100">
              {upcomingDeadlines.map((s) => (
                <li key={s.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/guidance/${s.slug}`}
                    className="text-sm font-semibold text-slate-900 hover:text-teal-700"
                  >
                    {s.schemeName}
                  </Link>
                  <p className="mt-0.5 font-mono text-xs text-amber-700 tabular-nums">
                    Verified deadline: {s.applicationDeadline}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-800">
                No verified upcoming deadlines in dataset
              </p>
              <p className="mt-1">
                We never fabricate cycle dates. Check the National Scholarship
                Portal (NSP) or Karnataka SSP directly for current academic year
                cutoffs.
              </p>
              <Link
                to="/directory"
                className="mt-2 inline-block font-semibold text-teal-700 hover:underline"
              >
                Open Official Portal Directory →
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Government Portal Directory Preview & User Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Official Government Portal Directory
            </h2>
            <Link
              to="/directory"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Full Directory →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                name: 'National Scholarship Portal (NSP)',
                level: 'Central Government',
                url: 'https://scholarships.gov.in/',
              },
              {
                name: 'Karnataka SSP Portal',
                level: 'Karnataka Government',
                url: 'https://ssp.karnataka.gov.in/',
              },
              {
                name: 'myScheme Portal',
                level: 'Govt. of India Discovery',
                url: 'https://www.myscheme.gov.in/',
              },
            ].map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between rounded-lg border border-slate-200 p-4 transition-colors hover:border-teal-600/50 hover:bg-slate-50"
              >
                <div>
                  <Building2 className="h-4 w-4 text-[#0F2440]" />
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {p.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">{p.level}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                  <span>Visit Portal</span>
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Saved Schemes &amp; Recent Activity
            </h2>
            <Link
              to="/dashboard"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Dashboard →
            </Link>
          </div>

          {!firebaseUser ? (
            <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">
                Using anonymous mode
              </p>
              <p className="mt-1">
                Sign in optionally if you want to bookmark schemes, track
                application milestones, or save non-sensitive study preferences.
              </p>
              <Link
                to="/auth"
                className="mt-3 inline-flex items-center rounded-lg bg-[#0F2440] px-3.5 py-2 text-xs font-medium text-white"
              >
                Login / Register
              </Link>
            </div>
          ) : recentActivity.length === 0 && savedSchemes.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No saved schemes or activity recorded yet. Save any scholarship or
              scheme to track it here.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {savedSchemes.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"
                >
                  <span className="truncate font-semibold text-slate-900">
                    {item.scheme.schemeName}
                  </span>
                  <span className="shrink-0 font-medium text-teal-700">
                    {item.trackingStatus}
                  </span>
                </div>
              ))}
              {recentActivity.slice(0, 3).map((act) => (
                <p key={act.id} className="text-xs text-slate-600">
                  {act.action} ·{' '}
                  <span className="text-slate-400 tabular-nums">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </p>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
