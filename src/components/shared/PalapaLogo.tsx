import React from 'react';
import { SITE_CONFIG } from '../../data/siteConfig';

interface PalapaLogoProps {
  variant?: 'default' | 'compact' | 'light' | 'symbol' | 'lockup';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/**
 * Official NUSA — Powered by Palapa logo component using the user-provided brand mark.
 * Exported as both `NusaLogo` and `PalapaLogo` for seamless compatibility.
 */
export function NusaLogo({
  variant = 'default',
  size = 'md',
  className = '',
}: PalapaLogoProps) {
  const isLight = variant === 'light';
  const isLockup = variant === 'lockup';

  const src = isLockup
    ? isLight
      ? SITE_CONFIG.assets.nusaLockupWhite
      : SITE_CONFIG.assets.nusaLockup
    : isLight
      ? SITE_CONFIG.assets.nusaMarkWhite
      : SITE_CONFIG.assets.nusaMark;

  const heightClass = isLockup
    ? size === 'xl'
      ? 'h-44 sm:h-52'
      : size === 'lg'
        ? 'h-28 sm:h-32'
        : size === 'sm'
          ? 'h-16'
          : 'h-24'
    : variant === 'symbol'
      ? size === 'lg'
        ? 'h-10'
        : size === 'sm'
          ? 'h-7'
          : 'h-8'
      : size === 'lg'
        ? 'h-11 sm:h-12'
        : size === 'sm'
          ? 'h-8'
          : 'h-9 sm:h-10';

  return (
    <span className={`inline-flex items-center whitespace-nowrap shrink-0 ${className}`}>
      <img
        src={src}
        alt="NUSA — Powered by Palapa · PT. PALAPA NUSATECH ASIA"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain object-left select-none`}
      />
    </span>
  );
}

export function PalapaLogo(props: PalapaLogoProps) {
  return <NusaLogo {...props} />;
}
