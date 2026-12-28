import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Calculator, RotateCcw } from 'lucide-react';
import { calculateLoanEmi, formatCompactCurrency, formatCurrency } from '../lib/validation';
import { useTheme } from '../context/ThemeContext';
import { Button, Card } from './ui';

interface EmiCalculatorProps {
  compact?: boolean;
  defaultAmount?: number;
  defaultTenure?: number;
  defaultRate?: number;
}

export const EmiCalculator: React.FC<EmiCalculatorProps> = ({
  defaultAmount = 1000000,
  defaultTenure = 10,
  defaultRate = 8.5,
}) => {
  const { resolvedTheme, accentPreset } = useTheme();
  const [loanAmount, setLoanAmount] = useState(String(defaultAmount));
  const [interestRate, setInterestRate] = useState(String(defaultRate));
  const [tenureYears, setTenureYears] = useState(String(defaultTenure));
  const [submittedState, setSubmittedState] = useState({
    amount: defaultAmount,
    rate: defaultRate,
    tenure: defaultTenure,
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const calculation = useMemo(() => {
    return calculateLoanEmi(
      submittedState.amount,
      submittedState.rate,
      submittedState.tenure
    );
  }, [submittedState]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(loanAmount);
    const rateNum = Number(interestRate);
    const tenureNum = Number(tenureYears);

    const check = calculateLoanEmi(amountNum, rateNum, tenureNum);
    if (!check.valid) {
      setValidationError(check.error || 'Enter valid numeric values.');
      return;
    }

    setValidationError(null);
    setSubmittedState({
      amount: amountNum,
      rate: rateNum,
      tenure: tenureNum,
    });
  };

  const handleReset = () => {
    setLoanAmount(String(defaultAmount));
    setInterestRate(String(defaultRate));
    setTenureYears(String(defaultTenure));
    setSubmittedState({
      amount: defaultAmount,
      rate: defaultRate,
      tenure: defaultTenure,
    });
    setValidationError(null);
  };

  const result = calculation.valid ? calculation.result : null;
  const interestShare =
    result && result.totalPayment > 0
      ? Math.round((result.totalInterest / result.totalPayment) * 100)
      : 0;
  const principalShare = 100 - interestShare;

  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? '#303036' : '#E4E4E7';
  const tickColor = isDark ? '#A1A1AA' : '#52525B';
  const principalColor = isDark ? '#E4E4E7' : '#18181B';
  const interestColor = isDark ? accentPreset.dark.accent : accentPreset.light.accent;
  const tooltipBg = isDark ? '#27272A' : '#FFFFFF';
  const tooltipText = isDark ? '#F4F4F5' : '#18181B';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Inputs */}
      <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
        <form onSubmit={handleCalculate} className="flex flex-col justify-between h-full" noValidate>
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-soft-text)',
                  }}
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)] leading-tight">
                    EMI Calculator
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">Standard reducing-balance formula</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--surface-secondary)] transition-colors"
                aria-label="Reset calculator values"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="emi-amount"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Loan Amount (₹)
                </label>
                <input
                  id="emi-amount"
                  type="number"
                  min={1000}
                  max={50000000}
                  step={10000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  className="m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-mono tabular-nums"
                />
                <input
                  type="range"
                  min={50000}
                  max={5000000}
                  step={25000}
                  value={Math.min(5000000, Math.max(50000, Number(loanAmount) || 50000))}
                  onChange={(e) => {
                    setLoanAmount(e.target.value);
                    const num = Number(e.target.value);
                    if (calculateLoanEmi(num, Number(interestRate), Number(tenureYears)).valid) {
                      setSubmittedState((s) => ({ ...s, amount: num }));
                      setValidationError(null);
                    }
                  }}
                  aria-label="Adjust loan amount"
                  className="mt-2.5 w-full cursor-pointer"
                  style={{ accentColor: 'var(--accent)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="emi-rate"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Annual Interest Rate (%)
                </label>
                <input
                  id="emi-rate"
                  type="number"
                  min={0}
                  max={50}
                  step={0.1}
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  className="m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-mono tabular-nums"
                />
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Supports 0% interest-subsidy education loans.
                </p>
              </div>

              <div>
                <label
                  htmlFor="emi-tenure"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Repayment Tenure (Years)
                </label>
                <input
                  id="emi-tenure"
                  type="number"
                  min={0.5}
                  max={30}
                  step={0.5}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(e.target.value)}
                  className="m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            {validationError && (
              <div
                className="mt-4 flex items-start gap-2 p-3 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--semantic-error-soft)',
                  borderColor: 'var(--semantic-error-border)',
                  color: 'var(--semantic-error-text)',
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" className="mt-6 w-full">
            Calculate EMI
          </Button>
        </form>
      </Card>

      {/* Output & Chart */}
      <Card padding="md" className="lg:col-span-7 flex flex-col">
        {result ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-6 border-b border-[var(--border-default)]">
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Estimated Monthly EMI</p>
                <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[var(--text-primary)]">
                  {formatCurrency(result.monthlyEmi)}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {Math.round(result.tenureYears * 12)} monthly installments
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Total Interest</p>
                <p
                  className="mt-1 font-mono tabular-nums text-2xl font-semibold"
                  style={{ color: 'var(--accent-soft-text)' }}
                >
                  {formatCurrency(result.totalInterest)}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {result.annualRate === 0
                    ? 'Zero-interest plan'
                    : `${interestShare}% of total repayment`}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">Total Repayment</p>
                <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[var(--text-primary)]">
                  {formatCurrency(result.totalPayment)}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Principal {principalShare}% · Interest {interestShare}%
                </p>
              </div>
            </div>

            {/* Visual split bar */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)] mb-2 font-mono tabular-nums">
                <span>Principal ({formatCurrency(result.principal)})</span>
                <span>Interest ({formatCurrency(result.totalInterest)})</span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden bg-[var(--surface-secondary)] flex">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${principalShare}%`, backgroundColor: principalColor }}
                />
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${interestShare}%`, backgroundColor: interestColor }}
                />
              </div>
            </div>

            {/* Yearly principal vs interest chart */}
            <div className="mt-6 flex-1 min-h-[240px]">
              <p className="text-xs font-semibold text-[var(--text-secondary)] mb-3">
                Yearly Repayment Breakdown
              </p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={result.schedule}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="year"
                      tickFormatter={(v) => `Y${v}`}
                      tick={{ fontSize: 11, fill: tickColor }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactCurrency(Number(v))}
                      tick={{ fontSize: 11, fill: tickColor }}
                      axisLine={false}
                      tickLine={false}
                      width={72}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      labelFormatter={(label) => `Year ${label}`}
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: gridColor,
                        color: tooltipText,
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: tooltipText }}
                      labelStyle={{ color: tickColor, fontWeight: 600 }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px', color: tickColor }} />
                    <Bar
                      dataKey="principalPaid"
                      name="Principal"
                      stackId="a"
                      fill={principalColor}
                    />
                    <Bar
                      dataKey="interestPaid"
                      name="Interest"
                      stackId="a"
                      fill={interestColor}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <p className="mt-4 text-xs text-[var(--text-muted)]">
              Figures are illustrative estimates using monthly compounding. Actual bank EMI may vary with moratorium schedules, processing fees, or floating interest resets.
            </p>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-[var(--text-muted)] py-12">
            Enter valid loan parameters and click Calculate EMI to see repayment details.
          </div>
        )}
      </Card>
    </div>
  );
};
