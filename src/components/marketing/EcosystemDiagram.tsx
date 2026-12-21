import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { BUSINESS_DOMAINS } from '../../data/palapaBosContent';

export function EcosystemDiagram() {
  const { t } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState<string>(BUSINESS_DOMAINS[0].slug);

  const selected =
    BUSINESS_DOMAINS.find((d) => d.slug === selectedSlug) ?? BUSINESS_DOMAINS[0];

  const leftDomains = BUSINESS_DOMAINS.slice(0, 4);
  const rightDomains = BUSINESS_DOMAINS.slice(4, 8);

  return (
    <div className="bg-[#F5F7FA] border border-[#E2EAF2] rounded-2xl p-5 sm:p-7 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left 4 Function Nodes */}
        <div className="md:col-span-4 space-y-2.5">
          {leftDomains.map((dom) => {
            const active = dom.slug === selectedSlug;
            return (
              <button
                key={dom.slug}
                type="button"
                onClick={() => setSelectedSlug(dom.slug)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#102A43] text-white border-[#102A43] shadow-sm'
                    : 'bg-white text-[#172B3A] border-[#E2EAF2] hover:border-[#1769AA]/50'
                }`}
              >
                <p className={`text-[11px] font-mono ${active ? 'text-[#9ec3e6]' : 'text-[#1769AA]'}`}>
                  {dom.code}
                </p>
                <p className="font-display text-sm font-bold leading-snug">{t(dom.title)}</p>
              </button>
            );
          })}
        </div>

        {/* Center Hub */}
        <div className="md:col-span-4 flex flex-col items-center justify-center py-2">
          <div className="relative w-44 h-44 rounded-full bg-[#102A43] text-white flex flex-col items-center justify-center text-center p-5 shadow-[0_16px_40px_-10px_rgba(16,42,67,0.35)] border-4 border-[#EAF3FB]">
            <span className="font-mono text-[10px] tracking-widest text-[#19A7A0] font-semibold">
              CENTRAL CORE
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight mt-1">
              PALAPA BOS
            </span>
            <span className="text-[11px] text-[#EAF3FB]/85 mt-1 leading-tight">
              Unity &amp; Connectivity
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-[#65758B] text-center">
            {t({
              en: 'Click any function to inspect its connection',
              id: 'Klik fungsi untuk melihat keterhubungannya',
            })}
          </p>
        </div>

        {/* Right 4 Function Nodes */}
        <div className="md:col-span-4 space-y-2.5">
          {rightDomains.map((dom) => {
            const active = dom.slug === selectedSlug;
            return (
              <button
                key={dom.slug}
                type="button"
                onClick={() => setSelectedSlug(dom.slug)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#102A43] text-white border-[#102A43] shadow-sm'
                    : 'bg-white text-[#172B3A] border-[#E2EAF2] hover:border-[#1769AA]/50'
                }`}
              >
                <p className={`text-[11px] font-mono ${active ? 'text-[#9ec3e6]' : 'text-[#1769AA]'}`}>
                  {dom.code}
                </p>
                <p className="font-display text-sm font-bold leading-snug">{t(dom.title)}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Function Connection Strip */}
      <div className="bg-white border border-[#E2EAF2] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#1769AA]">
            {selected.code} · {t(selected.title)}
          </p>
          <p className="text-sm text-[#172B3A] mt-0.5">{t(selected.description)}</p>
        </div>
        <span className="text-xs font-mono text-[#65758B] whitespace-nowrap shrink-0">
          {selected.maturity}
        </span>
      </div>
    </div>
  );
}
