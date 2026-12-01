import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SchemeRecord } from '../types/scheme';

interface SchemeCardProps {
  scheme: SchemeRecord;
  eligibilitySummary?: string;
}

export function SchemeCard({ scheme, eligibilitySummary }: SchemeCardProps) {
  const { savedSchemes, saveScheme, removeSavedScheme } = useApp();
  const isSaved = savedSchemes.some((s) => s.schemeId === scheme.id);

  const handleToggleSave = async () => {
    if (isSaved) {
      await removeSavedScheme(scheme.id);
    } else {
      await saveScheme(scheme.id);
    }
  };

  const renderStatus = () => {
    if (scheme.applicationStatus === 'Open') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Open</span>
        </span>
      );
    }
    if (scheme.applicationStatus === 'Closed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          <span>Closed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <HelpCircle className="h-3.5 w-3.5 shrink-0" />
        <span>Application status not verified</span>
      </span>
    );
  };

  const crit = scheme.criteria?.[0];
  const defaultSummary = crit
    ? [
        crit.stateRequirement,
        crit.educationLevels.includes('Any')
          ? 'All education levels'
          : crit.educationLevels.slice(0, 2).join(', '),
        crit.maximumIncome
          ? `Income ≤ ₹${crit.maximumIncome.toLocaleString('en-IN')}`
          : 'No fixed income cap',
      ].join(' · ')
    : 'Refer to official guidelines';

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-slate-300">
      <div>
        {/* Clean unboxed metadata row */}
        <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
          <span className="text-slate-800">{scheme.governmentLevel}</span>
          <span aria-hidden="true">·</span>
          <span>{scheme.schemeType}</span>
          <span aria-hidden="true">·</span>
          <span>{scheme.categoryName}</span>
        </div>

        <h3 className="text-lg font-semibold leading-snug text-slate-900">
          <Link
            to={`/guidance/${scheme.slug}`}
            className="hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {scheme.schemeName}
          </Link>
        </h3>

        <p className="mt-1 text-xs text-slate-500">{scheme.department}</p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {scheme.benefitDescription}
        </p>

        {/* Structured summary rows with hairline divider */}
        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <div className="flex items-start justify-between gap-4">
            <span className="shrink-0 text-slate-500">Eligibility</span>
            <span className="text-right font-medium text-slate-800">
              {eligibilitySummary || defaultSummary}
            </span>
          </div>

          {scheme.benefitAmount && (
            <div className="flex items-start justify-between gap-4">
              <span className="shrink-0 text-slate-500">Benefit</span>
              <span className="text-right font-mono text-slate-900 tabular-nums">
                {scheme.benefitAmount}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <span className="shrink-0 text-slate-500">Status</span>
            {renderStatus()}
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              <span>Deadline</span>
            </span>
            <span className="font-mono text-slate-700 tabular-nums">
              {scheme.applicationDeadline || 'Deadline not verified'}
            </span>
          </div>
        </div>
      </div>

      {/* Card actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2">
          <Link
            to={`/guidance/${scheme.slug}`}
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#19365E] whitespace-nowrap shrink-0"
          >
            View Details
          </Link>
          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <span>Official Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={isSaved ? `Remove ${scheme.schemeName} from saved` : `Save ${scheme.schemeName}`}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            isSaved
              ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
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
              <span>Save</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
        <span>Source: {scheme.sourceName}</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock className="h-3 w-3" />
          Verified {scheme.lastVerifiedDate}
        </span>
      </div>
    </article>
  );
}
