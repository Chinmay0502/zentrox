import React from 'react';

interface LogoProps {
  inverted?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ inverted = false, className = '' }) => {
  const fg = inverted ? '#F8F8F6' : '#111111';
  const src = inverted ? '/brand/zentrox-logo-dark.png' : '/brand/zentrox-logo.png';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={src}
        alt="ZENTROX logo"
        className="h-7 w-auto shrink-0 object-contain sm:h-8"
      />
      <span
        style={{ color: fg }}
        className="font-display text-[17px] font-bold tracking-[0.14em] leading-none"
      >
        ZENTROX
      </span>
    </span>
  );
};
