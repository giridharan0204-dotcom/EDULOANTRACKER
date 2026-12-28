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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 p-8">
          <EduFinLogo variant="dark" />
          <div className="mt-6 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h1 className="text-lg font-bold text-navy-900">Firebase Setup Required</h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 p-6">
        <EduFinLogo variant="dark" />
        <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
          <Loader2 className="w-4 h-4 animate-spin text-teal-700" aria-hidden="true" />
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
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rbac-title"
        >
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 id="rbac-title" className="text-base font-bold text-navy-900">
                  Bank Officer Authorization Required
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Your account ({user?.email || 'signed-in user'}) currently has <strong>Student</strong> permissions. Only authorized bank officer accounts can review and update loan applications.
                </p>
                {user && (
                  <p className="mt-3 text-xs text-slate-500">
                    To request access, share your UID with the lead administrator:
                    <span className="block mt-1 font-mono text-navy-900 bg-slate-100 px-2.5 py-1.5 rounded border border-slate-200 break-all">
                      {user.uid}
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setOfficerDeniedOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
              >
                Continue to Student Portal
              </button>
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
