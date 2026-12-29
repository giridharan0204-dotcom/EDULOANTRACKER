import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { AlertCircle, ArrowLeft, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../types';
import {
  estimateLoanEligibility,
  formatCurrency,
  formatFileSize,
  generateApplicationId,
  SCHEMA_LIMITS,
  validateBonafideFile,
  validateLoanApplication,
  type ValidationErrors,
} from '../lib/validation';
import { submitLoanApplication } from '../services/firestoreService';
import {
  deleteBonafideCertificate,
  uploadBonafideCertificate,
} from '../services/storageService';
import { getFriendlyErrorMessage } from '../firebase/config';
import { Button, Card, InputField } from './ui';
import { BonafideUploadField } from './BonafideUploadField';

interface LoanApplicationFormProps {
  user: User;
  profile: UserProfile;
  initialPrefill?: {
    familyIncome?: string;
    loanAmount?: string;
    courseDuration?: string;
  } | null;
  onSubmitted: (applicationId: string) => void;
  onCancel: () => void;
  onNotify: (type: 'success' | 'error', title: string, description?: string) => void;
}

export const LoanApplicationForm: React.FC<LoanApplicationFormProps> = ({
  user,
  profile,
  initialPrefill,
  onSubmitted,
  onCancel,
  onNotify,
}) => {
  const [studentName, setStudentName] = useState(profile.name || user.displayName || '');
  const [email, setEmail] = useState(profile.email || user.email || '');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [courseDuration, setCourseDuration] = useState(initialPrefill?.courseDuration || '4');
  const [familyIncome, setFamilyIncome] = useState(initialPrefill?.familyIncome || '');
  const [loanAmount, setLoanAmount] = useState(initialPrefill?.loanAmount || '');
  const [tenure, setTenure] = useState('10');
  const [purpose, setPurpose] = useState('');

  const [bonafideFile, setBonafideFile] = useState<File | null>(null);
  const [bonafideError, setBonafideError] = useState<string | undefined>(undefined);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedCertName, setUploadedCertName] = useState<string | null>(null);

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedAppId, setConfirmedAppId] = useState<string | null>(null);

  const liveEligibility = useMemo(() => {
    const inc = Number(familyIncome);
    const amt = Number(loanAmount);
    const dur = Number(courseDuration);
    if (!Number.isFinite(amt) || amt <= 0) return null;
    return estimateLoanEligibility(
      Number.isFinite(inc) && inc >= 0 ? inc : 0,
      amt,
      Number.isFinite(dur) && dur >= 1 ? dur : 4
    );
  }, [familyIncome, loanAmount, courseDuration]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    const validation = validateLoanApplication({
      studentName,
      email,
      college,
      course,
      courseDuration,
      familyIncome,
      loanAmount,
      tenure,
      purpose,
    });

    const certCheck = validateBonafideFile(bonafideFile);
    let hasError = false;

    if (!validation.isValid || !validation.normalized) {
      setErrors(validation.errors);
      hasError = true;
    } else {
      setErrors({});
    }

    if (!certCheck.valid || !bonafideFile) {
      setBonafideError(certCheck.error);
      hasError = true;
    } else {
      setBonafideError(undefined);
    }

    if (hasError || !validation.normalized || !bonafideFile) {
      setSubmitError(
        !certCheck.valid && validation.isValid
          ? certCheck.error || 'Please upload your Bonafide Certificate before submitting.'
          : 'Please fix the highlighted fields and upload your Bonafide Certificate before submitting.'
      );
      return;
    }

    setSubmitting(true);
    setUploadProgress(0);

    const applicationId = generateApplicationId();
    let uploadedCertStoragePath: string | null = null;

    try {
      const uploadedCert = await uploadBonafideCertificate({
        file: bonafideFile,
        user,
        applicationId,
        onProgress: (pct) => setUploadProgress(pct),
      });
      uploadedCertStoragePath = uploadedCert.storagePath;

      await submitLoanApplication(
        user,
        profile,
        {
          ...validation.normalized,
          bonafideCertificate: uploadedCert,
        },
        applicationId
      );

      setUploadedCertName(uploadedCert.fileName);
      setConfirmedAppId(applicationId);
      onNotify(
        'success',
        'Application submitted',
        `Saved to Firestore with ID ${applicationId} and Bonafide Certificate attached.`
      );
    } catch (err) {
      if (uploadedCertStoragePath) {
        await deleteBonafideCertificate(uploadedCertStoragePath);
      }
      const msg = getFriendlyErrorMessage(err);
      setSubmitError(msg);
      onNotify('error', 'Submission failed', msg);
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  if (confirmedAppId) {
    return (
      <Card padding="lg" className="max-w-2xl mx-auto">
        <div
          className="w-12 h-12 rounded-2xl border flex items-center justify-center mb-5"
          style={{
            backgroundColor: 'var(--semantic-success-soft)',
            borderColor: 'var(--semantic-success-border)',
            color: 'var(--semantic-success-text)',
          }}
        >
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Application Submitted Successfully
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          Your education loan application has been saved directly to the EduFin database and is now queued for review by an authorized bank officer.
        </p>

        <div className="mt-6 space-y-3">
          <div className="p-4 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Assigned Application ID
            </span>
            <span className="font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)]">
              {confirmedAppId}
            </span>
          </div>

          {uploadedCertName && (
            <div className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--accent)' }}
                  aria-hidden="true"
                />
                <span className="text-xs text-[var(--text-secondary)] shrink-0">
                  Bonafide Certificate
                </span>
              </div>
              <span className="text-xs font-mono font-medium text-[var(--text-primary)] truncate">
                {uploadedCertName}
                {bonafideFile ? ` (${formatFileSize(bonafideFile.size)})` : ''}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => onSubmitted(confirmedAppId)}>
            Track Application
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            Back to Overview
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <Card padding="lg" className="xl:col-span-8">
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-default)]">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Education Loan Application
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Complete all required academic and financing details. A unique tracking ID will be generated on submission.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
              icon={<ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />}
            >
              Back
            </Button>
          </div>

          {submitError && (
            <div
              className="mt-5 flex items-start gap-2.5 p-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--semantic-error-soft)',
                borderColor: 'var(--semantic-error-border)',
                color: 'var(--semantic-error-text)',
              }}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">
                01. Applicant Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  id="app-name"
                  label="Student Full Name"
                  required
                  maxLength={SCHEMA_LIMITS.studentNameMax}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g., Karthik Sundaram"
                  error={errors.studentName}
                />
                <InputField
                  id="app-email"
                  label="Email Address"
                  type="email"
                  required
                  maxLength={SCHEMA_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  error={errors.email}
                />
              </div>
            </div>

            <div className="pt-5 border-t border-[var(--border-default)]">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">
                02. Academic Program
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <InputField
                    id="app-college"
                    label="College / University Name"
                    required
                    maxLength={SCHEMA_LIMITS.collegeMax}
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g., Anna University, Chennai"
                    error={errors.college}
                  />
                </div>
                <InputField
                  id="app-course"
                  label="Course / Degree Name"
                  required
                  maxLength={SCHEMA_LIMITS.courseMax}
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g., B.E. Computer Science"
                  error={errors.course}
                />
                <InputField
                  id="app-duration"
                  label="Course Duration (Years)"
                  type="number"
                  mono
                  required
                  min={SCHEMA_LIMITS.courseDurationMin}
                  max={SCHEMA_LIMITS.courseDurationMax}
                  step={0.5}
                  value={courseDuration}
                  onChange={(e) => setCourseDuration(e.target.value)}
                  error={errors.courseDuration}
                />
              </div>
            </div>

            <div className="pt-5 border-t border-[var(--border-default)]">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">
                03. Financing Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  id="app-income"
                  label="Annual Family Income (₹)"
                  type="number"
                  mono
                  required
                  min={0}
                  max={SCHEMA_LIMITS.familyIncomeMax}
                  value={familyIncome}
                  onChange={(e) => setFamilyIncome(e.target.value)}
                  placeholder="800000"
                  error={errors.familyIncome}
                />
                <InputField
                  id="app-amount"
                  label="Requested Loan Amount (₹)"
                  type="number"
                  mono
                  required
                  min={SCHEMA_LIMITS.loanAmountMin}
                  max={SCHEMA_LIMITS.loanAmountMax}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder="1000000"
                  error={errors.loanAmount}
                />
                <InputField
                  id="app-tenure"
                  label="Loan Tenure (Years)"
                  type="number"
                  mono
                  required
                  min={SCHEMA_LIMITS.tenureMin}
                  max={SCHEMA_LIMITS.tenureMax}
                  value={tenure}
                  onChange={(e) => setTenure(e.target.value)}
                  placeholder="10"
                  error={errors.tenure}
                />

                <div className="sm:col-span-3">
                  <label
                    htmlFor="app-purpose"
                    className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                  >
                    Purpose of Loan <span className="text-[#EF4444]">*</span>
                  </label>
                  <textarea
                    id="app-purpose"
                    rows={3}
                    maxLength={SCHEMA_LIMITS.purposeMax}
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="Briefly describe tuition fees, hostel accommodation, books, laptop, or lab requirements..."
                    className={`m3-input w-full px-3.5 py-2.5 text-sm ${
                      errors.purpose ? 'border-[#EF4444]' : ''
                    }`}
                  />
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-[var(--semantic-error-text)]">{errors.purpose || ''}</span>
                    <span className="text-[var(--text-muted)] font-mono tabular-nums">
                      {purpose.length}/{SCHEMA_LIMITS.purposeMax}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="pt-5 border-t border-[var(--border-default)]">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)] mb-1">
                04. Supporting Documents
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mb-4">
                Attach a clear scanned copy or photo of your official college Bonafide Certificate.
              </p>
              <BonafideUploadField
                file={bonafideFile}
                error={bonafideError}
                disabled={submitting}
                uploadProgress={uploadProgress}
                onFileChange={(file) => {
                  setBonafideFile(file);
                  if (file && submitError) setSubmitError(null);
                }}
                onValidationError={setBonafideError}
              />
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[var(--border-default)] flex flex-wrap items-center justify-end gap-3">
            <Button variant="secondary" disabled={submitting} onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              {submitting
                ? uploadProgress !== null && uploadProgress < 100
                  ? `Uploading Certificate (${uploadProgress}%)...`
                  : 'Saving Application...'
                : 'Submit Application'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Side Summary Panel */}
      <aside className="xl:col-span-4 space-y-5">
        <Card>
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Illustrative Pre-Check
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Updates automatically as you enter income, loan amount, and course duration.
          </p>

          {liveEligibility ? (
            <div className="mt-4 pt-4 border-t border-[var(--border-default)] space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Indicative Band</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {liveEligibility.band}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Benchmark Limit</span>
                <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                  {formatCurrency(liveEligibility.estimatedMaxLoan)}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                {liveEligibility.summary}
              </p>
            </div>
          ) : (
            <p className="mt-4 pt-4 border-t border-[var(--border-default)] text-xs text-[var(--text-muted)]">
              Enter a requested loan amount to preview your illustrative eligibility band.
            </p>
          )}
        </Card>

        <Card className="bg-[var(--surface-secondary)]">
          <div
            className="flex items-center gap-2 mb-2"
            style={{ color: 'var(--accent-soft-text)' }}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold">Protected Submission</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Your application is stored securely in Firebase Firestore with server timestamps and an immutable status audit history. Only you and authorized bank officers can read your record.
          </p>
        </Card>
      </aside>
    </div>
  );
};
