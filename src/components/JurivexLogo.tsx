import React from 'react';

interface JurivexLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  onClick?: () => void;
  showSubBrand?: boolean;
}

export function JurivexLogo({
  variant = 'light',
  compact = false,
  onClick,
  showSubBrand = false,
}: JurivexLogoProps) {
  const isDarkBg = variant === 'dark';

  const svgMark = (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="shrink-0" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="4"
        fill={isDarkBg ? '#FFFFFF' : '#132238'}
        fillOpacity={isDarkBg ? 0.12 : 1}
        stroke={isDarkBg ? '#FFFFFF' : '#132238'}
        strokeOpacity={isDarkBg ? 0.28 : 1}
        strokeWidth="1.2"
      />
      <path
        d="M9 19V11.5C9 9.567 10.567 8 12.5 8H19"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="17.5" cy="17.5" r="2.5" fill="#9E7438" />
    </svg>
  );

  const inner = (
    <span className="flex items-center gap-2.5 text-left">
      {svgMark}
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-title font-bold text-[17px] tracking-tight whitespace-nowrap ${
              isDarkBg ? 'text-white' : 'text-brand-navy'
            }`}
          >
            Jurivex AI
          </span>
          {showSubBrand && (
            <span className="font-label text-[10px] tracking-wider uppercase text-brand-brass mt-0.5 whitespace-nowrap">
              by Velnix Solutions
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="focus:outline-none cursor-pointer">
        {inner}
      </button>
    );
  }

  return inner;
}
