import React from 'react';

interface EduFinLogoProps {
  variant?: 'auto' | 'dark' | 'light';
  showText?: boolean;
  className?: string;
}

export const EduFinLogo: React.FC<EduFinLogoProps> = ({
  variant = 'auto',
  showText = true,
  className = '',
}) => {
  const textClass =
    variant === 'light'
      ? 'text-white'
      : variant === 'dark'
        ? 'text-[#18181B]'
        : 'text-[var(--text-primary)]';

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="10"
          style={{ fill: 'var(--accent)' }}
        />
        <path
          d="M16 7.4L7 12L16 16.6L25 12L16 7.4Z"
          stroke="var(--accent-contrast)"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M10.8 14.2V20C10.8 21.55 13.12 22.9 16 22.9C18.88 22.9 21.2 21.55 21.2 20V14.2"
          stroke="var(--accent-contrast)"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.88"
        />
        <path
          d="M25 12.2V19.4"
          stroke="var(--accent-contrast)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          className={`font-display text-lg font-bold tracking-tight whitespace-nowrap ${textClass}`}
        >
          EduFin
        </span>
      )}
    </span>
  );
};
