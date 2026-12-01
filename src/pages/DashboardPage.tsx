import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Calendar,
  ExternalLink,
  LogIn,
  Trash2,
} from 'lucide-react';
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

export function DashboardPage() {
  const {
    firebaseUser,
    dbUser,
    savedSchemes,
    profilePreference,
    recentActivity,
    authLoading,
    updateSavedScheme,
    removeSavedScheme,
    deleteProfilePreference,
    updateUserSettings,
  } = useApp();

  const [daysBefore, setDaysBefore] = useState(
    dbUser?.reminderDaysBefore ?? 14
  );

  if (authLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-xl bg-white" />
        <div className="h-64 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <LogIn className="mx-auto h-10 w-10 text-[#0F2440]" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Sign In to View Your Personal Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Anonymous eligibility checking never requires an account. Sign in
          only when you want to save schemes, track application statuses, and
          view deadline reminders.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/auth"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#0F2440] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#19365E]"
          >
            Login / Register
          </Link>
          <Link
            to="/eligibility"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Check Eligibility Anonymously
          </Link>
        </div>
      </div>
    );
  }

  const today = new Date();
  const savedWithVerifiedDeadlines = savedSchemes
    .filter((s) => Boolean(s.scheme.applicationDeadline))
    .map((s) => {
      const deadlineDate = new Date(s.scheme.applicationDeadline! + 'T00:00:00');
      const diffDays = Math.ceil(
        (deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      return { ...s, diffDays };
    })
    .sort((a, b) => a.diffDays - b.diffDays);

  const approachingReminders = savedWithVerifiedDeadlines.filter(
    (s) =>
      dbUser?.reminderEnabled &&
      s.diffDays >= 0 &&
      s.diffDays <= (dbUser?.reminderDaysBefore ?? 14)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Personal Account Dashboard · {dbUser?.email}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {dbUser?.displayName || firebaseUser.displayName || 'Student'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/eligibility"
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19365E]"
          >
            Run Eligibility Check
          </Link>
          <Link
            to="/privacy"
            className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Privacy Controls
          </Link>
        </div>
      </div>

      {/* Personal Tracking Notice */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <strong>Note on Status Labels:</strong> Tracking statuses (such as{' '}
        <em>Applied</em> or <em>Awaiting Result</em>) are personal notes stored
        in your account. This platform does not connect to government portals to
        verify your actual application status.
      </div>

      {/* Approaching Deadlines Notification Cards (Only for Verified Deadlines) */}
      {approachingReminders.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-amber-900">
            <Bell className="h-5 w-5 text-amber-700" />
            <span>Approaching Verified Deadlines</span>
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {approachingReminders.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-amber-200 bg-amber-50 p-4"
              >
                <p className="text-sm font-bold text-amber-950">
                  {item.scheme.schemeName}
                </p>
                <p className="mt-1 font-mono text-xs text-amber-800 tabular-nums">
                  Verified deadline: {item.scheme.applicationDeadline} (
                  {item.diffDays} days remaining)
                </p>
                <a
                  href={item.scheme.officialApplicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0F2440] hover:underline"
                >
                  <span>Open Official Portal</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Saved Schemes & Tracking Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-[#0F2440]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Saved Scholarships &amp; Schemes ({savedSchemes.length})
            </h2>
          </div>
          <Link
            to="/saved"
            className="text-xs font-semibold text-teal-700 hover:underline"
          >
            Open Full Saved View →
          </Link>
        </div>

        {savedSchemes.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-slate-900">
              You have not saved any schemes yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Explore scholarships or run the eligibility checker to bookmark
              schemes for tracking.
            </p>
            <Link
              to="/scholarships"
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white"
            >
              Explore Scholarships
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {savedSchemes.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 py-4 md:flex-row md:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    {item.scheme.governmentLevel} · {item.scheme.schemeType}
                  </p>
                  <Link
                    to={`/guidance/${item.scheme.slug}`}
                    className="mt-0.5 block font-display text-base font-bold text-slate-900 hover:text-teal-700"
                  >
                    {item.scheme.schemeName}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-slate-600 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      Deadline:{' '}
                      {item.scheme.applicationDeadline ||
                        'Deadline not verified'}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <select
                    aria-label={`Tracking status for ${item.scheme.schemeName}`}
                    value={item.trackingStatus}
                    onChange={(e) =>
                      updateSavedScheme(item.schemeId, {
                        trackingStatus: e.target.value as TrackingStatus,
                      })
                    }
                    className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800"
                  >
                    {TRACKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <a
                    href={item.scheme.officialApplicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>Portal</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  <button
                    type="button"
                    aria-label={`Remove ${item.scheme.schemeName}`}
                    onClick={() => removeSavedScheme(item.schemeId)}
                    className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-rose-200 px-2.5 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Deadline Reminders + Saved Profile Preferences + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Deadline Reminder Settings */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Deadline Reminder Preferences
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Reminders appear only for saved schemes that have a verified
            official deadline date.
          </p>

          <div className="mt-4 space-y-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-800">
              <input
                type="checkbox"
                checked={Boolean(dbUser?.reminderEnabled)}
                onChange={(e) =>
                  updateUserSettings({ reminderEnabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
              <span>Enable dashboard deadline reminder cards</span>
            </label>

            <div>
              <label
                htmlFor="reminder-days"
                className="block text-xs font-semibold text-slate-700"
              >
                Remind me how many days before deadline
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="reminder-days"
                  type="number"
                  min={1}
                  max={60}
                  value={daysBefore}
                  onChange={(e) => setDaysBefore(Number(e.target.value))}
                  className="min-h-[38px] w-24 rounded-lg border border-slate-300 px-3 font-mono text-xs tabular-nums"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateUserSettings({ reminderDaysBefore: daysBefore })
                  }
                  className="min-h-[38px] rounded-lg bg-[#0F2440] px-3.5 text-xs font-medium text-white"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Opt-In Saved Profile Preferences */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Saved Eligibility Preferences
          </h2>
          {profilePreference ? (
            <div className="mt-3 space-y-2 text-xs text-slate-700">
              <p>
                <strong>State:</strong> {profilePreference.state || '—'}
              </p>
              <p>
                <strong>Education:</strong>{' '}
                {profilePreference.educationLevel || '—'}
              </p>
              <p>
                <strong>Course:</strong> {profilePreference.course || '—'}
              </p>
              <p>
                <strong>Income Range:</strong>{' '}
                {profilePreference.incomeRange || '—'}
              </p>
              <p>
                <strong>Score Range:</strong>{' '}
                {profilePreference.academicScoreRange || '—'}
              </p>
              <button
                type="button"
                onClick={deleteProfilePreference}
                className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Saved Profile</span>
              </button>
            </div>
          ) : (
            <div className="mt-3 text-xs text-slate-500">
              <p>No eligibility profile preferences are stored.</p>
              <p className="mt-1">
                To save non-sensitive study ranges for faster re-checking, opt
                in on the Eligibility Checker form.
              </p>
            </div>
          )}
        </section>

        {/* Recent Activity */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No recent account activity recorded.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
              {recentActivity.slice(0, 6).map((act) => (
                <li
                  key={act.id}
                  className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0"
                >
                  <span>{act.action}</span>
                  <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
