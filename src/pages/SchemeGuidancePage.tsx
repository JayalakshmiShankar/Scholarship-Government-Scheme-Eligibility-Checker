import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckSquare,
  ExternalLink,
  FileText,
  Lock,
  Square,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SchemeRecord } from '../types/scheme';

const DEFAULT_CHECKLIST_STEPS = [
  { id: 'check_eligibility', label: 'Check eligibility against official guidelines' },
  { id: 'read_guidelines', label: 'Read official scheme guidelines and income/merit rules' },
  { id: 'prepare_documents', label: 'Prepare required certificates and admission proof' },
  { id: 'visit_portal', label: 'Visit official government application portal (.gov.in)' },
  { id: 'submit_application', label: 'Complete and submit application on official portal' },
  { id: 'save_reference', label: 'Save official acknowledgement privately in your personal records' },
];

export function SchemeGuidancePage() {
  const { slug } = useParams<{ slug?: string }>();
  const { schemes, savedSchemes, saveScheme, removeSavedScheme, updateSavedScheme } =
    useApp();

  const [detailScheme, setDetailScheme] = useState<SchemeRecord | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [localChecklist, setLocalChecklist] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!slug) {
      setDetailScheme(null);
      return;
    }

    const fromCache = schemes.find((s) => s.slug === slug);
    if (fromCache) {
      setDetailScheme(fromCache);
      return;
    }

    setLoadingDetail(true);
    fetch(`/api/schemes/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setDetailScheme(data))
      .catch(() => setDetailScheme(null))
      .finally(() => setLoadingDetail(false));
  }, [slug, schemes]);

  const savedEntry = detailScheme
    ? savedSchemes.find((s) => s.schemeId === detailScheme.id)
    : undefined;

  useEffect(() => {
    if (savedEntry) {
      setLocalChecklist(savedEntry.checklistState || {});
    } else {
      setLocalChecklist({});
    }
  }, [savedEntry]);

  const handleToggleChecklist = async (stepId: string) => {
    const next = { ...localChecklist, [stepId]: !localChecklist[stepId] };
    setLocalChecklist(next);
    if (savedEntry && detailScheme) {
      await updateSavedScheme(detailScheme.id, { checklistState: next });
    }
  };

  if (!slug) {
    return (
      <div className="space-y-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
              <p className="text-xs font-semibold text-teal-700">
                Step-by-Step Application Guidance
              </p>
              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Prepare Documents &amp; Apply Safely on Official Portals
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Select any scholarship or government scheme below to read who it
                is intended for, required documents listed by the official
                source, verification steps, and a personal checklist. We never
                ask you to upload documents or automate government portal
                submissions.
              </p>
            </div>
            <div className="min-h-[200px] bg-slate-100 lg:col-span-5">
              <img
                src="/src/assets/images/guidance_student_desk_1796149583691.jpg"
                alt="Student organizing university and scholarship application folders at a sunlit desk"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Select a Scheme for Full Application Guidance
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {schemes.map((s) => (
              <Link
                key={s.id}
                to={`/guidance/${s.slug}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600/50 hover:bg-slate-50"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {s.governmentLevel} · {s.schemeType}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                    {s.schemeName}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{s.department}</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-teal-700">
                  Open Guidance &amp; Checklist →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (loadingDetail) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-64 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (!detailScheme) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="font-display text-xl font-bold text-slate-900">
          Scheme Guidance Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested scheme record could not be located.
        </p>
        <Link
          to="/guidance"
          className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white"
        >
          Browse All Scheme Guides
        </Link>
      </div>
    );
  }

  const crit = detailScheme.criteria?.[0];
  const isSaved = Boolean(savedEntry);
  const completedCount = DEFAULT_CHECKLIST_STEPS.filter(
    (st) => localChecklist[st.id]
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/guidance"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Application Guidance</span>
        </Link>
      </div>

      {/* Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-start">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {detailScheme.governmentLevel} · {detailScheme.schemeType} ·{' '}
              {detailScheme.categoryName}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {detailScheme.schemeName}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {detailScheme.department}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                isSaved
                  ? removeSavedScheme(detailScheme.id)
                  : saveScheme(detailScheme.id)
              }
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold ${
                isSaved
                  ? 'border-teal-200 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  <span>Save Scheme</span>
                </>
              )}
            </button>

            <a
              href={detailScheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F2440] px-5 py-2 text-xs font-semibold text-white hover:bg-[#19365E]"
            >
              <span>Apply on Official Portal</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Benefit / Assistance</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {detailScheme.benefitAmount || detailScheme.benefitDescription}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Application Status</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {detailScheme.applicationStatus}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Verified Deadline</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {detailScheme.applicationDeadline || 'Deadline not verified'}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Source &amp; Last Verified</p>
            <p className="mt-1 font-mono text-xs font-medium text-slate-700 tabular-nums">
              {detailScheme.sourceName} · {detailScheme.lastVerifiedDate}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Who it is for + Eligibility */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Who This Scheme Is Intended For
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {detailScheme.schemeDescription}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              <strong>Benefit Summary:</strong> {detailScheme.benefitDescription}
            </p>

            {crit && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold text-slate-800">
                  Structured Eligibility Conditions
                </h3>
                <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">State / Domicile</dt>
                    <dd className="font-medium text-slate-900">
                      {crit.stateRequirement}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Education Levels</dt>
                    <dd className="font-medium text-slate-900">
                      {crit.educationLevels.join(', ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Eligible Courses</dt>
                    <dd className="font-medium text-slate-900">
                      {crit.courses.join(', ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Annual Family Income Limit</dt>
                    <dd className="font-mono font-medium text-slate-900 tabular-nums">
                      {crit.maximumIncome
                        ? `Up to ₹${crit.maximumIncome.toLocaleString('en-IN')}`
                        : 'No fixed cap in dataset'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Minimum Academic Score</dt>
                    <dd className="font-mono font-medium text-slate-900 tabular-nums">
                      {crit.minimumMarks ? `${crit.minimumMarks}%` : 'Not specified'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Category / Gender / Disability</dt>
                    <dd className="font-medium text-slate-900">
                      {crit.categoryRequirement.join(', ')} · {crit.genderRequirement}{' '}
                      · {crit.disabilityRequirement}
                    </dd>
                  </div>
                </dl>
                {crit.otherConditions && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                    <strong>Additional Conditions:</strong>{' '}
                    {crit.otherConditions}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* How & Where to Apply */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              How &amp; Where to Apply
            </h2>
            <ol className="mt-4 space-y-3">
              {detailScheme.applicationProcess.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-700"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-semibold text-[#0F2440]">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs">
              <a
                href={detailScheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:underline"
              >
                <span>Official Application Portal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <span className="text-slate-300">|</span>
              <a
                href={detailScheme.officialInformationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:underline"
              >
                <span>Official Department Guidelines</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>

          {/* Documents Listed by Official Source */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Commonly Required Documents (Official Source)
              </h2>
              <FileText className="h-4 w-4 text-slate-400" />
            </div>

            <div className="mt-3 rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-950">
              <p className="flex items-center gap-1.5 font-semibold">
                <Lock className="h-3.5 w-3.5" />
                <span>Do not upload documents to this platform</span>
              </p>
              <p className="mt-0.5 text-teal-900">
                Prepare these documents solely to submit on the official{' '}
                <span className="font-mono">.gov.in</span> portal listed above.
              </p>
            </div>

            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              {detailScheme.requiredDocuments.map((doc, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Interactive Application Checklist & Verification Tips */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Personal Application Checklist
              </h2>
              <span className="font-mono text-xs font-semibold text-teal-700 tabular-nums">
                {completedCount}/{DEFAULT_CHECKLIST_STEPS.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {isSaved
                ? 'Your checklist progress is saved to your personal dashboard.'
                : 'Save this scheme to persist your checklist across sessions.'}
            </p>

            <div className="mt-4 space-y-2">
              {DEFAULT_CHECKLIST_STEPS.map((step) => {
                const checked = Boolean(localChecklist[step.id]);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleToggleChecklist(step.id)}
                    className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-xs transition-colors ${
                      checked
                        ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className={checked ? 'line-through opacity-80' : ''}>
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">What to Verify Before Applying</p>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>
                    Confirm whether applications are currently open for the
                    2026–27 academic cycle on the official portal.
                  </li>
                  <li>
                    Check if your institution is registered on NSP or Karnataka
                    SSP for institutional nodal verification.
                  </li>
                  <li>
                    Verify whether receiving one scholarship restricts
                    simultaneous awards under another government scheme.
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
