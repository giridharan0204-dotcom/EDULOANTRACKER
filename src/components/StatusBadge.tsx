import React from 'react';
import { CheckCircle2, Clock, FileSearch, XCircle } from 'lucide-react';
import { EligibilityBand, LoanStatus } from '../types';

interface StatusBadgeProps {
  status: LoanStatus;
  compact?: boolean;
}

/**
 * Semantic status indicator using fixed semantic palette (#22C55E / #F59E0B / #EF4444 / #3B82F6)
 * independent of the user's selected accent color, always pairing icon + text label.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  const config = (() => {
    switch (status) {
      case LoanStatus.APPROVED:
        return {
          label: 'Approved',
          Icon: CheckCircle2,
          color: 'var(--semantic-success-text)',
          bg: 'var(--semantic-success-soft)',
          border: 'var(--semantic-success-border)',
        };
      case LoanStatus.REJECTED:
        return {
          label: 'Rejected',
          Icon: XCircle,
          color: 'var(--semantic-error-text)',
          bg: 'var(--semantic-error-soft)',
          border: 'var(--semantic-error-border)',
        };
      case LoanStatus.UNDER_REVIEW:
        return {
          label: 'Under Review',
          Icon: FileSearch,
          color: 'var(--semantic-warning-text)',
          bg: 'var(--semantic-warning-soft)',
          border: 'var(--semantic-warning-border)',
        };
      case LoanStatus.PENDING:
      default:
        return {
          label: 'Pending',
          Icon: Clock,
          color: 'var(--semantic-info-text)',
          bg: 'var(--semantic-info-soft)',
          border: 'var(--semantic-info-border)',
        };
    }
  })();

  const Icon = config.Icon;

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap"
        style={{ color: config.color }}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{config.label}</span>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap px-2.5 py-1 rounded-lg border"
      style={{
        color: config.color,
        backgroundColor: config.bg,
        borderColor: config.border,
      }}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
};

interface EligibilityLabelProps {
  band: EligibilityBand;
}

export const EligibilityLabel: React.FC<EligibilityLabelProps> = ({ band }) => {
  const color =
    band === EligibilityBand.STRONG
      ? 'var(--semantic-success-text)'
      : band === EligibilityBand.MODERATE
        ? 'var(--semantic-warning-text)'
        : 'var(--text-secondary)';

  return (
    <span className="text-xs font-semibold whitespace-nowrap" style={{ color }}>
      {band}
    </span>
  );
};
