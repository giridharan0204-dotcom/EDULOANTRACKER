import React from 'react';

interface EduFinLogoProps {
  variant?: 'dark' | 'light';
  showText?: boolean;
  className?: string;
}

export const EduFinLogo: React.FC<EduFinLogoProps> = ({
  variant = 'dark',
  showText = true,
  className = '',
}) => {
  const isLight = variant === 'light';
  const gradId = isLight ? 'edufin-grad-light' : 'edufin-grad-dark';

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
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            {isLight ? (
              <>
                <stop offset="0%" stopColor="#14B8A6" />
                <stop offset="100%" stopColor="#0F766E" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#0B1F3A" />
                <stop offset="100%" stopColor="#0F4C5C" />
              </>
            )}
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill={`url(#${gradId})`} />
        <path
          d="M16 7.2L6.8 11.8L16 16.4L25.2 11.8L16 7.2Z"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M10.6 14V20C10.6 21.6 13.02 23 16 23C18.98 23 21.4 21.6 21.4 20V14"
          stroke={isLight ? '#CCFBF1' : '#5EEAD4'}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25.2 12V19.4"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          className={`font-display text-lg font-bold tracking-tight whitespace-nowrap ${
            isLight ? 'text-white' : 'text-navy-900'
          }`}
        >
          EduFin
        </span>
      )}
    </span>
  );
};
