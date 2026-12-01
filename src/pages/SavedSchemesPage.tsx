import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink, LogIn, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { TrackingStatus } from '../types/scheme';

const TRACKING_STATUSES: TrackingStatus[] = [
  'Interested',
  'Planning to Apply',
  'Application Started',
  'Applied',
  'Awaiting Result',
  'Awarded',
  'Not Selected',
];

export function SavedSchemesPage() {
  const {
    firebaseUser,
    savedSchemes,
    updateSavedScheme,
    removeSavedScheme,
    clearAllSavedSchemes,
  } = useApp();

  const [sortBy, setSortBy] = useState<'recent' | 'deadline'>('deadline');
  const [statusFilter, setStatusFilter] = useState('All');

  const sortedSaved = useMemo(() => {
    const filtered =
      statusFilter === 'All'
        ? savedSchemes
        : savedSchemes.filter((s) => s.trackingStatus === statusFilter);

    return [...filtered].sort((a, b) => {
      if (sortBy === 'deadline') {
        const da = a.scheme.applicationDeadline || '9999-12-31';
        const db = b.scheme.applicationDeadline || '9999-12-31';
        return da.localeCompare(db);
      }
      return b.savedAt.localeCompare(a.savedAt);
    });
  }, [savedSchemes, sortBy, statusFilter]);

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <LogIn className="mx-auto h-10 w-10 text-[#0F2440]" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Sign In to Access Saved Schemes
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your saved scholarships, personal tracking labels, and application
          checklists are securely tied to your private account.
        </p>
        <Link
          to="/auth"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#0F2440] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Login / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Saved Schemes &amp; Deadline Tracker
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Track your personal application stages and sort by verified
            deadlines. Tracking labels are personal notes only.
          </p>
        </div>

        {savedSchemes.length > 0 && (
          <button
            type="button"
            onClick={clearAllSavedSchemes}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All Saved Schemes</span>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">
            Filter Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
          >
            <option value="All">All Statuses</option>
            {TRACKING_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Sort:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'deadline')}
            className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
          >
            <option value="deadline">Verified Deadline (Earliest First)</option>
            <option value="recent">Recently Saved</option>
          </select>
        </div>
      </div>

      {sortedSaved.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No saved schemes found
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Browse scholarships or run the eligibility checker to bookmark
            schemes.
          </p>
          <Link
            to="/scholarships"
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white"
          >
            Explore Scholarships
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedSaved.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 md:flex-row md:items-center"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  {item.scheme.governmentLevel} · {item.scheme.schemeType} ·{' '}
                  {item.scheme.department}
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  <Link
                    to={`/guidance/${item.scheme.slug}`}
                    className="hover:text-teal-700"
                  >
                    {item.scheme.schemeName}
                  </Link>
                </h2>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Deadline:{' '}
                    {item.scheme.applicationDeadline || 'Deadline not verified'}
                  </span>
                  {item.scheme.benefitAmount && (
                    <span className="font-mono text-slate-700 tabular-nums">
                      {item.scheme.benefitAmount}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <select
                  aria-label={`Update status for ${item.scheme.schemeName}`}
                  value={item.trackingStatus}
                  onChange={(e) =>
                    updateSavedScheme(item.schemeId, {
                      trackingStatus: e.target.value as TrackingStatus,
                    })
                  }
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900"
                >
                  {TRACKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <Link
                  to={`/guidance/${item.scheme.slug}`}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Checklist
                </Link>

                <a
                  href={item.scheme.officialApplicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F2440] px-3.5 text-xs font-semibold text-white hover:bg-[#19365E]"
                >
                  <span>Apply</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  aria-label={`Remove ${item.scheme.schemeName}`}
                  onClick={() => removeSavedScheme(item.schemeId)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-rose-200 px-3 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
