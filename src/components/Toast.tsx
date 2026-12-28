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

        const containerStyle = isSuccess
          ? 'bg-white border-emerald-200 text-slate-900'
          : isError
            ? 'bg-white border-rose-200 text-slate-900'
            : 'bg-white border-slate-200 text-slate-900';

        const iconStyle = isSuccess
          ? 'text-emerald-600'
          : isError
            ? 'text-rose-600'
            : 'text-teal-700';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg transition-all duration-200 ${containerStyle}`}
            role="status"
          >
            {isSuccess ? (
              <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${iconStyle}`} aria-hidden="true" />
            ) : isError ? (
              <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${iconStyle}`} aria-hidden="true" />
            ) : (
              <Info className={`w-5 h-5 shrink-0 mt-0.5 ${iconStyle}`} aria-hidden="true" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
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
