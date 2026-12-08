import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brass-400/35 bg-gradient-to-br from-petrol-800 to-petrol-950 shadow-[0_6px_24px_rgba(4,76,104,0.45)]">
        <svg
          viewBox="0 0 64 64"
          className="h-8 w-8"
          fill="none"
          aria-hidden="true"
        >
          {/* Roof silhouette */}
          <path
            d="M10 38L31 22L54 38"
            stroke="#F4F1EA"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Chimney */}
          <path
            d="M40 28V20.5H45.5V32"
            stroke="#F4F1EA"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 4-Pane Window */}
          <g fill="#D4AF63">
            <rect x="25.5" y="34.5" width="4.5" height="4.5" rx="0.6" />
            <rect x="31.5" y="34.5" width="4.5" height="4.5" rx="0.6" />
            <rect x="25.5" y="40.5" width="4.5" height="4.5" rx="0.6" />
            <rect x="31.5" y="40.5" width="4.5" height="4.5" rx="0.6" />
          </g>
          {/* Hammer handle */}
          <path
            d="M25 22L45 42"
            stroke="#D4AF63"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {/* Hammer head */}
          <path
            d="M20.5 18.5C23.5 14.5 28 13 31.5 14.2L26.2 19.5L29 22.3L24 27L18.5 21.5L20.5 18.5Z"
            fill="#F4F1EA"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className="font-crest text-lg sm:text-xl font-bold tracking-[0.18em] text-alabaster">
          RIMCITY
        </span>
        {!compact && (
          <span className="mt-1 text-[9px] sm:text-[10px] font-medium tracking-[0.26em] text-brass-300/90 uppercase">
            Construction &amp; Developers
          </span>
        )}
      </div>
    </div>
  );
};
