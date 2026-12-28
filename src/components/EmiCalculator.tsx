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

interface EmiCalculatorProps {
  compact?: boolean;
  defaultAmount?: number;
  defaultTenure?: number;
  defaultRate?: number;
}

export const EmiCalculator: React.FC<EmiCalculatorProps> = ({
  compact = false,
  defaultAmount = 1000000,
  defaultTenure = 10,
  defaultRate = 8.5,
}) => {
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

  return (
    <div className={`grid gap-6 ${compact ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'}`}>
      {/* Inputs */}
      <form
        onSubmit={handleCalculate}
        className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between"
        noValidate
      >
        <div>
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy-900 leading-tight">EMI Calculator</h3>
                <p className="text-xs text-slate-500">Standard reducing-balance formula</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-navy-900 rounded-md hover:bg-slate-100 transition-colors"
              aria-label="Reset calculator values"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="emi-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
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
                className="mt-2 w-full accent-teal-700 cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="emi-rate" className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
              <p className="mt-1 text-xs text-slate-500">Supports 0% interest-subsidy education loans.</p>
            </div>

            <div>
              <label htmlFor="emi-tenure" className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>
          </div>

          {validationError && (
            <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="mt-6 w-full py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          Calculate EMI
        </button>
      </form>

      {/* Output & Chart */}
      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 flex flex-col">
        {result ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-6 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-slate-500">Estimated Monthly EMI</p>
                <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-navy-900">
                  {formatCurrency(result.monthlyEmi)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {Math.round(result.tenureYears * 12)} monthly installments
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Interest</p>
                <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-teal-700">
                  {formatCurrency(result.totalInterest)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {result.annualRate === 0 ? 'Zero-interest plan' : `${interestShare}% of total repayment`}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Repayment</p>
                <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-navy-900">
                  {formatCurrency(result.totalPayment)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Principal {principalShare}% · Interest {interestShare}%
                </p>
              </div>
            </div>

            {/* Visual split bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                <span>Principal ({formatCurrency(result.principal)})</span>
                <span>Interest ({formatCurrency(result.totalInterest)})</span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden bg-slate-100 flex">
                <div
                  className="bg-navy-900 h-full transition-all duration-300"
                  style={{ width: `${principalShare}%` }}
                />
                <div
                  className="bg-teal-600 h-full transition-all duration-300"
                  style={{ width: `${interestShare}%` }}
                />
              </div>
            </div>

            {/* Yearly principal vs interest chart */}
            <div className="mt-6 flex-1 min-h-[240px]">
              <p className="text-xs font-semibold text-slate-700 mb-3">
                Yearly Repayment Breakdown
              </p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={result.schedule}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tickFormatter={(v) => `Y${v}`}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactCurrency(Number(v))}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      width={72}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      labelFormatter={(label) => `Year ${label}`}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <Bar
                      dataKey="principalPaid"
                      name="Principal"
                      stackId="a"
                      fill="#0B1F3A"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="interestPaid"
                      name="Interest"
                      stackId="a"
                      fill="#0D9488"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Figures are illustrative estimates using monthly compounding. Actual bank EMI may vary with moratorium schedules, processing fees, or floating interest resets.
            </p>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-12">
            Enter valid loan parameters and click Calculate EMI to see repayment details.
          </div>
        )}
      </div>
    </div>
  );
};
