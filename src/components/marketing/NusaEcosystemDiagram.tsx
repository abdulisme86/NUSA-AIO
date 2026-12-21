import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { PALAPA_INTELLIGENCE_LAYER, UNIFIED_APP_MODULES } from '../../data/nusaContent';
import { SITE_CONFIG } from '../../data/siteConfig';

export function NusaEcosystemDiagram() {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string>('operations');

  const selected =
    UNIFIED_APP_MODULES.find((m) => m.id === activeId) ?? UNIFIED_APP_MODULES[2];

  return (
    <div className="border border-[#DCE7EE] rounded-xl bg-[#F4F8FA] p-6 sm:p-8 space-y-6">
      {/* Top User-Facing Layer */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-sm font-bold text-[#062B47]">
            {t({
              en: 'One Unified NUSA Platform (Customer-Facing Experience)',
              id: 'Satu Platform NUSA Terpadu (Pengalaman Pengguna)',
            })}
          </p>
          <span className="text-xs text-[#556C7D]">
            {t({ en: 'Select a capability to inspect its role', id: 'Pilih kapabilitas untuk melihat detail' })}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {UNIFIED_APP_MODULES.map((mod) => {
            const active = mod.id === activeId;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveId(mod.id)}
                className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#062B47] text-white border-[#062B47]'
                    : 'bg-white text-[#162C3D] border-[#DCE7EE] hover:border-[#0B639F]'
                }`}
              >
                <p className={`font-mono text-[11px] tabular-nums ${active ? 'text-[#7ED9E0]' : 'text-[#0E9AA7]'}`}>
                  {mod.code}
                </p>
                <p className="font-display text-xs sm:text-[13px] font-bold mt-0.5 leading-snug truncate">
                  {t(mod.name)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Capability Summary */}
      <div className="bg-white border border-[#DCE7EE] rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-[#556C7D]">
            <span className="font-mono font-semibold text-[#0B639F] tabular-nums">{selected.code}</span>
            <span aria-hidden="true">·</span>
            <span>{selected.status}</span>
          </div>
          <h3 className="type-card-title text-[#062B47]">{t(selected.name)}</h3>
          <p className="type-body-sm text-[#556C7D]">{t(selected.details)}</p>
        </div>
        <div className="flex flex-col gap-1 text-xs text-[#162C3D] shrink-0">
          {selected.features.map((f) => (
            <span key={f.en} className="font-medium">
              {t(f)}
            </span>
          ))}
        </div>
      </div>

      {/* Underlying Enabling Layer: Palapa */}
      <div className="bg-[#062B47] text-white rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#164266] pb-3">
          <div className="flex items-center gap-3">
            <img
              src={SITE_CONFIG.assets.nusaMarkWhite}
              alt=""
              className="h-7 w-auto object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="font-display text-sm font-bold text-white">
                {t({
                  en: 'Palapa Intelligence & Integration Layer',
                  id: 'Lapisan Kecerdasan & Integrasi Palapa',
                })}
              </p>
              <p className="text-xs text-[#B6D6DF]">
                {t({
                  en: 'Shared AI reasoning, knowledge retrieval, automation, and API backbone beneath NUSA',
                  id: 'Fondasi AI, pencarian pengetahuan, otomasi, dan API di balik ekosistem NUSA',
                })}
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-[#7ED9E0] whitespace-nowrap">
            Powered by Palapa
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 text-xs">
          {PALAPA_INTELLIGENCE_LAYER.map((item) => (
            <div key={item.title.en} className="space-y-0.5">
              <p className="font-display font-semibold text-white">{t(item.title)}</p>
              <p className="text-[#C8DCE4] leading-snug">{t(item.detail)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
