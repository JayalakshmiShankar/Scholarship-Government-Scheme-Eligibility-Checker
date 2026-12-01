import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const {
    firebaseUser,
    dbUser,
    authBusy,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    logout,
  } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    try {
      if (mode === 'reset') {
        await resetPassword(email.trim());
        setInfo('Password reset link sent to your email address.');
      } else if (mode === 'register') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        await registerWithEmail(email.trim(), password, displayName);
        navigate('/dashboard');
      } else {
        if (!password) {
          setError('Please enter your password.');
          return;
        }
        await loginWithEmail(email.trim(), password);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (firebaseUser) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Account Session Active
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Signed in as{' '}
          <span className="font-semibold text-slate-900">
            {dbUser?.email || firebaseUser.email}
          </span>
          .
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/dashboard"
            className="inline-flex min-h-[42px] items-center rounded-lg bg-[#0F2440] px-5 text-xs font-semibold text-white"
          >
            Go to Dashboard
          </Link>
          <Link
            to="/privacy"
            className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-200 px-5 text-xs font-semibold text-slate-700"
          >
            Privacy &amp; Data Controls
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[42px] items-center rounded-lg border border-rose-200 px-5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          {mode === 'login'
            ? 'Sign In to Your Account'
            : mode === 'register'
            ? 'Create a Student Account'
            : 'Reset Your Password'}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          Optional account for saving schemes and personal tracking. Eligibility
          checking always works without logging in.
        </p>

        {/* Primary Google Sign-In */}
        <button
          type="button"
          disabled={authBusy}
          onClick={handleGoogle}
          className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#0F2440] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#19365E] disabled:opacity-60"
        >
          <span>Continue with Google</span>
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-medium text-slate-400">
            or use email
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {info}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Display Name (Optional)
              </label>
              <input
                id="auth-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Asha K"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-slate-700"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={authBusy}
            className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-60"
          >
            {mode === 'login'
              ? 'Sign In with Email'
              : mode === 'register'
              ? 'Register Account'
              : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
          {mode !== 'login' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className="font-semibold text-teal-700 hover:underline"
            >
              Back to Sign In
            </button>
          )}
          {mode === 'login' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className="font-semibold text-teal-700 hover:underline"
              >
                Create new account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('reset');
                  setError(null);
                }}
                className="font-semibold text-slate-600 hover:underline"
              >
                Forgot password?
              </button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <p>
            Authentication credentials are managed securely by Firebase
            Authentication. We never store plain-text passwords, Aadhaar
            numbers, bank accounts, or government portal credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
