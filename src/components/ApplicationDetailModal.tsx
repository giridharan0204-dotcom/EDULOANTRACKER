import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileSearch,
  FileText,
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
  formatFileSize,
  formatTimestamp,
  SCHEMA_LIMITS,
} from '../lib/validation';
import {
  subscribeToApplicationHistory,
  updateLoanApplicationReview,
} from '../services/firestoreService';
import { downloadBonafideCertificate } from '../services/storageService';
import { getFriendlyErrorMessage } from '../firebase/config';
import { EligibilityLabel, StatusBadge } from './StatusBadge';
import { ConfirmDialog } from './ConfirmDialog';
import { ApplicationProgressTracker } from './ApplicationProgressTracker';
import { CertificateViewerModal } from './CertificateViewerModal';
import { Button } from './ui';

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
  const [viewerOpen, setViewerOpen] = useState(false);
  const [downloadingCert, setDownloadingCert] = useState(false);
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

  const certificate = application.bonafideCertificate || null;
  const isCertImage =
    certificate?.fileType === 'image/jpeg' || certificate?.fileType === 'image/png';

  const handleDownloadCertificate = async () => {
    if (!certificate || downloadingCert) return;
    setDownloadingCert(true);
    try {
      const outcome = await downloadBonafideCertificate(certificate);
      onNotify(
        'success',
        outcome === 'downloaded' ? 'Download started' : 'Opened certificate',
        certificate.fileName
      );
    } catch (err) {
      onNotify('error', 'Download failed', getFriendlyErrorMessage(err));
    } finally {
      setDownloadingCert(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-detail-title"
      >
        <div className="w-full max-w-4xl max-h-[90vh] m3-modal-panel flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[var(--border-default)] bg-[var(--surface-secondary)] shrink-0">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2
                  id="app-detail-title"
                  className="font-display text-lg font-bold text-[var(--text-primary)]"
                >
                  {application.studentName}
                </h2>
                <StatusBadge status={application.status} />
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                {application.applicationId} · Submitted{' '}
                {application.applicationDate || formatTimestamp(application.createdAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors"
              aria-label="Close application details"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-[var(--surface-primary)]">
            {/* Key metrics strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-[var(--border-default)]">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Requested Amount</p>
                <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)]">
                  {formatCurrency(application.loanAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Annual Family Income</p>
                <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)]">
                  {formatCurrency(application.familyIncome)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Tenure</p>
                <p className="mt-1 font-mono tabular-nums text-lg font-semibold text-[var(--text-primary)]">
                  {application.tenure} yrs
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Eligibility Pre-Check</p>
                <div className="mt-1.5">
                  <EligibilityLabel band={application.eligibilityBand} />
                </div>
              </div>
            </div>

            {/* Progress Tracker */}
            <div className="rounded-2xl bg-[var(--surface-secondary)] border border-[var(--border-default)] p-5">
              <p className="text-xs font-semibold text-[var(--text-secondary)] mb-4">
                Application Progress
              </p>
              <ApplicationProgressTracker status={application.status} />
            </div>

            {/* Academic & Purpose details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 text-sm">
                <h3 className="text-xs font-semibold text-[var(--text-muted)]">
                  Applicant & Course
                </h3>
                <div className="space-y-1">
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
                    <span className="text-[var(--text-secondary)]">Email</span>
                    <span className="text-[var(--text-primary)] font-medium text-right break-all">
                      {application.email}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
                    <span className="text-[var(--text-secondary)]">Institution</span>
                    <span className="text-[var(--text-primary)] font-medium text-right">
                      {application.college}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
                    <span className="text-[var(--text-secondary)]">Course</span>
                    <span className="text-[var(--text-primary)] font-medium text-right">
                      {application.course}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
                    <span className="text-[var(--text-secondary)]">Duration</span>
                    <span className="text-[var(--text-primary)] font-mono tabular-nums font-medium text-right">
                      {application.courseDuration} {application.courseDuration === 1 ? 'year' : 'years'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <span className="text-[var(--text-secondary)]">Benchmark Limit</span>
                    <span
                      className="font-mono tabular-nums font-semibold text-right"
                      style={{ color: 'var(--accent-soft-text)' }}
                    >
                      {formatCurrency(eligibility.estimatedMaxLoan)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                    Purpose of Loan
                  </h3>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed bg-[var(--surface-secondary)] rounded-xl border border-[var(--border-default)] p-4">
                    {application.purpose}
                  </p>
                </div>

                {mode === 'student' && (
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Bank Officer Remarks</span>
                    </h3>
                    <p className="text-sm text-[var(--text-primary)] leading-relaxed bg-[var(--surface-secondary)] rounded-xl border border-[var(--border-default)] p-4">
                      {application.remarks ||
                        'No remarks have been posted yet. Check back as your application moves through review.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bonafide Certificate Section */}
            <div className="pt-5 border-t border-[var(--border-default)]">
              <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-3">
                Bonafide Certificate
              </h3>
              {certificate ? (
                <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--surface-secondary)] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setViewerOpen(true)}
                    aria-label={`View ${certificate.fileName}`}
                    className="w-full sm:w-20 h-24 sm:h-16 rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden shrink-0 flex items-center justify-center group focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  >
                    {isCertImage ? (
                      <img
                        src={certificate.downloadUrl}
                        alt={`Bonafide Certificate for ${application.studentName}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-0.5 text-[var(--semantic-error-text)]">
                        <FileText className="w-6 h-6" aria-hidden="true" />
                        <span className="text-[10px] font-mono font-bold">PDF</span>
                      </div>
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {certificate.fileName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                      {certificate.fileType === 'application/pdf'
                        ? 'PDF Document'
                        : certificate.fileType === 'image/png'
                          ? 'PNG Image'
                          : 'JPEG Image'}{' '}
                      · {formatFileSize(certificate.fileSize)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                      onClick={() => setViewerOpen(true)}
                    >
                      View Certificate
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={downloadingCert}
                      icon={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
                      onClick={() => void handleDownloadCertificate()}
                    >
                      {downloadingCert ? 'Downloading...' : 'Download'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--surface-secondary)] px-4 py-3.5 text-xs text-[var(--text-muted)]">
                  No Bonafide Certificate attached (legacy or sample application).
                </div>
              )}
            </div>

            {/* Officer Review Controls */}
            {mode === 'officer' && (
              <div className="pt-5 border-t border-[var(--border-default)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    Officer Review & Decision
                  </h3>
                  {isTerminal && !isBootstrappedAdmin && (
                    <span className="text-xs text-[var(--text-muted)]">
                      Finalized decisions are locked.
                    </span>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="officer-remarks"
                    className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                  >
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
                    className="m3-input w-full px-3.5 py-2.5 text-sm disabled:opacity-60"
                  />
                  <div className="mt-1 flex justify-end text-xs text-[var(--text-muted)] font-mono tabular-nums">
                    {remarks.length}/{SCHEMA_LIMITS.remarksMax}
                  </div>
                </div>

                {canUpdateStatus && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={saving}
                      onClick={() => void executeUpdate(application.status)}
                    >
                      Save Remarks
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={saving || application.status === LoanStatus.UNDER_REVIEW}
                      icon={<FileSearch className="w-3.5 h-3.5" aria-hidden="true" />}
                      onClick={() =>
                        setPendingAction({
                          newStatus: LoanStatus.UNDER_REVIEW,
                          title: 'Mark application under review?',
                          description: `Move ${application.applicationId} to Under Review and notify the student with your remarks.`,
                          confirmLabel: 'Mark Under Review',
                          variant: 'primary',
                        })
                      }
                    >
                      Mark Under Review
                    </Button>

                    <Button
                      variant="success"
                      size="sm"
                      disabled={saving || application.status === LoanStatus.APPROVED}
                      icon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                      onClick={() =>
                        setPendingAction({
                          newStatus: LoanStatus.APPROVED,
                          title: 'Approve loan application?',
                          description: `Confirm approval of ${formatCurrency(application.loanAmount)} for ${application.studentName} (${application.applicationId}). This updates the student portal immediately.`,
                          confirmLabel: 'Approve',
                          variant: 'success',
                        })
                      }
                    >
                      Approve
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      disabled={saving || application.status === LoanStatus.REJECTED}
                      icon={<XCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                      onClick={() =>
                        setPendingAction({
                          newStatus: LoanStatus.REJECTED,
                          title: 'Reject loan application?',
                          description: `Confirm rejection of ${application.applicationId}. Please include clear remarks so the student understands next steps.`,
                          confirmLabel: 'Reject',
                          variant: 'danger',
                        })
                      }
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Status History Timeline */}
            <div className="pt-5 border-t border-[var(--border-default)]">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)] flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                <span>Application Status History</span>
              </h3>

              {historyLoading ? (
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] py-4">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Loading timeline...</span>
                </div>
              ) : history.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-2">
                  No status history recorded yet.
                </p>
              ) : (
                <ol className="space-y-3">
                  {history.map((entry) => (
                    <li
                      key={entry.historyId}
                      className="flex items-start gap-3 pb-3 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                    >
                      <Clock
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: 'var(--accent)' }}
                        aria-hidden="true"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {entry.previousStatus === 'None'
                              ? 'Pending'
                              : `${entry.previousStatus} → ${entry.newStatus}`}
                          </p>
                          <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
                            {formatTimestamp(entry.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          Updated by {entry.changedByName}
                        </p>
                        {entry.note && (
                          <p className="mt-1.5 text-sm text-[var(--text-primary)] leading-relaxed">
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

          <div className="px-6 py-3.5 border-t border-[var(--border-default)] bg-[var(--surface-secondary)] flex justify-end shrink-0">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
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

      {certificate && (
        <CertificateViewerModal
          open={viewerOpen}
          title={`Bonafide Certificate · ${application.studentName}`}
          url={certificate.downloadUrl}
          fileName={certificate.fileName}
          fileType={certificate.fileType}
          fileSizeLabel={formatFileSize(certificate.fileSize)}
          onClose={() => setViewerOpen(false)}
          onDownload={() => void handleDownloadCertificate()}
          downloading={downloadingCert}
        />
      )}
    </>
  );
};
