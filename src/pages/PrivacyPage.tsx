import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function PrivacyPage() {
  const {
    firebaseUser,
    dbUser,
    profilePreference,
    savedSchemes,
    deleteProfilePreference,
    clearAllSavedSchemes,
    logout,
    deleteAccount,
  } = useApp();

  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Privacy Policy &amp; Data Protection Controls
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Privacy is a core architectural requirement of this platform. We collect
          only the minimum information required for optional personal tracking
          and never request sensitive government IDs or financial credentials.
        </p>
      </div>

      {/* What we NEVER collect */}
      <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-6">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-teal-800" />
          <div>
            <h2 className="font-display text-lg font-bold text-teal-950">
              Information We Never Collect or Store
            </h2>
            <ul className="mt-3 grid gap-2 text-xs font-medium text-teal-900 sm:grid-cols-2">
              <li>• Aadhaar numbers or biometric identifiers</li>
              <li>• Bank account numbers, IFSC codes, or UPI IDs</li>
              <li>• One-Time Passwords (OTPs)</li>
              <li>• NSP, SSP, or government portal passwords</li>
              <li>• Caste, income, or academic document uploads</li>
              <li>• Exact household income when a broad range suffices</li>
            </ul>
          </div>
        </div>
      </section>

      {/* What IS stored vs Temporary */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Anonymous Eligibility Checking
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            You do not need to register or sign in to browse schemes or run the
            eligibility checker. Form selections are processed temporarily in
            memory to compute matches and are not saved permanently unless you
            sign in and explicitly check the opt-in consent box.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            Signed-In Account Records
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            When you create an account, authentication is handled by Firebase
            Authentication (no plain-text passwords are ever stored). Our
            PostgreSQL database stores only your user ID, email, optional
            display name, saved scheme IDs, personal tracking labels, and
            opt-in study range preferences.
          </p>
        </div>
      </section>

      {/* User Privacy Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#0F2440]" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Your Privacy &amp; Data Deletion Controls
          </h2>
        </div>

        {!firebaseUser ? (
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-5 text-sm text-slate-600">
            <p>
              You are currently browsing anonymously. No personal account data
              is stored for this session.
            </p>
            <Link
              to="/auth"
              className="mt-3 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F2440] px-4 py-2 text-xs font-semibold text-white"
            >
              Sign In to Manage Account Data
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-200 p-4 text-xs text-slate-700">
              <p>
                <strong>Active Account:</strong> {dbUser?.email}
              </p>
              <p className="mt-1">
                <strong>Saved Schemes:</strong> {savedSchemes.length} ·{' '}
                <strong>Saved Eligibility Profile:</strong>{' '}
                {profilePreference ? 'Stored (with your opt-in)' : 'None stored'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!profilePreference}
                onClick={deleteProfilePreference}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Saved Profile</span>
              </button>

              <button
                type="button"
                disabled={savedSchemes.length === 0}
                onClick={clearAllSavedSchemes}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete All Saved Schemes</span>
              </button>

              <button
                type="button"
                onClick={logout}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Logout
              </button>
            </div>

            <div className="border-t border-slate-200 pt-4">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete My Account Permanently</span>
                </button>
              ) : (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
                  <p className="text-xs font-semibold text-rose-900">
                    Confirm permanent deletion of your account, saved schemes,
                    checklists, and preferences? This cannot be undone.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={deleteAccount}
                      className="min-h-[38px] rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800"
                    >
                      Yes, Permanently Delete Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
