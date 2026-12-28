import React from 'react';
import { Loader2 } from 'lucide-react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...rest
}) => {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-6 sm:p-8'
          : 'p-5 sm:p-6';

  return (
    <div
      className={`m3-card ${interactive ? 'm3-card-interactive' : ''} ${padClass} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs min-h-[40px] sm:min-h-[36px]'
      : size === 'lg'
        ? 'px-6 py-3 text-sm min-h-[48px]'
        : 'px-4 py-2.5 text-sm min-h-[48px] sm:min-h-[40px]';

  const variantClass =
    variant === 'primary'
      ? 'm3-btn-primary font-semibold'
      : variant === 'secondary'
        ? 'm3-btn-secondary font-medium'
        : variant === 'danger'
          ? 'bg-[#EF4444] hover:bg-[#DC2626] text-white rounded-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#EF4444] focus-visible:outline-offset-2'
          : variant === 'success'
            ? 'bg-[#15803D] hover:bg-[#166534] text-white rounded-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#22C55E] focus-visible:outline-offset-2'
            : 'bg-transparent hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl font-medium transition-colors';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-55 disabled:cursor-not-allowed ${sizeClass} ${variantClass} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
};

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  mono?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  error,
  hint,
  mono = false,
  id,
  className = '',
  required,
  ...rest
}) => (
  <div>
    {label && (
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
      >
        {label} {required && <span className="text-[#EF4444]">*</span>}
      </label>
    )}
    <input
      id={id}
      required={required}
      className={`m3-input w-full px-3.5 py-2.5 min-h-[48px] sm:min-h-[42px] text-sm ${
        mono ? 'font-mono tabular-nums' : ''
      } ${error ? 'border-[#EF4444] focus:border-[#EF4444]' : ''} ${className}`}
      {...rest}
    />
    {error ? (
      <p className="mt-1 text-xs text-[var(--semantic-error-text)]">{error}</p>
    ) : hint ? (
      <p className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>
    ) : null}
  </div>
);

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-4 w-full' }) => (
  <div
    className={`animate-pulse rounded-lg bg-[var(--surface-secondary)] ${className}`}
    aria-hidden="true"
  />
);

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="m3-card p-8 sm:p-12 text-center">
    <div className="w-12 h-12 rounded-2xl bg-[var(--surface-secondary)] text-[var(--text-muted)] flex items-center justify-center mx-auto mb-4">
      {icon}
    </div>
    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{title}</h3>
    <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
      {description}
    </p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  actions,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="min-w-0">
      <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[var(--text-primary)] tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)]"
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-[32px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              active
                ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-default)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
