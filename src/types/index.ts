import type { Timestamp } from 'firebase/firestore';

export enum UserRole {
  STUDENT = 'student',
  OFFICER = 'officer',
}

export enum LoanStatus {
  PENDING = 'Pending',
  UNDER_REVIEW = 'Under Review',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export enum EligibilityBand {
  STRONG = 'Strong',
  MODERATE = 'Moderate',
  REVIEW_REQUIRED = 'Review Required',
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AuthorizedOfficer {
  uid: string;
  name: string;
  email: string;
  addedBy: string;
  createdAt: Timestamp | null;
}

export type BonafideMimeType = 'application/pdf' | 'image/jpeg' | 'image/png';

export interface BonafideCertificate {
  fileName: string;
  fileType: BonafideMimeType;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  uploadedAt: string;
}

export interface LoanApplication {
  applicationId: string;
  studentId: string;
  studentName: string;
  email: string;
  college: string;
  course: string;
  courseDuration: number;
  familyIncome: number;
  loanAmount: number;
  tenure: number;
  purpose: string;
  applicationDate: string;
  status: LoanStatus;
  remarks: string;
  eligibilityBand: EligibilityBand;
  bonafideCertificate?: BonafideCertificate | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StatusHistoryRecord {
  historyId: string;
  applicationId: string;
  studentId: string;
  previousStatus: 'None' | LoanStatus;
  newStatus: LoanStatus;
  changedBy: string;
  changedByName: string;
  note: string;
  timestamp: Timestamp | null;
}

export interface LoanApplicationInput {
  studentName: string;
  email: string;
  college: string;
  course: string;
  courseDuration: number;
  familyIncome: number;
  loanAmount: number;
  tenure: number;
  purpose: string;
  bonafideCertificate?: BonafideCertificate;
}

export interface EligibilityResult {
  band: EligibilityBand;
  estimatedMaxLoan: number;
  loanToIncomeRatio: number;
  courseAdjustedLimit: number;
  summary: string;
  explanation: string[];
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  annualRate: number;
  tenureYears: number;
  schedule: Array<{
    year: number;
    principalPaid: number;
    interestPaid: number;
    balance: number;
  }>;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export type AppView = 'landing' | 'student' | 'officer';
