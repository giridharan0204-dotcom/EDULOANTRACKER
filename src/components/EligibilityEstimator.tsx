import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { EligibilityBand, type EligibilityResult } from '../types';
import { estimateLoanEligibility, formatCurrency, SCHEMA_LIMITS } from '../lib/validation';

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

  const bandColors =
    result.band === EligibilityBand.STRONG
      ? {
          surface: 'bg-emerald-50 border-emerald-200',
          title: 'text-emerald-900',
          icon: 'text-emerald-700',
          IconComp: CheckCircle2,
        }
      : result.band === EligibilityBand.MODERATE
        ? {
            surface: 'bg-amber-50 border-amber-200',
            title: 'text-amber-900',
            icon: 'text-amber-700',
            IconComp: Info,
          }
        : {
            surface: 'bg-slate-100 border-slate-300',
            title: 'text-slate-900',
            icon: 'text-slate-700',
            IconComp: ShieldAlert,
          };

  const BandIcon = bandColors.IconComp;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleCheck}
        className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between"
        noValidate
      >
        <div>
          <h3 className="text-base font-bold text-navy-900">Eligibility Estimator</h3>
          <p className="mt-1 text-xs text-slate-500">
            Rule-based educational financing pre-check based on family income, requested amount, and course duration.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="elig-income" className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="elig-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="elig-duration" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Course Duration (Years)
              </label>
              <select
                id="elig-duration"
                value={courseDuration}
                onChange={(e) => setCourseDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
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
            <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="mt-6 w-full py-2.5 px-4 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          Check Eligibility
        </button>
      </form>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
        <div>
          <div className={`p-5 rounded-lg border ${bandColors.surface}`}>
            <div className="flex items-start gap-3">
              <BandIcon className={`w-5 h-5 shrink-0 mt-0.5 ${bandColors.icon}`} aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-600">Illustrative Eligibility Result</p>
                <h4 className={`text-xl font-bold mt-0.5 ${bandColors.title}`}>
                  {result.band}
                </h4>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">{result.summary}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Indicative Financing Benchmark</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-navy-900">
                {formatCurrency(result.estimatedMaxLoan)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Loan-to-Annual-Income Ratio</p>
              <p className="mt-1 font-mono tabular-nums text-xl font-semibold text-navy-900">
                {Number(familyIncome) > 0 ? `${result.loanToIncomeRatio.toFixed(2)}×` : 'N/A'}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-700 mb-2">How this estimate is calculated</p>
            <ul className="space-y-2">
              {result.explanation.map((line, idx) => (
                <li key={idx} className="text-sm text-slate-600 leading-relaxed flex items-start gap-2">
                  <span className="text-teal-700 font-semibold mt-0.5">·</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-500 leading-relaxed max-w-md">
            This result is an illustrative estimate only and does not constitute an official bank approval or credit decision.
          </p>
          {onApplyPrefill && (
            <button
              type="button"
              onClick={() =>
                onApplyPrefill({
                  familyIncome,
                  loanAmount,
                  courseDuration,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
