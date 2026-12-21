import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { AI_ASSISTANT_CATEGORIES, FULL_AI_ASSISTANT_ROSTER } from '../../data/nusaContent';
import { SITE_CONFIG } from '../../data/siteConfig';

export function NusaAiShowcase({ hideCta = false }: { hideCta?: boolean }) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(AI_ASSISTANT_CATEGORIES[0].id);

  const active =
    AI_ASSISTANT_CATEGORIES.find((a) => a.id === selectedId) ?? AI_ASSISTANT_CATEGORIES[0];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Role Assistant Switcher */}
        <div className="lg:col-span-5 space-y-2.5">
          {AI_ASSISTANT_CATEGORIES.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#062B47] text-white border-[#062B47]'
                    : 'bg-white text-[#162C3D] border-[#DCE7EE] hover:border-[#0B639F]'
                }`}
              >
                <p className="font-display text-[15px] font-bold">{t(item.name)}</p>
                <p className={`text-xs mt-1 leading-relaxed ${isSelected ? 'text-[#C8DCE4]' : 'text-[#556C7D]'}`}>
                  {t(item.focus)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right: Governed Assistant Interaction Preview */}
        <div className="lg:col-span-7 border border-[#DCE7EE] rounded-xl overflow-hidden bg-white">
          <div className="bg-[#062B47] text-white px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={SITE_CONFIG.assets.nusaMarkWhite}
                alt=""
                className="h-5 w-auto object-contain shrink-0"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-sm font-bold truncate">{t(active.name)}</span>
            </div>
            <span className="text-xs text-[#9ED4DA] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t({ en: 'Governed', id: 'Terkendali' })}</span>
            </span>
          </div>

          <div className="p-5 sm:p-6 bg-[#F4F8FA] space-y-4">
            <div className="flex justify-end">
              <div className="max-w-lg bg-[#0B639F] text-white rounded-xl px-4 py-3 text-sm leading-relaxed">
                {t(active.examplePrompt)}
              </div>
            </div>

            <div className="bg-white border border-[#DCE7EE] rounded-xl p-4 sm:p-5 space-y-3">
              <p className="text-sm font-semibold text-[#062B47] leading-relaxed">
                {t(active.sampleReply)}
              </p>
              <ul className="space-y-1.5 pt-2 border-t border-[#F4F8FA] text-sm text-[#556C7D]">
                {t(active.samplePoints).map((pt) => (
                  <li key={pt} className="leading-snug">
                    {pt}
                  </li>
                ))}
              </ul>
              <p className="pt-2 border-t border-[#F4F8FA] font-mono text-[11px] text-[#0E9AA7]">
                {t(active.permissionScope)}
              </p>
            </div>
          </div>

          {!hideCta && (
            <div className="px-5 py-4 bg-white border-t border-[#DCE7EE] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#556C7D]">
                {t({
                  en: 'Illustrative preview · Powered by Palapa Intelligence Layer',
                  id: 'Pratinjau ilustratif · Didukung Lapisan Kecerdasan Palapa',
                })}
              </p>
              <Link
                to="/ai-assistants"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B639F] hover:text-[#062B47]"
              >
                <span>{t({ en: 'Explore all 11 assistants', id: 'Lihat semua 11 asisten' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Full Initial Roster (clean typographic list, zero pill clutter) */}
      <div className="border-t border-[#DCE7EE] pt-8 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#062B47]">
            {t({ en: 'Specialized Assistant Categories', id: 'Kategori Asisten AI Spesialis' })}
          </h3>
          <span className="text-xs text-[#556C7D]">
            {t({
              en: 'Each governed by explicit role permissions and audit logging',
              id: 'Masing-masing diatur izin peran dan pencatatan audit',
            })}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2.5 text-sm text-[#162C3D]">
          {FULL_AI_ASSISTANT_ROSTER.map((role, idx) => (
            <div key={role.en} className="flex items-baseline gap-2.5 py-1 border-b border-[#EDF3F6]">
              <span className="font-mono text-xs text-[#0E9AA7] tabular-nums shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="font-medium">{t(role)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
