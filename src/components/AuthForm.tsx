'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  User,
} from 'lucide-react';

type AuthMode = 'signin' | 'signup';

interface DemoAccount {
  name: string;
  age: number;
  email: string;
  passwordHash: string;
}

interface FieldErrors {
  name?: string;
  age?: string;
  email?: string;
  password?: string;
}

const DEMO_USERS_KEY = 'hopenet_demo_users';
const DEMO_SESSION_KEY = 'hopenet_demo_session';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_DEMO_USER = {
  name: 'Demo User',
  age: 25,
  email: 'demo@hopenet.app',
  password: 'password123',
};

const OAUTH_ERROR_MESSAGES: Record<string, { type: 'error' | 'info'; message: string }> = {
  oauth_not_configured: {
    type: 'info',
    message:
      'Google OAuth is wired up, but credentials are missing. Copy .env.example to .env.local and set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and AUTH_SECRET, then restart the dev server.',
  },
  access_denied: {
    type: 'info',
    message: 'Google sign-in was cancelled. You can try again anytime.',
  },
  invalid_state: {
    type: 'error',
    message: 'OAuth security check failed (invalid state). Please try signing in again.',
  },
  token_exchange_failed: {
    type: 'error',
    message: 'Could not complete Google token exchange. Please verify your OAuth credentials and redirect URI.',
  },
  userinfo_failed: {
    type: 'error',
    message: 'Signed in with Google, but failed to load your profile information.',
  },
  email_unverified: {
    type: 'error',
    message: 'Your Google account email must be verified to continue.',
  },
  server_error: {
    type: 'error',
    message: 'An unexpected error occurred during Google sign-in. Please try again.',
  },
};

async function hashDemoPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`hopenet-demo:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function readDemoAccounts(): DemoAccount[] {
  try {
    const raw = window.localStorage.getItem(DEMO_USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DemoAccount[]) : [];
  } catch {
    return [];
  }
}

function saveDemoAccounts(accounts: DemoAccount[]): void {
  window.localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(accounts));
}

function GoogleIcon() {
  return (
    <svg
      className="w-5 h-5 flex-shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function AuthForm() {
  const searchParams = useSearchParams();
  const oauthErrorKey = searchParams.get('error');
  const oauthErrorBanner = oauthErrorKey ? OAUTH_ERROR_MESSAGES[oauthErrorKey] ?? null : null;

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirectingGoogle, setIsRedirectingGoogle] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [signedInUser, setSignedInUser] = useState<{ name: string; email: string } | null>(null);

  const visibleStatus = status ?? oauthErrorBanner;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setStatus(null);
    setShowPassword(false);
  };

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        errors.name = 'Please enter your full name (at least 2 characters).';
      }

      const parsedAge = Number(age);
      if (!age.trim() || !Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 120) {
        errors.age = 'Please enter a valid age between 13 and 120.';
      }
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (mode === 'signup' && password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const passwordHash = await hashDemoPassword(password);
      const accounts = readDemoAccounts();
      const defaultDemoHash = await hashDemoPassword(DEFAULT_DEMO_USER.password);
      const allAccounts: DemoAccount[] = accounts.some(
        (account) => account.email === DEFAULT_DEMO_USER.email
      )
        ? accounts
        : [
            {
              name: DEFAULT_DEMO_USER.name,
              age: DEFAULT_DEMO_USER.age,
              email: DEFAULT_DEMO_USER.email,
              passwordHash: defaultDemoHash,
            },
            ...accounts,
          ];

      if (mode === 'signup') {
        const existing = allAccounts.find((account) => account.email === normalizedEmail);
        if (existing) {
          setFieldErrors({ email: 'An account with this email already exists.' });
          setStatus({
            type: 'error',
            message: 'This email is already registered. Try signing in instead.',
          });
          return;
        }

        const newAccount: DemoAccount = {
          name: name.trim(),
          age: Number(age),
          email: normalizedEmail,
          passwordHash,
        };
        saveDemoAccounts([...accounts, newAccount]);
        window.localStorage.setItem(
          DEMO_SESSION_KEY,
          JSON.stringify({ name: newAccount.name, email: newAccount.email })
        );
        setSignedInUser({ name: newAccount.name, email: newAccount.email });
        setStatus({
          type: 'success',
          message: `Account created! Welcome to HopeNet, ${newAccount.name}.`,
        });
        return;
      }

      const matched = allAccounts.find(
        (account) =>
          account.email === normalizedEmail && account.passwordHash === passwordHash
      );

      if (!matched) {
        setStatus({
          type: 'error',
          message: 'Invalid email ID or password. Please try again or create a new account.',
        });
        return;
      }

      if (rememberMe) {
        window.localStorage.setItem(
          DEMO_SESSION_KEY,
          JSON.stringify({ name: matched.name, email: matched.email })
        );
      } else {
        window.localStorage.removeItem(DEMO_SESSION_KEY);
      }

      setSignedInUser({ name: matched.name, email: matched.email });
      setStatus({
        type: 'success',
        message: `Signed in successfully. Welcome back, ${matched.name}!`,
      });
    } catch {
      setStatus({
        type: 'error',
        message: 'Something went wrong while processing your request. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = () => {
    setFieldErrors({});
    setStatus(null);
    setIsRedirectingGoogle(true);
    window.location.assign(`/api/auth/google?mode=${mode}`);
  };

  const handleForgotPassword = () => {
    setStatus({
      type: 'info',
      message:
        'Password reset emails are not connected in this frontend prototype yet.',
    });
  };

  const handleSignOut = () => {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
    setSignedInUser(null);
    setPassword('');
    setStatus(null);
  };

  if (signedInUser) {
    return (
      <div className="w-full max-w-md mx-auto text-center py-6">
        <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          Welcome, {signedInUser.name}
        </h2>
        <p className="text-sm text-gray-500 mt-2">{signedInUser.email}</p>
        {status && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3 mt-5">
            {status.message}
          </p>
        )}
        <div className="flex flex-col gap-3 mt-6">
          <Link
            href="/"
            className="w-full py-3 rounded-xl bg-brand-blue text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm"
          >
            Go to HopeNet Feed
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-3 rounded-xl border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            Use a different account
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-6">
          Demo mode: account data is stored locally in your browser.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Heading */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          {mode === 'signin' ? 'Sign in to HopeNet' : 'Create your account'}
        </h2>
        <p className="text-sm text-gray-500 mt-1.5">
          {mode === 'signin'
            ? 'Enter your email ID and password to continue.'
            : 'Fill in a few quick details to join HopeNet.'}
        </p>
      </div>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 p-1 rounded-xl bg-gray-100 mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          onClick={() => switchMode('signin')}
          className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
            mode === 'signin'
              ? 'bg-white text-brand-blue shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          onClick={() => switchMode('signup')}
          className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
            mode === 'signup'
              ? 'bg-white text-brand-blue shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Status Alert */}
      {visibleStatus && (
        <div
          role="alert"
          className={`mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
            visibleStatus.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : visibleStatus.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-blue-50 border-blue-200 text-blue-700'
          }`}
        >
          {visibleStatus.type === 'error' ? (
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          ) : visibleStatus.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
          ) : (
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
          )}
          <span>{visibleStatus.message}</span>
        </div>
      )}

      {/* Google Button */}
      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={isRedirectingGoogle}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm"
      >
        <GoogleIcon />
        {isRedirectingGoogle
          ? 'Redirecting to Google...'
          : mode === 'signup'
          ? 'Sign up with Google'
          : 'Continue with Google'}
      </button>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-3 text-gray-400 uppercase tracking-wider">
            or with email
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {mode === 'signup' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="auth-name"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white transition-all ${
                    fieldErrors.name
                      ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                      : 'border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue'
                  }`}
                />
              </div>
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
              )}
            </div>

            {/* Age */}
            <div>
              <label
                htmlFor="auth-age"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Age
              </label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="auth-age"
                  name="age"
                  type="number"
                  min={13}
                  max={120}
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="24"
                  aria-invalid={Boolean(fieldErrors.age)}
                  className={`w-full h-11 pl-10 pr-3 rounded-xl border bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white transition-all ${
                    fieldErrors.age
                      ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                      : 'border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue'
                  }`}
                />
              </div>
              {fieldErrors.age && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.age}</p>
              )}
            </div>
          </div>
        )}

        {/* Email ID */}
        <div>
          <label
            htmlFor="auth-email"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Email ID
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`w-full h-11 pl-10 pr-4 rounded-xl border bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white transition-all ${
                fieldErrors.email
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                  : 'border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            {mode === 'signin' && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-medium text-brand-blue hover:underline"
              >
                Forgot password?
              </button>
            )}
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === 'signin' ? 'Enter your password' : 'Minimum 6 characters'
              }
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full h-11 pl-10 pr-11 rounded-xl border bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white transition-all ${
                fieldErrors.password
                  ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                  : 'border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        {/* Remember me (Sign in only) */}
        {mode === 'signin' && (
          <label className="inline-flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue"
            />
            Remember me
          </label>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-brand-blue/20 mt-2"
        >
          {isSubmitting
            ? mode === 'signin'
              ? 'Signing in...'
              : 'Creating account...'
            : mode === 'signin'
            ? 'Sign In'
            : 'Create Account'}
        </button>
      </form>

      {/* Switch Mode Prompt */}
      <p className="text-sm text-center text-gray-600 mt-6">
        {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
        <button
          type="button"
          onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
          className="font-semibold text-brand-blue hover:underline"
        >
          {mode === 'signin' ? 'Create account' : 'Sign in'}
        </button>
      </p>

      <p className="text-[11px] text-center text-gray-400 mt-4">
        Demo mode: email/password accounts are stored locally in your browser until a backend auth service is connected.
      </p>

      {mode === 'signin' && (
        <div className="mt-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-gray-600">
          <div className="min-w-0">
            <p className="font-semibold text-gray-700">Temp test account</p>
            <p className="truncate">
              {DEFAULT_DEMO_USER.email} / {DEFAULT_DEMO_USER.password}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail(DEFAULT_DEMO_USER.email);
              setPassword(DEFAULT_DEMO_USER.password);
              setFieldErrors({});
              setStatus(null);
            }}
            className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-white border border-gray-200 font-medium text-brand-blue hover:bg-brand-blue hover:text-white hover:border-brand-blue transition-colors"
          >
            Fill
          </button>
        </div>
      )}
    </div>
  );
}
