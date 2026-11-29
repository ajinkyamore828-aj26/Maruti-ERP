import React from 'react';

interface MarutiLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
  iconOnly?: boolean;
}

export const MarutiLogo: React.FC<MarutiLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className = '',
  iconOnly = false
}) => {
  const isDark = variant === 'dark';

  // Height mappings for proportional scaling of the official logo
  const heightClasses = {
    sm: 'h-8 sm:h-9',
    md: 'h-10 sm:h-12',
    lg: 'h-14 sm:h-16'
  };

  const emblemSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  if (iconOnly) {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={isDark ? '/images/maruti-emblem.png' : '/images/maruti-emblem-dark.png'}
          alt="Maruti Polymers"
          className={`${emblemSizes[size]} object-contain`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col items-start select-none ${className}`}>
      <img
        src={isDark ? '/images/maruti-logo-transparent.png' : '/images/maruti-logo-darkbg.png'}
        alt="Maruti Polymers — ISO 9001:2015 Certified"
        className={`${heightClasses[size]} w-auto object-contain transition-transform`}
      />
      {showTagline && (
        <span
          className={`text-[9px] tracking-wider uppercase font-semibold mt-0.5 ${
            isDark ? 'text-neutral-500' : 'text-slate-400'
          }`}
        >
          Precision Thermoforming • Kolhapur
        </span>
      )}
    </div>
  );
};
