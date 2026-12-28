/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AlertTriangle, Loader2, ShieldAlert } from 'lucide-react';
import {
  auth,
  getFriendlyErrorMessage,
  isFirebaseConfigured,
} from './firebase/config';
import {
  checkIsOfficer,
  ensureUserProfile,
} from './services/firestoreService';
import type { AppView, ToastMessage, UserProfile } from './types';
import { LandingPage } from './pages/LandingPage';
import { StudentPortal } from './pages/StudentPortal';
import { OfficerPortal } from './pages/OfficerPortal';
import { AuthModal } from './components/AuthModal';
import { ToastContainer } from './components/Toast';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EduFinLogo } from './components/EduFinLogo';
import { Button } from './components/ui';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isOfficer, setIsOfficer] = useState(false);
  const [view, setView] = useState<AppView>('landing');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTargetPortal, setAuthTargetPortal] = useState<'student' | 'officer'>('student');
  const [profileLoading, setProfileLoading] = useState(false);

  const [officerDeniedOpen, setOfficerDeniedOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const hydrateUserSession = useCallback(
    async (firebaseUser: User | null, preferredName?: string) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setIsOfficer(false);
        return { isOfficerUser: false, loadedProfile: null as UserProfile | null };
      }

      setUser(firebaseUser);
      if (!firebaseUser.emailVerified) {
        setProfile(null);
        setIsOfficer(false);
        return { isOfficerUser: false, loadedProfile: null as UserProfile | null };
      }

      setProfileLoading(true);
      try {
        const userProfile = await ensureUserProfile(firebaseUser, preferredName);
        const officerStatus =
          userProfile.role === 'officer' ? true : await checkIsOfficer(firebaseUser);
        setIsOfficer(officerStatus);
        setProfile(userProfile);
        return { isOfficerUser: officerStatus, loadedProfile: userProfile };
      } catch (err) {
        notify('error', 'Account setup issue', getFriendlyErrorMessage(err));
        return { isOfficerUser: false, loadedProfile: null as UserProfile | null };
      } finally {
        setProfileLoading(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      await hydrateUserSession(firebaseUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, [hydrateUserSession]);

  const handleOpenPortal = (portal: 'student' | 'officer') => {
    if (!isFirebaseConfigured) {
      notify(
        'error',
        'Firebase not configured',
        'Connect Firebase in AI Studio before signing in.'
      );
      return;
    }

    if (user && profile) {
      if (portal === 'officer' && !isOfficer) {
        setOfficerDeniedOpen(true);
        return;
      }
      setView(portal);
      return;
    }

    setAuthTargetPortal(portal);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = async (preferredName?: string) => {
    const activeUser = auth.currentUser;
    if (!activeUser) return;

    const { isOfficerUser, loadedProfile } = await hydrateUserSession(
      activeUser,
      preferredName
    );
    setAuthModalOpen(false);

    if (!loadedProfile) return;

    if (authTargetPortal === 'officer') {
      if (isOfficerUser) {
        setView('officer');
        notify('success', 'Signed in to Bank Officer Portal');
      } else {
        setView('student');
        setOfficerDeniedOpen(true);
      }
    } else {
      setView('student');
      notify('success', 'Signed in to Student Portal');
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
      setIsOfficer(false);
      setView('landing');
      setLogoutConfirmOpen(false);
      notify('info', 'Signed out', 'You have been logged out securely.');
    } catch (err) {
      notify('error', 'Logout failed', getFriendlyErrorMessage(err));
    } finally {
      setLoggingOut(false);
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen bg-[var(--bg-secondary)] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg m3-card p-6 sm:p-8">
          <EduFinLogo variant="auto" />
          <div className="mt-6 flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 shrink-0 mt-0.5"
              style={{ color: 'var(--semantic-warning-text)' }}
            />
            <div>
              <h1 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Firebase Setup Required
              </h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                EduFin requires a live Firebase Firestore database and Firebase Authentication configuration in <span className="font-mono text-xs">firebase-applet-config.json</span>. Data will not be saved until Firebase is configured.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!authReady || (user && profileLoading && !profile)) {
    return (
      <div className="min-h-screen bg-[var(--bg-secondary)] flex flex-col items-center justify-center gap-3 p-6">
        <EduFinLogo variant="auto" />
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mt-2">
          <Loader2
            className="w-4 h-4 animate-spin"
            style={{ color: 'var(--accent)' }}
            aria-hidden="true"
          />
          <span>Connecting to EduFin...</span>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      {view === 'student' && user && profile ? (
        <StudentPortal
          user={user}
          profile={profile}
          isOfficer={isOfficer}
          onGoHome={() => setView('landing')}
          onSwitchToOfficer={() => {
            if (isOfficer) {
              setView('officer');
            } else {
              setOfficerDeniedOpen(true);
            }
          }}
          onRequestLogout={() => setLogoutConfirmOpen(true)}
          onNotify={notify}
        />
      ) : view === 'officer' && user && profile && isOfficer ? (
        <OfficerPortal
          user={user}
          profile={profile}
          onGoHome={() => setView('landing')}
          onSwitchToStudent={() => setView('student')}
          onRequestLogout={() => setLogoutConfirmOpen(true)}
          onNotify={notify}
        />
      ) : (
        <LandingPage
          isSignedIn={Boolean(user && profile)}
          isOfficer={isOfficer}
          onOpenStudentPortal={() => handleOpenPortal('student')}
          onOpenOfficerPortal={() => handleOpenPortal('officer')}
          onGetStarted={() => handleOpenPortal(isOfficer ? 'officer' : 'student')}
          onNotify={notify}
        />
      )}

      <AuthModal
        open={authModalOpen}
        targetPortal={authTargetPortal}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* RBAC Access Notice */}
      {officerDeniedOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rbac-title"
        >
          <div className="w-full max-w-md m3-modal-panel p-6">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--semantic-warning-soft)',
                  borderColor: 'var(--semantic-warning-border)',
                  color: 'var(--semantic-warning-text)',
                }}
              >
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="rbac-title"
                  className="font-display text-base font-bold text-[var(--text-primary)]"
                >
                  Bank Officer Authorization Required
                </h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Your account ({user?.email || 'signed-in user'}) currently has{' '}
                  <strong className="text-[var(--text-primary)]">Student</strong> permissions. Only authorized bank officer accounts can review and update loan applications.
                </p>
                {user && (
                  <p className="mt-3 text-xs text-[var(--text-muted)]">
                    To request access, share your UID with the lead administrator:
                    <span className="block mt-1.5 font-mono text-[var(--text-primary)] bg-[var(--surface-secondary)] px-2.5 py-2 rounded-lg border border-[var(--border-default)] break-all">
                      {user.uid}
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="primary" size="sm" onClick={() => setOfficerDeniedOpen(false)}>
                Continue to Student Portal
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Log out of EduFin?"
        description="You will be returned to the landing page and will need to sign in again to access your applications."
        confirmLabel="Logout"
        cancelLabel="Cancel"
        loading={loggingOut}
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={() => void handleLogout()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ErrorBoundary>
  );
}
