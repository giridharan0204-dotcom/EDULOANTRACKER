import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  FileSearch,
  History,
  Loader2,
  MessageSquare,
  X,
  XCircle,
} from 'lucide-react';
import {
  LoanStatus,
  type LoanApplication,
  type StatusHistoryRecord,
} from '../types';
import {
  estimateLoanEligibility,
  formatCurrency,
  formatTimestamp,
  SCHEMA_LIMITS,
} from '../lib/validation';
import {
  subscribeToApplicationHistory,
  updateLoanApplicationReview,
} from '../services/firestoreService';
import { getFriendlyErrorMessage } from '../firebase/config';
import { EligibilityLabel, StatusBadge } from './StatusBadge';
import { ConfirmDialog } from './ConfirmDialog';
import { ApplicationProgressTracker } from './ApplicationProgressTracker';

interface ApplicationDetailModalProps {
  application: LoanApplication | null;
  currentUser: User;
  currentUserName: string;
  mode: 'student' | 'officer';
  isBootstrappedAdmin?: boolean;
  onClose: () => void;
  onNotify: (type: 'success' | 'error', title: string, description?: string) => void;
}

export const ApplicationDetailModal: React.FC<ApplicationDetailModalProps> = ({
  application,
  currentUser,
  currentUserName,
  mode,
  isBootstrappedAdmin = false,
  onClose,
  onNotify,
}) => {
  const [history, setHistory] = useState<StatusHistoryRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    newStatus: LoanStatus;
    title: string;
    description: string;
    confirmLabel: string;
    variant: 'primary' | 'danger' | 'success';
  } | null>(null);

  useEffect(() => {
    if (!application) return;
    setRemarks(application.remarks || '');
    setHistoryLoading(true);

    const unsubscribe = subscribeToApplicationHistory(
      {
        applicationId: application.applicationId,
        studentId: application.studentId,
        isOfficer: mode === 'officer',
      },
      (records) => {
        setHistory(records);
        setHistoryLoading(false);
      },
      () => {
        setHistoryLoading(false);
      }
    );

    return unsubscribe;
  }, [application, mode]);

  if (!application) return null;

  const isTerminal =
    application.status === LoanStatus.APPROVED ||
    application.status === LoanStatus.REJECTED;
  const canUpdateStatus =
    mode === 'officer' && (!isTerminal || isBootstrappedAdmin);

  const eligibility = estimateLoanEligibility(
    application.familyIncome,
    application.loanAmount,
    application.courseDuration
  );

  const executeUpdate = async (newStatus: LoanStatus) => {
    if (saving) return;
    setSaving(true);
    try {
      await updateLoanApplicationReview({
        officer: currentUser,
        officerName: currentUserName,
        application,
        newStatus,
        remarks,
      });
      onNotify(
        'success',
        newStatus === application.status ? 'Remarks saved' : `Application marked ${newStatus}`,
        `${application.applicationId} updated in Firestore.`
      );
      setPendingAction(null);
      if (newStatus !== application.status) {
        onClose();
      }
    } catch (err) {
      onNotify('error', 'Update failed', getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-detail-title"
      >
        <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="app-detail-title" className="text-lg font-bold text-navy-900">
                  {application.studentName}
                </h2>
                <StatusBadge status={application.status} />
              </div>
              <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                {application.applicationId} · Submitted {formatTimestamp(application.createdAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
              aria-label="Close application details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Key metrics strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Requested Amount</p>
                <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-navy-900">
                  {formatCurrency(application.loanAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Annual Family Income</p>
                <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-navy-900">
                  {formatCurrency(application.familyIncome)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Tenure</p>
                <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-navy-900">
                  {application.tenure} yrs
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Eligibility Pre-Check</p>
                <div className="mt-1.5">
                  <EligibilityLabel band={application.eligibilityBand} />
                </div>
              </div>
            </div>

            {/* Visual Progress Tracker */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-5">
              <p className="text-xs font-semibold text-slate-600 mb-4">Application Progress</p>
              <ApplicationProgressTracker status={application.status} />
            </div>

            {/* Academic & Purpose details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 text-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Applicant & Course
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Email</span>
                    <span className="text-slate-900 font-medium text-right break-all">{application.email}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Institution</span>
                    <span className="text-slate-900 font-medium text-right">{application.college}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Course</span>
                    <span className="text-slate-900 font-medium text-right">{application.course}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Duration</span>
                    <span className="text-slate-900 font-mono tabular-nums font-medium text-right">
                      {application.courseDuration} {application.courseDuration === 1 ? 'year' : 'years'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-1.5">
                    <span className="text-slate-500">Benchmark Limit</span>
                    <span className="text-teal-700 font-mono tabular-nums font-semibold text-right">
                      {formatCurrency(eligibility.estimatedMaxLoan)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Purpose of Loan
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg border border-slate-200 p-4">
                  {application.purpose}
                </p>

                {mode === 'student' && (
                  <div className="pt-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Bank Officer Remarks</span>
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-lg border border-slate-200 p-4">
                      {application.remarks || 'No remarks have been posted yet. Check back as your application moves through review.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Officer Review Controls */}
            {mode === 'officer' && (
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-navy-900">Officer Review & Decision</h3>
                  {isTerminal && !isBootstrappedAdmin && (
                    <span className="text-xs text-slate-500">
                      Finalized decisions are locked.
                    </span>
                  )}
                </div>

                <div>
                  <label htmlFor="officer-remarks" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Officer Remarks (visible to student)
                  </label>
                  <textarea
                    id="officer-remarks"
                    rows={3}
                    maxLength={SCHEMA_LIMITS.remarksMax}
                    disabled={!canUpdateStatus || saving}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Document verification notes, next steps, or reasons for approval/rejection..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:bg-slate-50 disabled:text-slate-500"
                  />
                  <div className="mt-1 flex justify-end text-xs text-slate-400 font-mono tabular-nums">
                    {remarks.length}/{SCHEMA_LIMITS.remarksMax}
                  </div>
                </div>

                {canUpdateStatus && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void executeUpdate(application.status)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                      {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                      <span>Add Remarks</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving || application.status === LoanStatus.UNDER_REVIEW}
                      onClick={() =>
                        setPendingAction({
                          newStatus: LoanStatus.UNDER_REVIEW,
                          title: 'Mark application under review?',
                          description: `Move ${application.applicationId} to Under Review and notify the student with your remarks.`,
                          confirmLabel: 'Mark Under Review',
                          variant: 'primary',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors disabled:opacity-50"
                    >
                      <FileSearch className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark Under Review</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving || application.status === LoanStatus.APPROVED}
                      onClick={() =>
                        setPendingAction({
                          newStatus: LoanStatus.APPROVED,
                          title: 'Approve loan application?',
                          description: `Confirm approval of ${formatCurrency(application.loanAmount)} for ${application.studentName} (${application.applicationId}). This updates the student portal immediately.`,
                          confirmLabel: 'Approve',
                          variant: 'success',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Approve</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving || application.status === LoanStatus.REJECTED}
                      onClick={() =>
                        setPendingAction({
                          newStatus: LoanStatus.REJECTED,
                          title: 'Reject loan application?',
                          description: `Confirm rejection of ${application.applicationId}. Please include clear remarks so the student understands next steps.`,
                          confirmLabel: 'Reject',
                          variant: 'danger',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Status History Timeline */}
            <div className="pt-5 border-t border-slate-200">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Application Status History</span>
              </h3>

              {historyLoading ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-4">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Loading timeline...</span>
                </div>
              ) : history.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">No status history recorded yet.</p>
              ) : (
                <ol className="space-y-3">
                  {history.map((entry) => (
                    <li
                      key={entry.historyId}
                      className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                    >
                      <Clock className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-navy-900">
                            {entry.previousStatus === 'None'
                              ? 'Pending'
                              : `${entry.previousStatus} → ${entry.newStatus}`}
                          </p>
                          <span className="text-xs text-slate-500 font-mono tabular-nums">
                            {formatTimestamp(entry.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Updated by {entry.changedByName}
                        </p>
                        {entry.note && (
                          <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title={pendingAction?.title || ''}
        description={pendingAction?.description || ''}
        confirmLabel={pendingAction?.confirmLabel || 'Confirm'}
        variant={pendingAction?.variant || 'primary'}
        loading={saving}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => {
          if (pendingAction) void executeUpdate(pendingAction.newStatus);
        }}
      />
    </>
  );
};
