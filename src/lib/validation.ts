import {
  EligibilityBand,
  type BonafideMimeType,
  type EligibilityResult,
  type EmiResult,
  type LoanApplicationInput,
} from '../types';
import type { Timestamp } from 'firebase/firestore';

// --- Schema Constants Synced Verbatim with firebase-blueprint.json ---
export const SCHEMA_LIMITS = {
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  httpsUrlPattern: /^https:\/\/.+/,
  uidMax: 128,
  nameMin: 1,
  nameMax: 100,
  studentNameMin: 2,
  studentNameMax: 100,
  emailMin: 5,
  emailMax: 120,
  appIdMin: 6,
  appIdMax: 40,
  collegeMin: 2,
  collegeMax: 150,
  courseMin: 2,
  courseMax: 120,
  courseDurationMin: 1,
  courseDurationMax: 10,
  familyIncomeMin: 0,
  familyIncomeMax: 100000000,
  loanAmountMin: 1000,
  loanAmountMax: 50000000,
  tenureMin: 1,
  tenureMax: 30,
  purposeMin: 5,
  purposeMax: 500,
  remarksMax: 1000,
  certFileNameMax: 200,
  certMaxBytes: 5 * 1024 * 1024, // 5 MB
  certStoragePathMax: 350,
  certDownloadUrlMax: 2048,
} as const;

export const BONAFIDE_ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'] as const;
export const BONAFIDE_ALLOWED_MIME_TYPES: BonafideMimeType[] = [
  'application/pdf',
  'image/jpeg',
  'image/png',
];

export const BONAFIDE_ACCEPT_ATTR =
  '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'giridharan0204@gmail.com';

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function generateApplicationId(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length; i++) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `EDU-${year}-${suffix}`;
}

export function generateHistoryId(appId: string): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${appId}-H-${stamp}-${rand}`.slice(0, 64);
}

export interface ValidationErrors {
  [field: string]: string;
}

export function validateLoanApplication(input: {
  studentName: string;
  email: string;
  college: string;
  course: string;
  courseDuration: string;
  familyIncome: string;
  loanAmount: string;
  tenure: string;
  purpose: string;
}): { isValid: boolean; errors: ValidationErrors; normalized?: LoanApplicationInput } {
  const errors: ValidationErrors = {};

  const studentName = sanitizeText(input.studentName, SCHEMA_LIMITS.studentNameMax);
  const email = sanitizeText(input.email, SCHEMA_LIMITS.emailMax);
  const college = sanitizeText(input.college, SCHEMA_LIMITS.collegeMax);
  const course = sanitizeText(input.course, SCHEMA_LIMITS.courseMax);
  const purpose = sanitizeText(input.purpose, SCHEMA_LIMITS.purposeMax);

  const courseDuration = Number(input.courseDuration);
  const familyIncome = Number(input.familyIncome);
  const loanAmount = Number(input.loanAmount);
  const tenure = Number(input.tenure);

  if (studentName.length < SCHEMA_LIMITS.studentNameMin) {
    errors.studentName = `Enter at least ${SCHEMA_LIMITS.studentNameMin} characters.`;
  }
  if (
    email.length < SCHEMA_LIMITS.emailMin ||
    !SCHEMA_LIMITS.emailPattern.test(email)
  ) {
    errors.email = 'Enter a valid email address.';
  }
  if (college.length < SCHEMA_LIMITS.collegeMin) {
    errors.college = `Enter a valid college or university name.`;
  }
  if (course.length < SCHEMA_LIMITS.courseMin) {
    errors.course = `Enter a valid course or degree name.`;
  }
  if (
    input.courseDuration.trim() === '' ||
    Number.isNaN(courseDuration) ||
    !Number.isFinite(courseDuration) ||
    courseDuration < SCHEMA_LIMITS.courseDurationMin ||
    courseDuration > SCHEMA_LIMITS.courseDurationMax
  ) {
    errors.courseDuration = `Course duration must be between ${SCHEMA_LIMITS.courseDurationMin} and ${SCHEMA_LIMITS.courseDurationMax} years.`;
  }
  if (
    input.familyIncome.trim() === '' ||
    Number.isNaN(familyIncome) ||
    !Number.isFinite(familyIncome) ||
    familyIncome < SCHEMA_LIMITS.familyIncomeMin ||
    familyIncome > SCHEMA_LIMITS.familyIncomeMax
  ) {
    errors.familyIncome = `Annual family income must be between ₹0 and ₹${SCHEMA_LIMITS.familyIncomeMax.toLocaleString('en-IN')}.`;
  }
  if (
    input.loanAmount.trim() === '' ||
    Number.isNaN(loanAmount) ||
    !Number.isFinite(loanAmount) ||
    loanAmount < SCHEMA_LIMITS.loanAmountMin ||
    loanAmount > SCHEMA_LIMITS.loanAmountMax
  ) {
    errors.loanAmount = `Requested loan amount must be between ₹${SCHEMA_LIMITS.loanAmountMin.toLocaleString('en-IN')} and ₹${SCHEMA_LIMITS.loanAmountMax.toLocaleString('en-IN')}.`;
  }
  if (
    input.tenure.trim() === '' ||
    Number.isNaN(tenure) ||
    !Number.isFinite(tenure) ||
    tenure < SCHEMA_LIMITS.tenureMin ||
    tenure > SCHEMA_LIMITS.tenureMax
  ) {
    errors.tenure = `Repayment tenure must be between ${SCHEMA_LIMITS.tenureMin} and ${SCHEMA_LIMITS.tenureMax} years.`;
  }
  if (purpose.length < SCHEMA_LIMITS.purposeMin) {
    errors.purpose = `Describe the loan purpose in at least ${SCHEMA_LIMITS.purposeMin} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    normalized: {
      studentName,
      email,
      college,
      course,
      courseDuration: Number(courseDuration.toFixed(1)),
      familyIncome: Math.round(familyIncome),
      loanAmount: Math.round(loanAmount),
      tenure: Math.round(tenure),
      purpose,
    },
  };
}

/**
 * Rule-based illustrative educational loan eligibility estimator.
 * Uses annual family income, requested loan amount, and course duration.
 */
export function estimateLoanEligibility(
  familyIncome: number,
  loanAmount: number,
  courseDuration: number
): EligibilityResult {
  const safeIncome = Math.max(0, Number.isFinite(familyIncome) ? familyIncome : 0);
  const safeLoan = Math.max(0, Number.isFinite(loanAmount) ? loanAmount : 0);
  const safeDuration = Math.min(10, Math.max(1, Number.isFinite(courseDuration) ? courseDuration : 1));

  // Duration multiplier accounts for multi-year tuition & living commitments (2.5x to 4.5x income)
  const durationMultiplier = Math.min(4.5, 2.0 + safeDuration * 0.5);
  // Base collateral-free education financing floor for lower-income merit applicants
  const baseFloor = 400000;
  const incomeBasedLimit = safeIncome * durationMultiplier;
  const courseAdjustedLimit = Math.round(Math.max(baseFloor, incomeBasedLimit));
  const estimatedMaxLoan = Math.min(SCHEMA_LIMITS.loanAmountMax, courseAdjustedLimit);
  const loanToIncomeRatio = safeIncome > 0 ? safeLoan / safeIncome : safeLoan > 0 ? 99 : 0;

  const explanation: string[] = [
    `Course duration factor: ${safeDuration} year${safeDuration === 1 ? '' : 's'} applies a ${durationMultiplier.toFixed(1)}× annual income benchmark.`,
    `Base illustrative threshold: ${formatCurrency(estimatedMaxLoan)} (incorporating a ${formatCurrency(baseFloor)} minimum education financing floor).`,
  ];

  let band: EligibilityBand;
  let summary: string;

  if (safeLoan <= 0) {
    band = EligibilityBand.REVIEW_REQUIRED;
    summary = 'Enter a positive requested loan amount to evaluate eligibility.';
  } else if (safeLoan <= estimatedMaxLoan * 0.85) {
    band = EligibilityBand.STRONG;
    summary = 'The requested amount falls comfortably within the illustrative financing range for the declared income and course duration.';
    explanation.push(
      `Your requested amount is ${Math.round((safeLoan / estimatedMaxLoan) * 100)}% of the illustrative benchmark limit.`
    );
  } else if (safeLoan <= estimatedMaxLoan * 1.15) {
    band = EligibilityBand.MODERATE;
    summary = 'The requested amount is close to the upper illustrative threshold. Standard underwriting will review academic records and co-applicant stability.';
    explanation.push(
      'Adding a co-applicant or partial scholarship documentation typically strengthens applications in this band.'
    );
  } else {
    band = EligibilityBand.REVIEW_REQUIRED;
    summary = 'The requested amount exceeds the rule-based illustrative benchmark and will require detailed bank officer assessment.';
    explanation.push(
      `The request exceeds the indicative ceiling by ${formatCurrency(safeLoan - estimatedMaxLoan)}. Collateral, guarantor support, or phased disbursement may be discussed.`
    );
  }

  return {
    band,
    estimatedMaxLoan,
    loanToIncomeRatio,
    courseAdjustedLimit,
    summary,
    explanation,
  };
}

/**
 * Standard reducing-balance loan EMI calculator.
 * Properly handles zero-interest loans and validates numeric boundaries.
 */
export function calculateLoanEmi(
  principal: number,
  annualInterestRate: number,
  tenureYears: number
): { valid: boolean; error?: string; result?: EmiResult } {
  if (!Number.isFinite(principal) || principal <= 0) {
    return { valid: false, error: 'Loan amount must be greater than ₹0.' };
  }
  if (!Number.isFinite(annualInterestRate) || annualInterestRate < 0 || annualInterestRate > 50) {
    return { valid: false, error: 'Annual interest rate must be between 0% and 50%.' };
  }
  if (!Number.isFinite(tenureYears) || tenureYears <= 0 || tenureYears > 30) {
    return { valid: false, error: 'Tenure must be between 0.5 and 30 years.' };
  }

  const totalMonths = Math.max(1, Math.round(tenureYears * 12));
  const monthlyRate = annualInterestRate / 12 / 100;

  let monthlyEmi: number;
  if (monthlyRate === 0) {
    monthlyEmi = principal / totalMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalPayment - principal);

  // Build yearly amortization schedule for charting
  const schedule: EmiResult['schedule'] = [];
  let remainingBalance = principal;
  const totalYearsCeil = Math.ceil(totalMonths / 12);

  for (let year = 1; year <= totalYearsCeil; year++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    const monthsThisYear = Math.min(12, totalMonths - (year - 1) * 12);

    for (let m = 0; m < monthsThisYear; m++) {
      const interestForMonth = monthlyRate === 0 ? 0 : remainingBalance * monthlyRate;
      const principalForMonth = Math.min(remainingBalance, monthlyEmi - interestForMonth);
      yearInterest += interestForMonth;
      yearPrincipal += principalForMonth;
      remainingBalance = Math.max(0, remainingBalance - principalForMonth);
    }

    schedule.push({
      year,
      principalPaid: Math.round(yearPrincipal),
      interestPaid: Math.round(yearInterest),
      balance: Math.round(remainingBalance),
    });
  }

  return {
    valid: true,
    result: {
      monthlyEmi,
      totalInterest,
      totalPayment,
      principal,
      annualRate: annualInterestRate,
      tenureYears,
      schedule,
    },
  };
}

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatCompactCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return formatCurrency(amount);
}

export function formatTimestamp(ts: Timestamp | null | undefined): string {
  if (!ts) return 'Pending sync';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date();
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '—';
  }
}

export function timestampToMillis(ts: Timestamp | null | undefined): number {
  if (!ts) return Date.now();
  try {
    return typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
  } catch {
    return 0;
  }
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.trim().toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

export function resolveBonafideMimeType(file: File): BonafideMimeType | null {
  const ext = getFileExtension(file.name);
  const type = (file.type || '').toLowerCase();

  if (type === 'application/pdf' || ext === 'pdf') {
    if (type && type !== 'application/pdf') return null;
    if (ext && ext !== 'pdf') return null;
    return 'application/pdf';
  }
  if (type === 'image/jpeg' || ext === 'jpg' || ext === 'jpeg') {
    if (type && type !== 'image/jpeg' && type !== 'image/jpg') return null;
    if (ext && ext !== 'jpg' && ext !== 'jpeg') return null;
    return 'image/jpeg';
  }
  if (type === 'image/png' || ext === 'png') {
    if (type && type !== 'image/png') return null;
    if (ext && ext !== 'png') return null;
    return 'image/png';
  }
  return null;
}

export function validateBonafideFile(file: File | null | undefined): {
  valid: boolean;
  error?: string;
  mimeType?: BonafideMimeType;
} {
  if (!file) {
    return {
      valid: false,
      error: 'Please upload your Bonafide Certificate (PDF, JPG, JPEG, or PNG, max 5 MB).',
    };
  }

  const ext = getFileExtension(file.name);
  const allowedExt = (BONAFIDE_ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
  const mimeType = resolveBonafideMimeType(file);

  if (!allowedExt || !mimeType) {
    return {
      valid: false,
      error: `Invalid file format${ext ? ` (.${ext})` : ''}. Please upload a PDF, JPG, JPEG, or PNG file.`,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected file is empty (0 bytes). Please choose a valid certificate.',
    };
  }

  if (file.size > SCHEMA_LIMITS.certMaxBytes) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the 5 MB maximum limit. Please upload a smaller file.`,
    };
  }

  return { valid: true, mimeType };
}

export function sanitizeFileName(fileName: string, maxLength = 200): string {
  const cleaned = fileName
    .trim()
    .replace(/[/\\]+/g, '_')
    .replace(/[^a-zA-Z0-9._\- ]+/g, '_')
    .replace(/\s+/g, '_');
  const dotIdx = cleaned.lastIndexOf('.');
  if (dotIdx <= 0) {
    return (cleaned || 'bonafide_certificate').slice(0, maxLength);
  }
  const base = cleaned.slice(0, dotIdx);
  const ext = cleaned.slice(dotIdx).toLowerCase();
  const maxBase = Math.max(1, maxLength - ext.length);
  return `${base.slice(0, maxBase)}${ext}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
