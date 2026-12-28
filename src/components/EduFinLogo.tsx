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

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={isLight ? '#0D9488' : '#0B1F3A'}
        />
        <path
          d="M16 7L6.5 11.75L16 16.5L25.5 11.75L16 7Z"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 14V20.2C10.5 21.8 12.96 23.2 16 23.2C19.04 23.2 21.5 21.8 21.5 20.2V14"
          stroke={isLight ? '#E6FFFA' : '#2DD4BF'}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25.5 12V19.5"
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
