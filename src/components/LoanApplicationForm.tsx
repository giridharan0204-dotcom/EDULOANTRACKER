import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../types';
import {
  estimateLoanEligibility,
  formatCurrency,
  SCHEMA_LIMITS,
  validateLoanApplication,
  type ValidationErrors,
} from '../lib/validation';
import { submitLoanApplication } from '../services/firestoreService';
import { getFriendlyErrorMessage } from '../firebase/config';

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
    if (submitting) return; // Prevent duplicate submissions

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

    if (!validation.isValid || !validation.normalized) {
      setErrors(validation.errors);
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const appId = await submitLoanApplication(user, profile, validation.normalized);
      setConfirmedAppId(appId);
      onNotify(
        'success',
        'Application submitted',
        `Saved to Firestore with ID ${appId}.`
      );
    } catch (err) {
      const msg = getFriendlyErrorMessage(err);
      setSubmitError(msg);
      onNotify('error', 'Submission failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedAppId) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-8">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-5">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-navy-900">Application Submitted Successfully</h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Your education loan application has been saved directly to the EduFin database and is now queued for review by an authorized bank officer.
        </p>

        <div className="mt-6 p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600">Assigned Application ID</span>
          <span className="font-mono tabular-nums text-lg font-semibold text-navy-900">
            {confirmedAppId}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSubmitted(confirmedAppId)}
            className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Track Application
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-medium rounded-lg transition-colors"
          >
            Back to Overview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-8 bg-white rounded-xl border border-slate-200 p-6 sm:p-8"
        noValidate
      >
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-navy-900">Education Loan Application</h2>
            <p className="mt-1 text-sm text-slate-600">
              Complete all required academic and financing details. A unique tracking ID will be generated on submission.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>

        {submitError && (
          <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="mt-6 space-y-6">
          {/* Applicant Details */}
          <div>
            <h3 className="text-sm font-bold text-navy-900 mb-3">01. Applicant Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="app-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Student Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-name"
                  type="text"
                  maxLength={SCHEMA_LIMITS.studentNameMax}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g., Karthik Sundaram"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.studentName ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.studentName && (
                  <p className="mt-1 text-xs text-rose-700">{errors.studentName}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-email"
                  type="email"
                  maxLength={SCHEMA_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.email ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-700">{errors.email}</p>
                )}
              </div>
            </div>
          </div>

          {/* Academic Details */}
          <div className="pt-5 border-t border-slate-200">
            <h3 className="text-sm font-bold text-navy-900 mb-3">02. Academic Program</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="app-college" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  College / University Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-college"
                  type="text"
                  maxLength={SCHEMA_LIMITS.collegeMax}
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g., Anna University, Chennai"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.college ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.college && (
                  <p className="mt-1 text-xs text-rose-700">{errors.college}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-course" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Course / Degree Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-course"
                  type="text"
                  maxLength={SCHEMA_LIMITS.courseMax}
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g., B.E. Computer Science"
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.course ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.course && (
                  <p className="mt-1 text-xs text-rose-700">{errors.course}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-duration" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Course Duration (Years) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-duration"
                  type="number"
                  min={SCHEMA_LIMITS.courseDurationMin}
                  max={SCHEMA_LIMITS.courseDurationMax}
                  step={0.5}
                  value={courseDuration}
                  onChange={(e) => setCourseDuration(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.courseDuration ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.courseDuration && (
                  <p className="mt-1 text-xs text-rose-700">{errors.courseDuration}</p>
                )}
              </div>
            </div>
          </div>

          {/* Financial Details */}
          <div className="pt-5 border-t border-slate-200">
            <h3 className="text-sm font-bold text-navy-900 mb-3">03. Financing Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="app-income" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Annual Family Income (₹) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-income"
                  type="number"
                  min={0}
                  max={SCHEMA_LIMITS.familyIncomeMax}
                  value={familyIncome}
                  onChange={(e) => setFamilyIncome(e.target.value)}
                  placeholder="800000"
                  className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.familyIncome ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.familyIncome && (
                  <p className="mt-1 text-xs text-rose-700">{errors.familyIncome}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Requested Loan Amount (₹) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-amount"
                  type="number"
                  min={SCHEMA_LIMITS.loanAmountMin}
                  max={SCHEMA_LIMITS.loanAmountMax}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder="1000000"
                  className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.loanAmount ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.loanAmount && (
                  <p className="mt-1 text-xs text-rose-700">{errors.loanAmount}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-tenure" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Loan Tenure (Years) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-tenure"
                  type="number"
                  min={SCHEMA_LIMITS.tenureMin}
                  max={SCHEMA_LIMITS.tenureMax}
                  value={tenure}
                  onChange={(e) => setTenure(e.target.value)}
                  placeholder="10"
                  className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.tenure ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                {errors.tenure && (
                  <p className="mt-1 text-xs text-rose-700">{errors.tenure}</p>
                )}
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="app-purpose" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Purpose of Loan <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="app-purpose"
                  rows={3}
                  maxLength={SCHEMA_LIMITS.purposeMax}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Briefly describe tuition fees, hostel accommodation, books, laptop, or lab requirements..."
                  className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                    errors.purpose ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-rose-700">{errors.purpose || ''}</span>
                  <span className="text-slate-400 font-mono tabular-nums">
                    {purpose.length}/{SCHEMA_LIMITS.purposeMax}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{submitting ? 'Saving to Firestore...' : 'Submit Application'}</span>
          </button>
        </div>
      </form>

      {/* Side Summary Panel */}
      <aside className="xl:col-span-4 space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-sm font-bold text-navy-900">Illustrative Pre-Check</h3>
          <p className="mt-1 text-xs text-slate-500">
            Updates automatically as you enter income, loan amount, and course duration.
          </p>

          {liveEligibility ? (
            <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Indicative Band</span>
                <span className="font-semibold text-navy-900">{liveEligibility.band}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Benchmark Limit</span>
                <span className="font-mono tabular-nums font-semibold text-navy-900">
                  {formatCurrency(liveEligibility.estimatedMaxLoan)}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                {liveEligibility.summary}
              </p>
            </div>
          ) : (
            <p className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-500">
              Enter a requested loan amount to preview your illustrative eligibility band.
            </p>
          )}
        </div>

        <div className="bg-navy-900 text-white rounded-xl p-6">
          <div className="flex items-center gap-2 text-teal-300 mb-2">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-semibold">Protected Submission</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your application is stored securely in Firebase Firestore with server timestamps and an immutable status audit history. Only you and authorized bank officers can read your record.
          </p>
        </div>
      </aside>
    </div>
  );
};
