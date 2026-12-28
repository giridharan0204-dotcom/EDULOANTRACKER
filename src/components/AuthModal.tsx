import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { auth, getFriendlyErrorMessage, googleProvider } from '../firebase/config';
import { EduFinLogo } from './EduFinLogo';

interface AuthModalProps {
  open: boolean;
  targetPortal: 'student' | 'officer';
  onClose: () => void;
  onSuccess: (preferredName?: string) => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  targetPortal,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  if (!open) return null;

  const isOfficerTarget = targetPortal === 'officer';

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfoMessage(null);
    setFieldErrors({});
    setGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      await onSuccess();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const nextFieldErrors: { name?: string; email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'register' && name.trim().length < 2) {
      nextFieldErrors.name = 'Enter your full name (at least 2 characters).';
    }
    if (!trimmedEmail || !emailPattern.test(trimmedEmail)) {
      nextFieldErrors.email = 'Enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextFieldErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: name.trim() });
        await sendEmailVerification(cred.user);
        setInfoMessage(
          'Account created. A verification email has been sent—please verify your email before submitting loan applications, or sign in with Google for instant verified access.'
        );
        setMode('login');
        setPassword('');
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        if (!cred.user.emailVerified) {
          setInfoMessage(
            'Your email address is not yet verified. Check your inbox for the verification link, or sign in with Google for instant access.'
          );
          return;
        }
        await onSuccess();
      }
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-3xl m3-modal-panel overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[92vh] overflow-y-auto">
        {/* Left Brand Context Panel */}
        <div className="hidden md:flex md:col-span-5 bg-[var(--surface-secondary)] border-r border-[var(--border-default)] p-8 flex-col justify-between">
          <div>
            <EduFinLogo variant="auto" />
            <h3 className="mt-8 font-display text-2xl font-bold leading-snug tracking-tight text-[var(--text-primary)]">
              {isOfficerTarget
                ? 'Underwrite education loans with clarity.'
                : 'Finance your degree with full transparency.'}
            </h3>
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              {isOfficerTarget
                ? 'Review live student applications, post clear remarks, and record decisions directly in Firestore.'
                : 'Submit one validated application, estimate repayments upfront, and track every officer update live.'}
            </p>
          </div>

          <ul className="space-y-3.5 text-xs text-[var(--text-secondary)] pt-8 border-t border-[var(--border-default)]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              />
              <span>Real-time application status updates via Firestore listeners.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              />
              <span>Strict role-based isolation protecting student records.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              />
              <span>Server-timestamped immutable decision audit history.</span>
            </li>
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 flex flex-col bg-[var(--surface-elevated)]">
          <div className="flex items-center justify-between px-6 sm:px-8 pt-6 pb-4">
            <div className="md:hidden">
              <EduFinLogo variant="auto" />
            </div>
            <div className="hidden md:block">
              <p
                className="text-xs font-semibold"
                style={{ color: 'var(--accent-soft-text)' }}
              >
                {isOfficerTarget ? 'Authorized Access' : 'Student Access'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting || googleLoading}
              className="p-2 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors disabled:opacity-50"
              aria-label="Close sign-in modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-6 sm:px-8 pb-8 flex-1 flex flex-col justify-center">
            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-bold text-[var(--text-primary)] tracking-tight"
            >
              {isOfficerTarget
                ? 'Bank Officer Portal'
                : mode === 'login'
                  ? 'Sign in to EduFin'
                  : 'Create Student Account'}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
              {isOfficerTarget
                ? 'Continue with an authorized bank officer Google account to review loan applications.'
                : 'Access your education loan applications, officer remarks, and repayment calculators.'}
            </p>

            {error && (
              <div
                className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--semantic-error-soft)',
                  borderColor: 'var(--semantic-error-border)',
                  color: 'var(--semantic-error-text)',
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div
                className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm"
                style={{
                  backgroundColor: 'var(--semantic-info-soft)',
                  borderColor: 'var(--semantic-info-border)',
                  color: 'var(--semantic-info-text)',
                }}
              >
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{infoMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || submitting}
              className="m3-btn-primary mt-5 w-full inline-flex items-center justify-center gap-3 px-4 py-3 min-h-[48px] text-sm font-semibold disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    fillOpacity="0.82"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    fillOpacity="0.7"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>{googleLoading ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            {!isOfficerTarget && (
              <>
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[var(--border-default)]" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-[var(--surface-elevated)] px-3 text-[var(--text-muted)]">
                      or continue with email
                    </span>
                  </div>
                </div>

                <div className="flex gap-1 p-1 bg-[var(--surface-secondary)] border border-[var(--border-default)] rounded-xl mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setFieldErrors({});
                    }}
                    className={`flex-1 py-2 min-h-[40px] sm:min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'login'
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                      setFieldErrors({});
                    }}
                    className={`flex-1 py-2 min-h-[40px] sm:min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'register'
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-default)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    Register
                  </button>
                </div>

                <form onSubmit={handleEmailAuth} className="space-y-3.5" noValidate>
                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setFieldErrors((f) => ({ ...f, name: undefined }));
                        }}
                        placeholder="e.g., Priya Subramanian"
                        className={`m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm ${
                          fieldErrors.name ? 'border-[#EF4444]' : ''
                        }`}
                        required
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs text-[var(--semantic-error-text)]">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setFieldErrors((f) => ({ ...f, email: undefined }));
                      }}
                      placeholder="student@university.edu"
                      className={`m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm ${
                        fieldErrors.email ? 'border-[#EF4444]' : ''
                      }`}
                      required
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-[var(--semantic-error-text)]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setFieldErrors((f) => ({ ...f, password: undefined }));
                        }}
                        placeholder="At least 6 characters"
                        className={`m3-input w-full pl-3.5 pr-11 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm ${
                          fieldErrors.password ? 'border-[#EF4444]' : ''
                        }`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs text-[var(--semantic-error-text)]">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || googleLoading}
                    className="m3-btn-secondary w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] text-sm font-semibold disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    <span>{mode === 'login' ? 'Login' : 'Register'}</span>
                  </button>
                </form>

                <p className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed">
                  Google Sign-In provides instant verified access. Email/Password login requires enabling the provider in Firebase Console.
                </p>
              </>
            )}

            {isOfficerTarget && (
              <p className="mt-4 text-xs text-[var(--text-muted)] leading-relaxed">
                Bank Officer access is enforced by Firestore security rules. Only authorized accounts can view and update student applications.
              </p>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors self-start min-h-[40px] sm:min-h-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to home</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
