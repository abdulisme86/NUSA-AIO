import React, { useState } from 'react';
import { Factory } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  subtitle?: string;
  className?: string;
  aspectClass?: string;
}

export function ResilientImage({
  src,
  alt,
  subtitle,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} ${className} bg-gradient-to-br from-[#0B1F3A] via-[#132F54] to-[#0F4C81] text-white flex flex-col justify-between p-5 relative overflow-hidden`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative flex items-center justify-between">
          <Factory className="w-5 h-5 text-cyan-300" aria-hidden="true" />
          <span className="type-eyebrow text-cyan-200">PALAPA SECTOR</span>
        </div>
        <div className="relative">
          <p className="font-display text-base font-semibold text-white">{alt}</p>
          {subtitle && <p className="type-meta text-slate-300 mt-1">{subtitle}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} ${className} bg-slate-100 overflow-hidden`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
