import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { DEVELOPMENT_ROADMAP } from '../../data/nusaContent';

export function RoadmapPage() {
  const { t } = useLanguage();

  return (
    <div className="bg-white text-[#162C3D]">
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'DEVELOPMENT ROADMAP · PHASE 1 TO 5', id: 'PETA JALAN PENGEMBANGAN · FASE 1–5' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance max-w-4xl">
            {t({
              en: 'Built Step by Step for Reliable Regional Scale.',
              id: 'Dibangun Bertahap untuk Skala Regional yang Andal.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            {t({
              en: 'NUSA expands transparently from core digital foundations into AI-assisted operations, intelligent API integration, and regional Asian ecosystem capabilities.',
              id: 'NUSA berkembang secara terukur dari fondasi digital inti menuju operasional berbantuan AI, integrasi API cerdas, dan perluasan ekosistem ke pasar regional Asia.',
            })}
          </p>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        {DEVELOPMENT_ROADMAP.map((item) => (
          <article key={item.phase} className="nusa-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center justify-between lg:justify-start gap-3">
                <span className="font-mono text-xs font-bold text-[#0B639F] tabular-nums">
                  {item.phase}
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    item.status === 'Active'
                      ? 'text-[#0E9AA7]'
                      : item.status === 'In Progress'
                        ? 'text-[#0B639F]'
                        : 'text-[#556C7D]'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h2 className="type-subsection-title text-[#062B47]">{t(item.title)}</h2>
              <p className="type-body-sm text-[#556C7D]">{t(item.objective)}</p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 lg:pl-6 lg:border-l border-[#DCE7EE]">
              {item.items.map((bullet) => (
                <div
                  key={bullet.en}
                  className="bg-[#F4F8FA] border border-[#DCE7EE] rounded-lg px-4 py-3 flex items-start gap-2.5"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      item.status === 'Active' ? 'text-[#0E9AA7]' : 'text-[#0B639F]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="type-body-sm text-[#162C3D]">{t(bullet)}</span>
                </div>
              ))}
            </div>
          </article>
        ))}

        <div className="bg-[#062B47] text-white rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="type-subsection-title text-white">
              {t({ en: 'Explore the Live Foundation Today', id: 'Jelajahi Fondasi Aktif Hari Ini' })}
            </h2>
            <p className="type-body-sm text-[#DCE7EE]/85">
              {t({
                en: 'Open the unified NUSA platform or connect with our team to discuss partnership opportunities.',
                id: 'Buka platform terpadu NUSA atau hubungi tim kami untuk berdiskusi mengenai peluang kolaborasi.',
              })}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-[#062B47] bg-white hover:bg-[#E6F5F6] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Open NUSA', id: 'Buka NUSA' })}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact?inquiry=partnership"
              className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors"
            >
              <span>{t({ en: 'Partner With Us', id: 'Bermitra dengan Kami' })}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
