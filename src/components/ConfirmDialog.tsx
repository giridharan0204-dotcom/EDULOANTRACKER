import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { Button } from './ui';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger' | 'success';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  const iconStyle: React.CSSProperties =
    variant === 'danger'
      ? {
          backgroundColor: 'var(--semantic-error-soft)',
          color: 'var(--semantic-error-text)',
          borderColor: 'var(--semantic-error-border)',
        }
      : variant === 'success'
        ? {
            backgroundColor: 'var(--semantic-success-soft)',
            color: 'var(--semantic-success-text)',
            borderColor: 'var(--semantic-success-border)',
          }
        : {
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent-soft-text)',
            borderColor: 'var(--accent-border)',
          };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md m3-modal-panel overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 pb-5">
          <div className="flex items-start gap-3.5">
            <div
              className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
              style={iconStyle}
            >
              {variant === 'success' ? (
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3
                id="confirm-dialog-title"
                className="font-display text-base font-bold text-[var(--text-primary)] leading-snug"
              >
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[var(--surface-secondary)] border-t border-[var(--border-default)]">
          <Button variant="secondary" size="sm" disabled={loading} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : variant === 'success' ? 'success' : 'primary'}
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
