import React from 'react';
import { CheckCircle2, Clock, FileSearch, XCircle } from 'lucide-react';
import { EligibilityBand, LoanStatus } from '../types';

interface StatusBadgeProps {
  status: LoanStatus;
  compact?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  switch (status) {
    case LoanStatus.APPROVED:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
            compact
              ? 'text-xs'
              : 'text-xs px-2.5 py-1 rounded-lg border shadow-[0_1px_2px_rgba(5,150,105,0.08)]'
          } text-emerald-800 bg-emerald-50 border-emerald-200`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Approved</span>
        </span>
      );
    case LoanStatus.REJECTED:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
            compact
              ? 'text-xs'
              : 'text-xs px-2.5 py-1 rounded-lg border shadow-[0_1px_2px_rgba(225,29,72,0.08)]'
          } text-rose-800 bg-rose-50 border-rose-200`}
        >
          <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Rejected</span>
        </span>
      );
    case LoanStatus.UNDER_REVIEW:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
            compact
              ? 'text-xs'
              : 'text-xs px-2.5 py-1 rounded-lg border shadow-[0_1px_2px_rgba(217,119,6,0.08)]'
          } text-amber-800 bg-amber-50 border-amber-200`}
        >
          <FileSearch className="w-3.5 h-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span>Under Review</span>
        </span>
      );
    case LoanStatus.PENDING:
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
            compact
              ? 'text-xs'
              : 'text-xs px-2.5 py-1 rounded-lg border shadow-[0_1px_2px_rgba(2,132,199,0.08)]'
          } text-sky-800 bg-sky-50 border-sky-200`}
        >
          <Clock className="w-3.5 h-3.5 shrink-0 text-sky-600" aria-hidden="true" />
          <span>Pending</span>
        </span>
      );
  }
};

interface EligibilityLabelProps {
  band: EligibilityBand;
}

export const EligibilityLabel: React.FC<EligibilityLabelProps> = ({ band }) => {
  const colorClass =
    band === EligibilityBand.STRONG
      ? 'text-teal-700'
      : band === EligibilityBand.MODERATE
        ? 'text-amber-700'
        : 'text-slate-600';

  return <span className={`text-xs font-semibold whitespace-nowrap ${colorClass}`}>{band}</span>;
};
