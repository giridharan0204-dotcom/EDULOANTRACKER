import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase/config';
import {
  EligibilityBand,
  LoanStatus,
  UserRole,
  type AuthorizedOfficer,
  type LoanApplication,
  type LoanApplicationInput,
  type StatusHistoryRecord,
  type UserProfile,
} from '../types';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  estimateLoanEligibility,
  generateApplicationId,
  generateHistoryId,
  sanitizeText,
  SCHEMA_LIMITS,
  timestampToMillis,
} from '../lib/validation';

export function isBootstrappedAdminEmail(email: string | null | undefined, emailVerified: boolean): boolean {
  return Boolean(emailVerified && email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase());
}

/**
 * Checks whether a signed-in verified user holds bank officer privileges
 * via the bootstrapped admin email or /officers/{uid}.
 */
export async function checkIsOfficer(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (isBootstrappedAdminEmail(user.email, user.emailVerified)) return true;

  const path = `officers/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'officers', user.uid));
    return snap.exists();
  } catch {
    // Non-officers may get permission-denied if doc doesn't exist or rules check fails
    return false;
  }
}

const inFlightProfiles = new Map<string, Promise<UserProfile>>();

/**
 * Ensures the signed-in verified user has a profile document in /users/{uid}.
 * Deduplicates concurrent calls for the same UID so auth listeners cannot race
 * a create against an overwrite update. Never escalates a non-officer's role.
 */
export async function ensureUserProfile(user: User, preferredName?: string): Promise<UserProfile> {
  if (!user.emailVerified) {
    throw new Error('Your email address must be verified before saving profile records. Sign in with Google or verify your email link.');
  }

  const active = inFlightProfiles.get(user.uid);
  if (active) {
    return active;
  }

  const task = (async (): Promise<UserProfile> => {
    const isOfficerUser = await checkIsOfficer(user);
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);

    let existingSnap;
    try {
      existingSnap = await getDoc(ref);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as UserProfile;
      // Sync officer role if bootstrapped admin was created earlier as student
      if (isBootstrappedAdminEmail(user.email, user.emailVerified) && existingData.role !== UserRole.OFFICER) {
        try {
          await updateDoc(ref, {
            role: UserRole.OFFICER,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
        return { ...existingData, role: UserRole.OFFICER };
      }
      return existingData;
    }

    const displayName = sanitizeText(
      preferredName || user.displayName || user.email?.split('@')[0] || 'EduFin User',
      SCHEMA_LIMITS.nameMax
    );
    const email = sanitizeText(user.email || '', SCHEMA_LIMITS.emailMax);
    const role = isOfficerUser ? UserRole.OFFICER : UserRole.STUDENT;

    try {
      await setDoc(ref, {
        uid: user.uid,
        name: displayName,
        email,
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    return {
      uid: user.uid,
      name: displayName,
      email,
      role,
      createdAt: null,
      updatedAt: null,
    };
  })().finally(() => {
    inFlightProfiles.delete(user.uid);
  });

  inFlightProfiles.set(user.uid, task);
  return task;
}

/**
 * Atomically submits a new education loan application and writes its initial statusHistory entry.
 */
export async function submitLoanApplication(
  user: User,
  profile: UserProfile,
  input: LoanApplicationInput,
  preGeneratedApplicationId?: string
): Promise<string> {
  if (!user.emailVerified) {
    throw new Error('Please verify your email address before submitting a loan application.');
  }

  const applicationId = preGeneratedApplicationId || generateApplicationId();
  const historyId = generateHistoryId(applicationId);
  const eligibility = estimateLoanEligibility(
    input.familyIncome,
    input.loanAmount,
    input.courseDuration
  );

  const batch = writeBatch(db);
  const appRef = doc(db, 'loanApplications', applicationId);
  const historyRef = doc(db, 'statusHistory', historyId);

  const applicationDate = new Date().toISOString().slice(0, 10);

  const payload: Record<string, unknown> = {
    applicationId,
    studentId: user.uid,
    studentName: sanitizeText(input.studentName, SCHEMA_LIMITS.studentNameMax),
    email: sanitizeText(input.email, SCHEMA_LIMITS.emailMax),
    college: sanitizeText(input.college, SCHEMA_LIMITS.collegeMax),
    course: sanitizeText(input.course, SCHEMA_LIMITS.courseMax),
    courseDuration: input.courseDuration,
    familyIncome: input.familyIncome,
    loanAmount: input.loanAmount,
    tenure: input.tenure,
    purpose: sanitizeText(input.purpose, SCHEMA_LIMITS.purposeMax),
    applicationDate,
    status: LoanStatus.PENDING,
    remarks: '',
    eligibilityBand: eligibility.band,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.bonafideCertificate) {
    payload.bonafideCertificate = {
      fileName: sanitizeText(input.bonafideCertificate.fileName, SCHEMA_LIMITS.certFileNameMax),
      fileType: input.bonafideCertificate.fileType,
      fileSize: input.bonafideCertificate.fileSize,
      storagePath: sanitizeText(input.bonafideCertificate.storagePath, SCHEMA_LIMITS.certStoragePathMax),
      downloadUrl: sanitizeText(input.bonafideCertificate.downloadUrl, SCHEMA_LIMITS.certDownloadUrlMax),
      uploadedAt: input.bonafideCertificate.uploadedAt,
    };
  }

  batch.set(appRef, payload);

  batch.set(historyRef, {
    historyId,
    applicationId,
    studentId: user.uid,
    previousStatus: 'None',
    newStatus: LoanStatus.PENDING,
    changedBy: user.uid,
    changedByName: sanitizeText(profile.name || input.studentName, SCHEMA_LIMITS.nameMax),
    note: input.bonafideCertificate
      ? `Application submitted with Bonafide Certificate (${input.bonafideCertificate.fileName}). Initial status: Pending.`
      : 'Application submitted by student with initial status Pending.',
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
    return applicationId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `loanApplications/${applicationId}`);
  }
}

/**
 * Atomically updates an application's status and/or remarks and appends an immutable statusHistory entry.
 */
export async function updateLoanApplicationReview(params: {
  officer: User;
  officerName: string;
  application: LoanApplication;
  newStatus: LoanStatus;
  remarks: string;
}): Promise<void> {
  const { officer, officerName, application, newStatus, remarks } = params;
  const trimmedRemarks = sanitizeText(remarks, SCHEMA_LIMITS.remarksMax);
  const historyId = generateHistoryId(application.applicationId);

  const batch = writeBatch(db);
  const appRef = doc(db, 'loanApplications', application.applicationId);
  const historyRef = doc(db, 'statusHistory', historyId);

  batch.update(appRef, {
    status: newStatus,
    remarks: trimmedRemarks,
    updatedAt: serverTimestamp(),
  });

  const note =
    trimmedRemarks ||
    (application.status !== newStatus
      ? `Status changed from ${application.status} to ${newStatus}.`
      : 'Officer remarks updated.');

  batch.set(historyRef, {
    historyId,
    applicationId: application.applicationId,
    studentId: application.studentId,
    previousStatus: application.status,
    newStatus,
    changedBy: officer.uid,
    changedByName: sanitizeText(officerName || officer.displayName || 'Bank Officer', SCHEMA_LIMITS.nameMax),
    note,
    timestamp: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `loanApplications/${application.applicationId}`);
  }
}

/**
 * Real-time listener strictly scoped to a single student's own applications.
 */
export function subscribeToStudentApplications(
  studentUid: string,
  onData: (apps: LoanApplication[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'loanApplications';
  const q = query(
    collection(db, path),
    where('studentId', '==', studentUid),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => d.data() as LoanApplication)
        .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      console.error('Student applications listener error:', error);
      onError(error);
    }
  );
}

/**
 * Real-time listener for authorized bank officers to monitor all applications.
 */
export function subscribeToAllApplications(
  onData: (apps: LoanApplication[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'loanApplications';
  const q = query(collection(db, path), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => d.data() as LoanApplication)
        .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      console.error('Officer applications listener error:', error);
      onError(error);
    }
  );
}

/**
 * Real-time listener for immutable statusHistory of a specific application.
 * Uses single-field where clause + client-side filtering to avoid composite index requirements.
 */
export function subscribeToApplicationHistory(
  params: {
    applicationId: string;
    studentId?: string;
    isOfficer: boolean;
  },
  onData: (records: StatusHistoryRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const { applicationId, studentId, isOfficer } = params;
  const path = 'statusHistory';

  const q = isOfficer
    ? query(collection(db, path), where('applicationId', '==', applicationId), limit(100))
    : query(collection(db, path), where('studentId', '==', studentId || ''), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => d.data() as StatusHistoryRecord)
        .filter((item) => item.applicationId === applicationId)
        .sort((a, b) => timestampToMillis(b.timestamp) - timestampToMillis(a.timestamp));
      onData(items);
    },
    (error) => {
      console.error('Status history listener error:', error);
      onError(error);
    }
  );
}

/**
 * Real-time listener for authorized officers allowlist.
 */
export function subscribeToOfficers(
  onData: (officers: AuthorizedOfficer[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'officers'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => d.data() as AuthorizedOfficer)
        .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      console.error('Officers listener error:', error);
      onError(error);
    }
  );
}

export async function addAuthorizedOfficer(
  admin: User,
  payload: { uid: string; name: string; email: string }
): Promise<void> {
  const uid = sanitizeText(payload.uid, SCHEMA_LIMITS.uidMax);
  const name = sanitizeText(payload.name, SCHEMA_LIMITS.nameMax);
  const email = sanitizeText(payload.email, SCHEMA_LIMITS.emailMax);
  const path = `officers/${uid}`;

  if (!SCHEMA_LIMITS.idPattern.test(uid)) {
    throw new Error('Officer UID can only contain letters, numbers, underscores, and hyphens.');
  }
  if (!SCHEMA_LIMITS.emailPattern.test(email)) {
    throw new Error('Enter a valid officer email address.');
  }
  if (name.length < 1) {
    throw new Error('Enter the officer display name.');
  }

  try {
    await setDoc(doc(db, 'officers', uid), {
      uid,
      name,
      email,
      addedBy: admin.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAuthorizedOfficer(uid: string): Promise<void> {
  const path = `officers/${uid}`;
  try {
    await deleteDoc(doc(db, 'officers', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Explicit admin-only fictional demo dataset seeder (<= 4 records).
 * Follows every production Firestore security rule with zero bypasses.
 */
export async function seedDemoApplications(admin: User, adminName: string): Promise<number> {
  const samples: Array<{
    applicationId: string;
    studentName: string;
    email: string;
    college: string;
    course: string;
    courseDuration: number;
    familyIncome: number;
    loanAmount: number;
    tenure: number;
    purpose: string;
    targetStatus: LoanStatus;
    remarks: string;
  }> = [
    {
      applicationId: 'EDU-2026-DEMO01',
      studentName: 'Aarav Nair',
      email: 'aarav.nair@example.edu',
      college: 'National Institute of Technology, Surathkal',
      course: 'B.Tech Computer Science',
      courseDuration: 4,
      familyIncome: 950000,
      loanAmount: 1200000,
      tenure: 10,
      purpose: 'Tuition fees, campus hostel accommodation, and academic lab equipment for four-year undergraduate program.',
      targetStatus: LoanStatus.APPROVED,
      remarks: 'Admission letter and co-applicant income statements verified. Approved for phased semester disbursement.',
    },
    {
      applicationId: 'EDU-2026-DEMO02',
      studentName: 'Meera Krishnan',
      email: 'meera.krishnan@example.edu',
      college: 'Indian Institute of Management, Indore',
      course: 'Post Graduate Programme in Management',
      courseDuration: 2,
      familyIncome: 1400000,
      loanAmount: 2100000,
      tenure: 12,
      purpose: 'Two-year MBA tuition, case study materials, international exchange fee, and residential charges.',
      targetStatus: LoanStatus.UNDER_REVIEW,
      remarks: 'Academic transcripts verified. Awaiting updated co-applicant tax computation sheet.',
    },
    {
      applicationId: 'EDU-2026-DEMO03',
      studentName: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@example.edu',
      college: 'Vellore Institute of Technology',
      course: 'M.Tech Data Science & AI',
      courseDuration: 2,
      familyIncome: 680000,
      loanAmount: 780000,
      tenure: 8,
      purpose: 'Postgraduate tuition fees, cloud compute credits for capstone thesis, and semester books.',
      targetStatus: LoanStatus.PENDING,
      remarks: '',
    },
    {
      applicationId: 'EDU-2026-DEMO04',
      studentName: 'Ananya Verma',
      email: 'ananya.verma@example.edu',
      college: 'Manipal Institute of Health Sciences',
      course: 'Bachelor of Dental Surgery',
      courseDuration: 5,
      familyIncome: 420000,
      loanAmount: 3200000,
      tenure: 15,
      purpose: 'Clinical training fees, university tuition, and dental instrument kit over five academic years.',
      targetStatus: LoanStatus.REJECTED,
      remarks: 'Requested amount exceeds collateral-free ceiling relative to declared income. Re-apply with additional co-applicant or collateral documentation.',
    },
  ];

  let created = 0;

  for (const sample of samples) {
    const appRef = doc(db, 'loanApplications', sample.applicationId);
    const snap = await getDoc(appRef);
    if (snap.exists()) continue;

    const eligibility = estimateLoanEligibility(
      sample.familyIncome,
      sample.loanAmount,
      sample.courseDuration
    );

    const createBatch = writeBatch(db);
    const submitHistId = `${sample.applicationId}-H-INIT`;

    const applicationDate = new Date().toISOString().slice(0, 10);

    createBatch.set(appRef, {
      applicationId: sample.applicationId,
      studentId: admin.uid,
      studentName: sample.studentName,
      email: sample.email,
      college: sample.college,
      course: sample.course,
      courseDuration: sample.courseDuration,
      familyIncome: sample.familyIncome,
      loanAmount: sample.loanAmount,
      tenure: sample.tenure,
      purpose: sample.purpose,
      applicationDate,
      status: LoanStatus.PENDING,
      remarks: '',
      eligibilityBand: eligibility.band as EligibilityBand,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    createBatch.set(doc(db, 'statusHistory', submitHistId), {
      historyId: submitHistId,
      applicationId: sample.applicationId,
      studentId: admin.uid,
      previousStatus: 'None',
      newStatus: LoanStatus.PENDING,
      changedBy: admin.uid,
      changedByName: sample.studentName,
      note: 'Fictional demonstration application submitted.',
      timestamp: serverTimestamp(),
    });

    await createBatch.commit();
    created += 1;

    if (sample.targetStatus !== LoanStatus.PENDING) {
      const reviewBatch = writeBatch(db);
      const reviewHistId = `${sample.applicationId}-H-REV`;

      reviewBatch.update(appRef, {
        status: sample.targetStatus,
        remarks: sample.remarks,
        updatedAt: serverTimestamp(),
      });

      reviewBatch.set(doc(db, 'statusHistory', reviewHistId), {
        historyId: reviewHistId,
        applicationId: sample.applicationId,
        studentId: admin.uid,
        previousStatus: LoanStatus.PENDING,
        newStatus: sample.targetStatus,
        changedBy: admin.uid,
        changedByName: sanitizeText(adminName || 'EduFin Officer', SCHEMA_LIMITS.nameMax),
        note: sample.remarks,
        timestamp: serverTimestamp(),
      });

      await reviewBatch.commit();
    }
  }

  return created;
}
