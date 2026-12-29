import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: 'AIzaSyC8ZmHdnHa8R-YZWoPBU8kMBAzcmeyn358',
  authDomain: 'edu-loan-tracker.firebaseapp.com',
  projectId: 'edu-loan-tracker',
  storageBucket: 'edu-loan-tracker.firebasestorage.app',
  messagingSenderId: '1091475291244',
  appId: '1:1091475291244:web:74fda84cda4f32ca492c49',
  measurementId: 'G-0DRX03L1Z7',
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const firebaseProjectId = firebaseConfig.projectId;
export const firestoreDatabaseId = '(default)';

// Initialize Firebase App, Auth, Firestore, and Storage (Analytics intentionally omitted)
export const app: FirebaseApp = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export const storage: FirebaseStorage = getStorage(app);

// Persist authentication state across browser reloads and tabs
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Auth persistence setup warning:', err);
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  let extracted = raw;
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      extracted = parsed.error;
    }
  } catch {
    // Not JSON
  }

  if (extracted.includes('Quota exceeded')) {
    return 'Daily Firestore quota exceeded. Please check your Firebase billing/quota usage.';
  }
  if (
    extracted.includes('Missing or insufficient permissions') ||
    extracted.includes('permission-denied')
  ) {
    return 'Permission denied. Ensure Firestore security rules are published in Firebase Console and that you are signed in with a verified account.';
  }
  if (extracted.includes('auth/popup-closed-by-user')) {
    return 'Sign-in popup was closed before completing authentication.';
  }
  if (extracted.includes('auth/popup-blocked')) {
    return 'Browser blocked the sign-in popup. Allow popups for this site and try again.';
  }
  if (extracted.includes('auth/unauthorized-domain')) {
    return 'This domain is not authorized for Firebase Authentication. Add this app URL under Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (extracted.includes('auth/operation-not-allowed')) {
    return 'This sign-in method is not enabled in the Firebase Console yet. Enable it under Firebase Console → Authentication → Sign-in method.';
  }
  if (
    extracted.includes('auth/invalid-credential') ||
    extracted.includes('auth/wrong-password') ||
    extracted.includes('auth/user-not-found')
  ) {
    return 'Invalid email or password. Double-check your credentials and try again.';
  }
  if (extracted.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (extracted.includes('auth/weak-password')) {
    return 'Choose a stronger password with at least 6 characters.';
  }
  if (extracted.includes('storage/unauthorized')) {
    return 'Storage permission denied. Ensure Firebase Storage is enabled and storage.rules are published in Firebase Console.';
  }
  if (extracted.includes('storage/canceled')) {
    return 'Document upload was canceled. Please try uploading your Bonafide Certificate again.';
  }
  if (extracted.includes('storage/quota-exceeded')) {
    return 'Firebase Storage quota exceeded. Please check your Firebase project storage usage.';
  }
  if (extracted.includes('storage/object-not-found')) {
    return 'The requested certificate file could not be found in Firebase Storage.';
  }
  if (extracted.includes('storage/retry-limit-exceeded')) {
    return 'Upload timed out due to a weak connection. Check your network and try again.';
  }
  if (extracted.includes('offline') || extracted.includes('unavailable')) {
    return 'Unable to reach Cloud Firestore right now. Check your connection and Firebase project setup.';
  }
  return extracted || 'An unexpected error occurred. Please try again.';
}
