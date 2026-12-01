import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACADEMIC_YEAR_OPTIONS,
  COURSE_OPTIONS,
  EDUCATION_LEVELS,
  INCOME_RANGES,
  INDIAN_STATES,
  SCORE_RANGES,
} from '../lib/eligibilityEngine';
import type { EligibilityInput, EligibilityMatchResult } from '../types/scheme';

const SPECIAL_CONDITION_OPTIONS = [
  'Orphan / Lost parents',
  'Ward of CAPF / Assam Rifles / Armed Forces',
  'Registered Construction / Labour Worker Ward',
  'Farmer / Agricultural Household',
];

export function EligibilityCheckerPage() {
  const [searchParams] = useSearchParams();
  const {
    firebaseUser,
    profilePreference,
    saveProfilePreference,
    savedSchemes,
    saveScheme,
    removeSavedScheme,
    showToast,
  } = useApp();

  const [form, setForm] = useState<EligibilityInput>({
    state: searchParams.get('state') || profilePreference?.state || 'Karnataka',
    educationLevel:
      searchParams.get('educationLevel') ||
      profilePreference?.educationLevel ||
      'Undergraduate',
    course: profilePreference?.course || 'Engineering / Technical',
    academicYear: profilePreference?.academicYear || '1st Year',
    incomeRange:
      searchParams.get('incomeRange') ||
      profilePreference?.incomeRange ||
      '₹1,00,000 – ₹2,50,000',
    academicScoreRange:
      profilePreference?.academicScoreRange || '75% – 84%',
    gender: profilePreference?.gender || 'Prefer not to say',
    socialCategory: profilePreference?.socialCategory || 'Prefer not to say',
    disabilityStatus: profilePreference?.disabilityStatus || 'None',
    specialConditions: [],
  });

  const [optInSave, setOptInSave] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<EligibilityMatchResult[] | null>(null);
  const [activeTab, setActiveTab] = useState<
    'all' | 'Potentially Eligible' | 'Possible Match – Verification Required' | 'Not Matched'
  >('all');

  useEffect(() => {
    if (profilePreference && !searchParams.get('state')) {
      setForm((prev) => ({
        ...prev,
        state: profilePreference.state || prev.state,
        educationLevel: profilePreference.educationLevel || prev.educationLevel,
        course: profilePreference.course || prev.course,
        academicYear: profilePreference.academicYear || prev.academicYear,
        incomeRange: profilePreference.incomeRange || prev.incomeRange,
        academicScoreRange:
          profilePreference.academicScoreRange || prev.academicScoreRange,
        gender: profilePreference.gender || prev.gender,
        socialCategory: profilePreference.socialCategory || prev.socialCategory,
        disabilityStatus:
          profilePreference.disabilityStatus || prev.disabilityStatus,
      }));
    }
  }, [profilePreference, searchParams]);

  const toggleCondition = (cond: string) => {
    setForm((prev) => ({
      ...prev,
      specialConditions: prev.specialConditions.includes(cond)
        ? prev.specialConditions.filter((c) => c !== cond)
        : [...prev.specialConditions, cond],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.state || !form.educationLevel || !form.incomeRange) {
      setError('Please select your state, education level, and income range.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/eligibility/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to evaluate eligibility.');
      }

      const data = await res.json();
      setResults(data.results || []);
      setActiveTab('all');

      if (optInSave && firebaseUser) {
        await saveProfilePreference({
          state: form.state,
          educationLevel: form.educationLevel,
          course: form.course,
          academicYear: form.academicYear,
          incomeRange: form.incomeRange,
          academicScoreRange: form.academicScoreRange,
          gender: form.gender,
          socialCategory: form.socialCategory,
          disabilityStatus: form.disabilityStatus,
          consentToSave: true,
        });
      } else if (optInSave && !firebaseUser) {
        showToast(
          'info',
          'Results calculated anonymously. Sign in if you want to store your profile preferences.'
        );
      }
    } catch (err: any) {
      setError(err.message || 'Unable to run eligibility check.');
    } finally {
      setSubmitting(false);
    }
  };

  const counts = results
    ? {
        potentially: results.filter(
          (r) => r.classification === 'Potentially Eligible'
        ).length,
        possible: results.filter(
          (r) => r.classification === 'Possible Match – Verification Required'
        ).length,
        notMatched: results.filter((r) => r.classification === 'Not Matched')
          .length,
      }
    : null;

  const filteredResults = results
    ? activeTab === 'all'
      ? results
      : results.filter((r) => r.classification === activeTab)
    : [];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Scholarship &amp; Scheme Eligibility Checker
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Compare your academic profile, residence, and broad income range
          against structured criteria stored in our scheme database. Checking is
          free and works without registration.
        </p>
      </div>

      {/* Privacy Notice Banner */}
      <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-800" />
          <div className="text-sm text-teal-950">
            <p className="font-semibold">
              Privacy-First Eligibility Processing
            </p>
            <p className="mt-1 text-xs leading-relaxed text-teal-900">
              We never ask for Aadhaar numbers, bank account numbers, OTPs,
              government portal passwords, or document uploads. Your answers are
              evaluated temporarily and are <strong>not saved permanently</strong>{' '}
              unless you are signed in and explicitly opt in below.
            </p>
          </div>
        </div>
      </div>

      {/* Eligibility Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">
          01. Academic &amp; Household Profile (Ranges Only)
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Optional demographic fields are used only where schemes define
          specific gender, category, or disability rules.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="elig-state"
              className="block text-xs font-semibold text-slate-700"
            >
              State of Residence *
            </label>
            <select
              id="elig-state"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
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
              htmlFor="elig-edu"
              className="block text-xs font-semibold text-slate-700"
            >
              Education Level *
            </label>
            <select
              id="elig-edu"
              required
              value={form.educationLevel}
              onChange={(e) =>
                setForm({ ...form, educationLevel: e.target.value })
              }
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
              htmlFor="elig-course"
              className="block text-xs font-semibold text-slate-700"
            >
              Course or Degree Stream
            </label>
            <select
              id="elig-course"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {COURSE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="elig-year"
              className="block text-xs font-semibold text-slate-700"
            >
              Academic Year of Study
            </label>
            <select
              id="elig-year"
              value={form.academicYear}
              onChange={(e) =>
                setForm({ ...form, academicYear: e.target.value })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {ACADEMIC_YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="elig-income"
              className="block text-xs font-semibold text-slate-700"
            >
              Annual Family Income Range *
            </label>
            <select
              id="elig-income"
              required
              value={form.incomeRange}
              onChange={(e) =>
                setForm({ ...form, incomeRange: e.target.value })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {INCOME_RANGES.map((inc) => (
                <option key={inc} value={inc}>
                  {inc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="elig-score"
              className="block text-xs font-semibold text-slate-700"
            >
              Previous Academic Performance Range
            </label>
            <select
              id="elig-score"
              value={form.academicScoreRange}
              onChange={(e) =>
                setForm({ ...form, academicScoreRange: e.target.value })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              {SCORE_RANGES.map((sc) => (
                <option key={sc} value={sc}>
                  {sc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="elig-gender"
              className="block text-xs font-semibold text-slate-700"
            >
              Gender (Optional — for women-specific schemes)
            </label>
            <select
              id="elig-gender"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="Prefer not to say">Prefer not to say</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Transgender">Transgender</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="elig-category"
              className="block text-xs font-semibold text-slate-700"
            >
              Social Category (Optional — for category schemes)
            </label>
            <select
              id="elig-category"
              value={form.socialCategory}
              onChange={(e) =>
                setForm({ ...form, socialCategory: e.target.value })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="Prefer not to say">Prefer not to say</option>
              <option value="General">General</option>
              <option value="OBC">OBC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="Minority">Minority</option>
              <option value="EWS">EWS</option>
              <option value="Brahmin">Brahmin</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="elig-disability"
              className="block text-xs font-semibold text-slate-700"
            >
              Disability Status (Optional)
            </label>
            <select
              id="elig-disability"
              value={form.disabilityStatus}
              onChange={(e) =>
                setForm({ ...form, disabilityStatus: e.target.value })
              }
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <option value="None">None</option>
              <option value="Benchmark Disability (40% or more)">
                Benchmark Disability (40% or more)
              </option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        {/* Optional Scheme-Specific Conditions */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold text-slate-700">
            Optional Scheme-Specific Conditions (Check only if applicable)
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {SPECIAL_CONDITION_OPTIONS.map((cond) => (
              <label
                key={cond}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={form.specialConditions.includes(cond)}
                  onChange={() => toggleCondition(cond)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700"
                />
                <span>{cond}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Explicit Opt-in Consent + Submit */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={optInSave}
              onChange={(e) => setOptInSave(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700"
            />
            <span>
              <span className="font-semibold text-slate-800">
                Optional: Save these non-sensitive preferences to my account
              </span>{' '}
              (Requires sign-in. Leave unchecked for temporary, non-persisted
              evaluation.)
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F2440] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#19365E] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {submitting ? 'Evaluating Criteria...' : 'Check Eligibility Now'}
          </button>
        </div>
      </form>

      {/* Results Section */}
      {results && counts && (
        <section className="space-y-6" aria-live="polite">
          {/* Disclaimer */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  Preliminary Eligibility Assessment Only
                </p>
                <p className="mt-0.5">
                  This platform does not guarantee scholarship eligibility,
                  approval, or funding. Final eligibility, benefit amounts, and
                  academic cycle availability are determined solely by the
                  respective government department or official scholarship
                  authority.
                </p>
              </div>
            </div>
          </div>

          {/* Summary Bar + Filter Tabs */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="font-semibold text-slate-900 tabular-nums">
                {results.length} Schemes Evaluated
              </span>
              <span className="text-slate-300">|</span>
              <span className="font-medium text-emerald-700 tabular-nums">
                {counts.potentially} Potentially Eligible
              </span>
              <span className="font-medium text-amber-700 tabular-nums">
                {counts.possible} Possible Match
              </span>
              <span className="font-medium text-slate-500 tabular-nums">
                {counts.notMatched} Not Matched
              </span>
            </div>

            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  ['all', 'All'],
                  ['Potentially Eligible', 'Potentially Eligible'],
                  ['Possible Match – Verification Required', 'Possible Match'],
                  ['Not Matched', 'Not Matched'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setActiveTab(val)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === val
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Result Cards */}
          <div className="space-y-4">
            {filteredResults.map((res) => {
              const isSaved = savedSchemes.some(
                (s) => s.schemeId === res.scheme.id
              );

              return (
                <article
                  key={res.scheme.id}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 md:flex-row md:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-800">
                          {res.scheme.governmentLevel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{res.scheme.schemeType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.scheme.department}</span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                        <Link
                          to={`/guidance/${res.scheme.slug}`}
                          className="hover:text-teal-700"
                        >
                          {res.scheme.schemeName}
                        </Link>
                      </h3>
                    </div>

                    <div className="shrink-0">
                      {res.classification === 'Potentially Eligible' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Potentially Eligible</span>
                        </span>
                      ) : res.classification ===
                        'Possible Match – Verification Required' ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                          <HelpCircle className="h-4 w-4" />
                          <span>Possible Match – Verification Required</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          <XCircle className="h-4 w-4" />
                          <span>Not Matched</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-700">{res.whyMatched}</p>

                  {/* Criteria Breakdown */}
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-emerald-800">
                        Matched Criteria ({res.matchedCriteria.length})
                      </p>
                      {res.matchedCriteria.length === 0 ? (
                        <p className="mt-1.5 text-xs text-slate-500">None</p>
                      ) : (
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                          {res.matchedCriteria.map((m, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>{m}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-amber-800">
                        Needs Verification ({res.unverifiedCriteria.length})
                      </p>
                      {res.unverifiedCriteria.length === 0 ? (
                        <p className="mt-1.5 text-xs text-slate-500">
                          All dataset criteria evaluated
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                          {res.unverifiedCriteria.map((u, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                              <span>{u}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-rose-800">
                        Unmet Conditions ({res.unmetCriteria.length})
                      </p>
                      {res.unmetCriteria.length === 0 ? (
                        <p className="mt-1.5 text-xs text-slate-500">
                          No unmet conditions detected
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                          {res.unmetCriteria.map((um, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                              <span>{um}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Metadata & Documents */}
                  <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">Benefit / Assistance</span>
                      <p className="mt-0.5 font-medium text-slate-900">
                        {res.scheme.benefitAmount ||
                          res.scheme.benefitDescription}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Application Deadline</span>
                      <p className="mt-0.5 font-mono text-slate-900 tabular-nums">
                        {res.scheme.applicationDeadline ||
                          'Deadline not verified'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Last Verified</span>
                      <p className="mt-0.5 font-mono text-slate-900 tabular-nums">
                        {res.scheme.lastVerifiedDate} ({res.scheme.sourceName})
                      </p>
                    </div>
                  </div>

                  {res.scheme.requiredDocuments.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-4 text-xs">
                      <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          Documents Listed by Official Source (For Reference Only —
                          Never Upload Here):
                        </span>
                      </p>
                      <p className="mt-1 text-slate-600">
                        {res.scheme.requiredDocuments.join(' · ')}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={res.scheme.officialApplicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19365E]"
                      >
                        <span>Open Official Application Portal</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <Link
                        to={`/guidance/${res.scheme.slug}`}
                        className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Application Guidance &amp; Checklist
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        isSaved
                          ? removeSavedScheme(res.scheme.id)
                          : saveScheme(res.scheme.id)
                      }
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                        isSaved
                          ? 'border-teal-200 bg-teal-50 text-teal-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>Save Scheme</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
