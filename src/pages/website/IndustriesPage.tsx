import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResilientImage } from '../../components/shared/ResilientImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { INDUSTRIES_CATALOG } from '../../data/industries';

export function IndustriesPage() {
  const { lang, t } = useLanguage();

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'INDUSTRIES WE SERVE', id: 'INDUSTRI YANG KAMI LAYANI' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance max-w-4xl">
            {t({
              en: 'Built to Adapt Across Diverse Industries in Indonesia & Asia.',
              id: 'Dirancang Fleksibel untuk Beragam Sektor di Indonesia & Asia.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            {t({
              en: 'NUSA connects daily operations, projects, documents, teams, and AI assistants inside one adaptable platform configured for each sector.',
              id: 'NUSA menghubungkan operasional harian, proyek, dokumen, tim, dan asisten AI dalam satu platform yang menyesuaikan kebutuhan tiap sektor.',
            })}
          </p>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INDUSTRIES_CATALOG.map((industry) => (
          <article key={industry.slug} className="nusa-card overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-[#E6F5F6] border-b border-[#DCE7EE]">
                <ResilientImage
                  src={industry.image}
                  alt={lang === 'id' ? industry.nameId : industry.name}
                  subtitle={lang === 'id' ? industry.visualThemeId : industry.visualTheme}
                  aspectClass="aspect-[16/10]"
                />
              </div>

              <div className="p-6 space-y-3">
                <p className="font-mono text-xs font-semibold text-[#0B639F]">
                  {lang === 'id' ? industry.visualThemeId : industry.visualTheme}
                </p>
                <h2 className="type-card-title text-[#062B47]">
                  {lang === 'id' ? industry.nameId : industry.name}
                </h2>
                <p className="type-body-sm text-[#556C7D]">
                  {lang === 'id' ? industry.overviewId : industry.overview}
                </p>
                <p className="font-mono text-[11px] text-[#556C7D] pt-2 border-t border-[#DCE7EE]">
                  {industry.focusModules.join(' · ')}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#DCE7EE] bg-white">
              <Link
                to={`/industries/${industry.slug}`}
                className="inline-flex items-center gap-1.5 type-body-sm font-semibold text-[#0B639F] hover:text-[#062B47]"
              >
                <span>{t({ en: 'Explore Sector View', id: 'Lihat Detail Sektor' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
