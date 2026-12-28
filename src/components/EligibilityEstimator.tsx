import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { EligibilityBand, type EligibilityResult } from '../types';
import { estimateLoanEligibility, formatCurrency, SCHEMA_LIMITS } from '../lib/validation';
import { Button, Card } from './ui';

interface EligibilityEstimatorProps {
  onApplyPrefill?: (prefill: {
    familyIncome: string;
    loanAmount: string;
    courseDuration: string;
  }) => void;
}

export const EligibilityEstimator: React.FC<EligibilityEstimatorProps> = ({
  onApplyPrefill,
}) => {
  const [familyIncome, setFamilyIncome] = useState('800000');
  const [loanAmount, setLoanAmount] = useState('1200000');
  const [courseDuration, setCourseDuration] = useState('4');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EligibilityResult>(() =>
    estimateLoanEligibility(800000, 1200000, 4)
  );

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const incomeNum = Number(familyIncome);
    const loanNum = Number(loanAmount);
    const durationNum = Number(courseDuration);

    if (
      familyIncome.trim() === '' ||
      Number.isNaN(incomeNum) ||
      incomeNum < 0 ||
      incomeNum > SCHEMA_LIMITS.familyIncomeMax
    ) {
      setError('Enter a valid annual family income (₹0 or above).');
      return;
    }
    if (
      loanAmount.trim() === '' ||
      Number.isNaN(loanNum) ||
      loanNum < SCHEMA_LIMITS.loanAmountMin ||
      loanNum > SCHEMA_LIMITS.loanAmountMax
    ) {
      setError('Enter a requested loan amount between ₹1,000 and ₹5,00,00,000.');
      return;
    }
    if (
      courseDuration.trim() === '' ||
      Number.isNaN(durationNum) ||
      durationNum < SCHEMA_LIMITS.courseDurationMin ||
      durationNum > SCHEMA_LIMITS.courseDurationMax
    ) {
      setError('Enter a course duration between 1 and 10 years.');
      return;
    }

    setError(null);
    setResult(estimateLoanEligibility(incomeNum, loanNum, durationNum));
  };

  const bandStyle =
    result.band === EligibilityBand.STRONG
      ? {
          bg: 'var(--semantic-success-soft)',
          border: 'var(--semantic-success-border)',
          title: 'var(--semantic-success-text)',
          IconComp: CheckCircle2,
        }
      : result.band === EligibilityBand.MODERATE
        ? {
            bg: 'var(--semantic-warning-soft)',
            border: 'var(--semantic-warning-border)',
            title: 'var(--semantic-warning-text)',
            IconComp: Info,
          }
        : {
            bg: 'var(--surface-secondary)',
            border: 'var(--border-default)',
            title: 'var(--text-primary)',
            IconComp: ShieldAlert,
          };

  const BandIcon = bandStyle.IconComp;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
        <form onSubmit={handleCheck} className="flex flex-col justify-between h-full" noValidate>
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Eligibility Estimator
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Rule-based educational financing pre-check based on family income, requested amount, and course duration.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="elig-income"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Annual Family Income (₹)
                </label>
                <input
                  id="elig-income"
                  type="number"
                  min={0}
                  max={SCHEMA_LIMITS.familyIncomeMax}
                  step={25000}
                  value={familyIncome}
                  onChange={(e) => setFamilyIncome(e.target.value)}
                  className="m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-mono tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="elig-amount"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Requested Loan Amount (₹)
                </label>
                <input
                  id="elig-amount"
                  type="number"
                  min={SCHEMA_LIMITS.loanAmountMin}
                  max={SCHEMA_LIMITS.loanAmountMax}
                  step={25000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-mono tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="elig-duration"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Course Duration (Years)
                </label>
                <select
                  id="elig-duration"
                  value={courseDuration}
                  onChange={(e) => setCourseDuration(e.target.value)}
                  className="m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm"
                >
                  {[1, 2, 3, 4, 5, 6].map((yr) => (
                    <option key={yr} value={yr}>
                      {yr} {yr === 1 ? 'year' : 'years'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div
                className="mt-4 flex items-start gap-2 p-3 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--semantic-error-soft)',
                  borderColor: 'var(--semantic-error-border)',
                  color: 'var(--semantic-error-text)',
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" className="mt-6 w-full">
            Check Eligibility
          </Button>
        </form>
      </Card>

      <Card padding="md" className="lg:col-span-7 flex flex-col justify-between">
        <div>
          <div
            className="p-5 rounded-xl border"
            style={{
              backgroundColor: bandStyle.bg,
              borderColor: bandStyle.border,
            }}
          >
            <div className="flex items-start gap-3">
              <BandIcon
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: bandStyle.title }}
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  Illustrative Eligibility Result
                </p>
                <h4
                  className="font-display text-xl font-bold mt-0.5"
                  style={{ color: bandStyle.title }}
                >
                  {result.band}
                </h4>
                <p className="mt-1.5 text-sm text-[var(--text-primary)] leading-relaxed">
                  {result.summary}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[var(--border-default)]">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Indicative Financing Benchmark</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-[var(--text-primary)]">
                {formatCurrency(result.estimatedMaxLoan)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Loan-to-Annual-Income Ratio</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-[var(--text-primary)]">
                {Number(familyIncome) > 0 ? `${result.loanToIncomeRatio.toFixed(2)}×` : 'N/A'}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">
              How this estimate is calculated
            </p>
            <ul className="space-y-2">
              {result.explanation.map((line, idx) => (
                <li
                  key={idx}
                  className="text-sm text-[var(--text-secondary)] leading-relaxed flex items-start gap-2"
                >
                  <span style={{ color: 'var(--accent)' }} className="font-semibold mt-0.5">
                    ·
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-md">
            This result is an illustrative estimate only and does not constitute an official bank approval or credit decision.
          </p>
          {onApplyPrefill && (
            <Button
              size="sm"
              variant="primary"
              onClick={() =>
                onApplyPrefill({
                  familyIncome,
                  loanAmount,
                  courseDuration,
                })
              }
            >
              <span>Apply Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
