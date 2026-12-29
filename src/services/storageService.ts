import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import type { User } from 'firebase/auth';
import { storage } from '../firebase/config';
import type { BonafideCertificate, BonafideMimeType } from '../types';
import { resolveBonafideMimeType, sanitizeFileName, SCHEMA_LIMITS } from '../lib/validation';

export interface UploadBonafideParams {
  file: File;
  user: User;
  applicationId: string;
  onProgress?: (percent: number) => void;
}

/**
 * Securely uploads a student's Bonafide Certificate to Firebase Storage under:
 * bonafideCertificates/{studentUid}/{applicationId}/{timestamp}_{safeFileName}
 */
export async function uploadBonafideCertificate(
  params: UploadBonafideParams
): Promise<BonafideCertificate> {
  const { file, user, applicationId, onProgress } = params;

  if (!user.emailVerified) {
    throw new Error('Please verify your email address before uploading documents.');
  }

  const resolvedMime: BonafideMimeType | null = resolveBonafideMimeType(file);
  if (!resolvedMime) {
    throw new Error('Only PDF, JPG, JPEG, and PNG files are allowed.');
  }

  if (file.size <= 0) {
    throw new Error('The selected file is empty. Choose a valid certificate file.');
  }

  if (file.size > SCHEMA_LIMITS.certMaxBytes) {
    throw new Error('Bonafide Certificate must be 5 MB or smaller.');
  }

  const safeName = sanitizeFileName(file.name, SCHEMA_LIMITS.certFileNameMax);
  const stamp = Date.now().toString(36);
  const storagePath = `bonafideCertificates/${user.uid}/${applicationId}/${stamp}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  const metadata = {
    contentType: resolvedMime,
    customMetadata: {
      applicationId,
      studentId: user.uid,
      originalFileName: safeName,
    },
  };

  const uploadTask = uploadBytesResumable(storageRef, file, metadata);

  await new Promise<void>((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress?.(pct);
        }
      },
      (error) => reject(error),
      () => resolve()
    );
  });

  const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);

  return {
    fileName: safeName,
    fileType: resolvedMime,
    fileSize: file.size,
    storagePath,
    downloadUrl,
    uploadedAt: new Date().toISOString(),
  };
}

/**
 * Best-effort cleanup for uploaded certificate if Firestore commit fails.
 */
export async function deleteBonafideCertificate(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch (err) {
    console.warn('Could not clean up uploaded certificate:', err);
  }
}

/**
 * Downloads a Bonafide Certificate using its original filename.
 * Falls back cleanly to opening the signed download URL if fetch/CORS is blocked.
 */
export async function downloadBonafideCertificate(
  cert: BonafideCertificate
): Promise<'downloaded' | 'opened'> {
  try {
    const response = await fetch(cert.downloadUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = cert.fileName || 'bonafide-certificate';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return 'downloaded';
  } catch {
    const link = document.createElement('a');
    link.href = cert.downloadUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = cert.fileName || 'bonafide-certificate';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return 'opened';
  }
}
