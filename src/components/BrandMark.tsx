import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2 sm:gap-2.5 select-none ${className}`}>
      <div className="relative flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl border border-brass-400/35 bg-gradient-to-br from-petrol-800 to-petrol-950 shadow-[0_4px_16px_rgba(4,76,104,0.4)]">
        <svg
          viewBox="0 0 64 64"
          className="h-5 w-5 sm:h-7 sm:w-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 38L31 22L54 38"
            stroke="#F4F1EA"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40 28V20.5H45.5V32"
            stroke="#F4F1EA"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g fill="#D4AF63">
            <rect x="25.5" y="34.5" width="4.5" height="4.5" rx="0.6" />
            <rect x="31.5" y="34.5" width="4.5" height="4.5" rx="0.6" />
            <rect x="25.5" y="40.5" width="4.5" height="4.5" rx="0.6" />
            <rect x="31.5" y="40.5" width="4.5" height="4.5" rx="0.6" />
          </g>
          <path
            d="M25 22L45 42"
            stroke="#D4AF63"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M20.5 18.5C23.5 14.5 28 13 31.5 14.2L26.2 19.5L29 22.3L24 27L18.5 21.5L20.5 18.5Z"
            fill="#F4F1EA"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className="font-crest text-sm sm:text-lg font-bold tracking-[0.16em] sm:tracking-[0.18em] text-alabaster">
          RIMCITY
        </span>
        {!compact && (
          <span className="mt-0.5 sm:mt-1 text-[7.5px] sm:text-[9.5px] font-medium tracking-[0.16em] sm:tracking-[0.24em] text-brass-300/90 uppercase whitespace-nowrap">
            Construction &amp; Developers
          </span>
        )}
      </div>
    </div>
  );
};
