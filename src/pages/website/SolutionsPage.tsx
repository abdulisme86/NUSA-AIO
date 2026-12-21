import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResilientImage } from '../../components/shared/ResilientImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { SOLUTIONS_CATALOG } from '../../data/solutions';

export function SolutionsPage() {
  const { lang, t } = useLanguage();

  const deliverySteps = [
    {
      step: '01',
      title: { en: 'Understand', id: 'Pahami Kebutuhan' },
      detail: {
        en: 'Review existing operations, teams, records, and integration goals.',
        id: 'Tinjau operasional berjalan, struktur tim, arsip, dan sasaran integrasi.',
      },
    },
    {
      step: '02',
      title: { en: 'Connect', id: 'Hubungkan Sistem' },
      detail: {
        en: 'Unite projects, approvals, documents, and external data in one NUSA environment.',
        id: 'Satukan proyek, persetujuan, dokumen, dan data eksternal dalam satu platform NUSA.',
      },
    },
    {
      step: '03',
      title: { en: 'Assist', id: 'Perkuat dengan AI' },
      detail: {
        en: 'Enable permission-scoped AI assistants under clear human review.',
        id: 'Aktifkan asisten AI berbasis izin dengan pengawasan manusia yang jelas.',
      },
    },
    {
      step: '04',
      title: { en: 'Expand', id: 'Skalakan Bertahap' },
      detail: {
        en: 'Add analytics, API bridges, and regional partner units as you grow.',
        id: 'Perluas analitik, integrasi API, dan kolaborasi mitra seiring pertumbuhan bisnis.',
      },
    },
  ];

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-3xl space-y-3">
            <p className="type-eyebrow text-[#0B639F]">
              {t({ en: 'NUSA SOLUTIONS', id: 'SOLUSI NUSA' })}
            </p>
            <h1 className="type-page-title text-[#062B47] text-balance">
              {t({
                en: 'Integrated Business Solutions Built on One Connected Ecosystem.',
                id: 'Solusi Bisnis Terintegrasi di Atas Satu Ekosistem Terhubung.',
              })}
            </h1>
            <p className="type-lead text-[#556C7D]">
              {t({
                en: 'Unify business operations, supply chains, enterprise API integration, applied AI assistance, and management visibility inside NUSA.',
                id: 'Satukan operasional bisnis, rantai pasok, integrasi API, asisten AI, dan visibilitas manajemen di dalam NUSA.',
              })}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {deliverySteps.map((s) => (
              <div key={s.step} className="nusa-card p-5 space-y-1.5">
                <p className="font-mono text-xs font-bold text-[#0E9AA7] tabular-nums">{s.step}</p>
                <p className="font-display text-base font-bold text-[#062B47]">{t(s.title)}</p>
                <p className="type-meta text-[#556C7D]">{t(s.detail)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        {SOLUTIONS_CATALOG.map((sol) => {
          const title = lang === 'id' ? sol.titleId : sol.title;
          const summary = lang === 'id' ? sol.shortSummaryId : sol.shortSummary;
          return (
            <article
              key={sol.slug}
              className="nusa-card overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-5 bg-[#E6F5F6] border-b lg:border-b-0 lg:border-r border-[#DCE7EE]">
                <ResilientImage
                  src={sol.image}
                  alt={sol.imageAlt}
                  aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full"
                />
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h2 className="type-subsection-title text-[#062B47]">{title}</h2>
                    <p className="type-lead text-[#162C3D]">{summary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#DCE7EE]">
                    <div className="space-y-2.5">
                      <h3 className="type-meta font-bold text-[#0B639F] tracking-wide">
                        {t({ en: 'KEY CAPABILITIES', id: 'KAPABILITAS UTAMA' })}
                      </h3>
                      <ul className="space-y-2">
                        {sol.keyCapabilities.map((cap) => (
                          <li
                            key={cap}
                            className="flex items-start gap-2 type-body-sm text-[#162C3D]"
                          >
                            <CheckCircle2
                              className="w-4 h-4 text-[#0E9AA7] shrink-0 mt-1"
                              aria-hidden="true"
                            />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="type-meta font-bold text-[#062B47] tracking-wide">
                        {t({ en: 'BUSINESS BENEFITS', id: 'MANFAAT BISNIS' })}
                      </h3>
                      <ul className="space-y-2">
                        {sol.businessBenefits.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2 type-body-sm text-[#556C7D]"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#0B639F] shrink-0 mt-2"
                              aria-hidden="true"
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DCE7EE] flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/solutions/${sol.slug}`}
                    className="inline-flex items-center gap-1.5 type-body-sm font-semibold text-[#0B639F] hover:text-[#062B47]"
                  >
                    <span>{t({ en: 'View Solution Details', id: 'Lihat Detail Solusi' })}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/contact?inquiry=demo&subject=${encodeURIComponent(sol.title)}`}
                    className="inline-flex items-center gap-2 px-4 py-2 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
                  >
                    <span>{t({ en: 'Discuss Solution', id: 'Diskusikan Solusi' })}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
