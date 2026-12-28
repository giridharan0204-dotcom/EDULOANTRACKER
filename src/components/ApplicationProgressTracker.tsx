import React from 'react';
import { Check, Clock, FileSearch, X } from 'lucide-react';
import { LoanStatus } from '../types';

interface ApplicationProgressTrackerProps {
  status: LoanStatus;
  compact?: boolean;
}

export const ApplicationProgressTracker: React.FC<ApplicationProgressTrackerProps> = ({
  status,
  compact = false,
}) => {
  const isPending = status === LoanStatus.PENDING;
  const isUnderReview = status === LoanStatus.UNDER_REVIEW;
  const isApproved = status === LoanStatus.APPROVED;
  const isRejected = status === LoanStatus.REJECTED;

  const currentStep = isPending ? 1 : isUnderReview ? 2 : 3;

  const steps = [
    {
      id: 1,
      label: 'Submitted',
      sublabel: 'Initial Pending queue',
      state: currentStep > 1 ? 'complete' : 'active',
    },
    {
      id: 2,
      label: 'Under Review',
      sublabel: 'Officer verification',
      state: currentStep > 2 ? 'complete' : currentStep === 2 ? 'active' : 'upcoming',
    },
    {
      id: 3,
      label: isRejected ? 'Rejected' : isApproved ? 'Approved' : 'Decision',
      sublabel: isRejected
        ? 'See officer remarks'
        : isApproved
          ? 'Loan approved'
          : 'Final bank decision',
      state: isRejected ? 'rejected' : isApproved ? 'approved' : 'upcoming',
    },
  ] as const;

  const line1Filled = currentStep >= 2;
  const line2Filled = currentStep >= 3;

  return (
    <div className="w-full" aria-label={`Application status: ${status}`}>
      <div className="flex items-start">
        {steps.map((step, index) => {
          const isComplete = step.state === 'complete';
          const isApprovedStep = step.state === 'approved';
          const isRejectedStep = step.state === 'rejected';
          const isActive = step.state === 'active';

          const circleStyle: React.CSSProperties = isApprovedStep
            ? {
                backgroundColor: '#22C55E',
                borderColor: '#22C55E',
                color: '#FFFFFF',
              }
            : isRejectedStep
              ? {
                  backgroundColor: '#EF4444',
                  borderColor: '#EF4444',
                  color: '#FFFFFF',
                }
              : isComplete
                ? {
                    backgroundColor: 'var(--accent)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }
                : isActive
                  ? {
                      backgroundColor: 'var(--accent)',
                      borderColor: 'var(--accent)',
                      color: 'var(--accent-contrast)',
                      boxShadow: '0 0 0 4px var(--accent-soft)',
                    }
                  : {
                      backgroundColor: 'var(--bg-primary)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-muted)',
                    };

          const labelColor = isApprovedStep
            ? 'var(--semantic-success-text)'
            : isRejectedStep
              ? 'var(--semantic-error-text)'
              : isComplete || isActive
                ? 'var(--text-primary)'
                : 'var(--text-muted)';

          const lineFilled = index === 0 ? line1Filled : line2Filled;
          const lineBg =
            index === 1 && isRejected
              ? '#EF4444'
              : index === 1 && isApproved
                ? '#22C55E'
                : lineFilled
                  ? 'var(--accent)'
                  : 'transparent';

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center text-center min-w-[72px] sm:min-w-[100px]">
                <div
                  className={`${
                    compact ? 'w-7 h-7' : 'w-8 h-8'
                  } rounded-full border flex items-center justify-center transition-colors shrink-0`}
                  style={circleStyle}
                >
                  {isApprovedStep || isComplete ? (
                    <Check className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
                  ) : isRejectedStep ? (
                    <X className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
                  ) : step.id === 2 ? (
                    <FileSearch className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
                  ) : (
                    <Clock className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} aria-hidden="true" />
                  )}
                </div>
                <p
                  className={`mt-2 ${compact ? 'text-[11px]' : 'text-xs'} font-semibold leading-tight whitespace-nowrap`}
                  style={{ color: labelColor }}
                >
                  {step.label}
                </p>
                {!compact && (
                  <p className="mt-0.5 text-[11px] text-[var(--text-muted)] hidden sm:block whitespace-nowrap">
                    {step.sublabel}
                  </p>
                )}
              </div>

              {index < steps.length - 1 && (
                <div className={`flex-1 ${compact ? 'mt-3.5' : 'mt-4'} px-1 sm:px-2`}>
                  <div className="h-[2px] w-full rounded-full bg-[var(--border-default)] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: lineFilled ? '100%' : '0%',
                        backgroundColor: lineBg,
                      }}
                    />
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
