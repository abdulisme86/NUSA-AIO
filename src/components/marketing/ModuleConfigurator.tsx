import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { CONFIGURATOR_MODULES, CONFIGURATOR_STEPS } from '../../data/palapaBosContent';

export function ModuleConfigurator() {
  const { t } = useLanguage();
  const [activeIds, setActiveIds] = useState<string[]>(() =>
    CONFIGURATOR_MODULES.filter((m) => m.defaultActive).map((m) => m.id),
  );

  function toggleModule(id: string) {
    setActiveIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function resetDefault() {
    setActiveIds(CONFIGURATOR_MODULES.filter((m) => m.defaultActive).map((m) => m.id));
  }

  const activeNames = CONFIGURATOR_MODULES.filter((m) => activeIds.includes(m.id))
    .map((m) => m.name)
    .join(', ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left 5 Configuration Steps */}
      <div className="lg:col-span-5 space-y-4">
        <div className="space-y-3">
          {CONFIGURATOR_STEPS.map((st) => (
            <div
              key={st.step}
              className="flex items-start gap-3.5 p-4 bg-[#F5F7FA] border border-[#E2EAF2] rounded-xl"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#102A43] text-white font-mono text-xs font-bold shrink-0 tabular-nums">
                {st.step}
              </span>
              <div className="pt-1">
                <p className="font-display text-[15px] font-bold text-[#172B3A]">
                  {t(st.label)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Interactive Module Configuration UI */}
      <div className="lg:col-span-7 bg-white border border-[#D4E2F0] rounded-2xl shadow-[0_16px_44px_-12px_rgba(16,42,67,0.1)] overflow-hidden">
        <div className="bg-[#102A43] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-display text-sm font-bold">
              {t({
                en: 'Workspace Module Configurator',
                id: 'Konfigurator Modul Ruang Kerja',
              })}
            </p>
            <p className="text-xs text-[#9ec3e6]">
              {t({
                en: 'Toggle modules to simulate your company setup',
                id: 'Klik modul untuk menyimulasikan konfigurasi perusahaan Anda',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={resetDefault}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#EAF3FB] hover:text-white border border-[#2d4f73] rounded-lg cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t({ en: 'Reset Example', id: 'Atur Ulang' })}</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONFIGURATOR_MODULES.map((mod) => {
              const isOn = activeIds.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  aria-pressed={isOn}
                  className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isOn
                      ? 'bg-[#EAF3FB]/70 border-[#1769AA] shadow-xs'
                      : 'bg-[#F5F7FA] border-[#E2EAF2] hover:border-[#65758B]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#102A43]">
                      {mod.name}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                        isOn
                          ? 'bg-[#1769AA] text-white'
                          : 'bg-white text-[#65758B] border border-[#E2EAF2]'
                      }`}
                    >
                      {isOn ? 'Active' : 'Optional'}
                    </span>
                  </div>
                  <p className="text-xs text-[#65758B] leading-relaxed">{t(mod.summary)}</p>
                  <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-[#65758B]">
                    <span>{mod.domain}</span>
                    <span>{mod.statusNote}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#E2EAF2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#172B3A] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#19A7A0]" aria-hidden="true" />
                <span>
                  {activeIds.length} / {CONFIGURATOR_MODULES.length}{' '}
                  {t({ en: 'Modules Selected', id: 'Modul Dipilih' })}
                </span>
              </p>
              <p className="text-xs text-[#65758B] truncate max-w-md">
                {activeNames || t({ en: 'None selected yet', id: 'Belum ada modul dipilih' })}
              </p>
            </div>
            <Link
              to={`/contact?inquiry=demo&subject=${encodeURIComponent(
                `Configured Demo (${activeNames || 'Custom Modules'})`,
              )}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 type-button text-white bg-[#1769AA] hover:bg-[#102A43] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t({ en: 'Request This Configuration', id: 'Ajukan Konfigurasi Ini' })}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
