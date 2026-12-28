import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 w-full max-w-sm px-4 sm:px-0 pointer-events-none"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        const accentColor = isSuccess
          ? '#22C55E'
          : isError
            ? '#EF4444'
            : '#3B82F6';

        const borderColor = isSuccess
          ? 'var(--semantic-success-border)'
          : isError
            ? 'var(--semantic-error-border)'
            : 'var(--border-default)';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border transition-all duration-200"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor,
              boxShadow: 'var(--shadow-elevated)',
            }}
            role="status"
          >
            {isSuccess ? (
              <CheckCircle2
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: accentColor }}
                aria-hidden="true"
              />
            ) : isError ? (
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: accentColor }}
                aria-hidden="true"
              />
            ) : (
              <Info
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: accentColor }}
                aria-hidden="true"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
