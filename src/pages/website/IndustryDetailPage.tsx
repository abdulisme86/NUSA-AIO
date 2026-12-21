import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ResilientImage } from '../../components/shared/ResilientImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { INDUSTRIES_CATALOG } from '../../data/industries';
import { PRODUCTS_CATALOG } from '../../data/products';
import { SOLUTIONS_CATALOG } from '../../data/solutions';

export function IndustryDetailPage() {
  const { lang, t } = useLanguage();
  const { slug } = useParams<{ slug: string }>();
  const industry = INDUSTRIES_CATALOG.find((i) => i.slug === slug);

  if (!industry) {
    return (
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="type-subsection-title text-[#062B47]">
          {t({ en: 'Industry Not Found', id: 'Industri Tidak Ditemukan' })}
        </h1>
        <Link
          to="/industries"
          className="inline-flex items-center gap-2 type-body-sm font-semibold text-[#0B639F] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t({ en: 'Back to Industries', id: 'Kembali ke Daftar Industri' })}</span>
        </Link>
      </div>
    );
  }

  const relatedProducts = PRODUCTS_CATALOG.filter((p) =>
    industry.relevantProductSlugs.includes(p.slug),
  );
  const relatedSolutions = SOLUTIONS_CATALOG.filter((s) =>
    industry.relevantSolutionSlugs.includes(s.slug),
  );

  const displayName = lang === 'id' ? industry.nameId : industry.name;

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-12 lg:py-16">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Link
              to="/industries"
              className="inline-flex items-center gap-1.5 type-body-sm font-medium text-[#556C7D] hover:text-[#062B47]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t({ en: 'All Industries', id: 'Semua Industri' })}</span>
            </Link>
            <p className="type-eyebrow text-[#0B639F]">
              {lang === 'id' ? industry.visualThemeId : industry.visualTheme}
            </p>
            <h1 className="type-page-title text-[#062B47] text-balance">{displayName}</h1>
            <p className="type-lead text-[#556C7D] max-w-2xl">
              {lang === 'id' ? industry.overviewId : industry.overview}
            </p>
            <p className="font-mono text-xs text-[#0B639F]">
              {industry.focusModules.join(' · ')}
            </p>
            <div className="pt-2">
              <Link
                to={`/contact?inquiry=demo&subject=${encodeURIComponent(`Industry Discussion: ${industry.name}`)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
              >
                <span>{t({ en: 'Discuss Sector Needs', id: 'Diskusikan Kebutuhan Sektor' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#DCE7EE] bg-white">
              <ResilientImage
                src={industry.image}
                alt={displayName}
                subtitle={lang === 'id' ? industry.visualThemeId : industry.visualTheme}
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-card-title text-[#062B47]">
              {t({ en: 'Typical Operational Challenges', id: 'Tantangan Operasional Umum' })}
            </h2>
            <ul className="space-y-2.5 type-body-sm text-[#556C7D]">
              {industry.typicalChallenges.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-card-title text-[#062B47]">
              {t({ en: 'How NUSA Connects Your Operations', id: 'Bagaimana NUSA Menghubungkan Sistem' })}
            </h2>
            <ul className="space-y-2.5 type-body-sm text-[#162C3D]">
              {industry.softwareApplications.map((a) => (
                <li key={a} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[#0E9AA7] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-subsection-title text-[#062B47]">
              {t({ en: 'Relevant Solutions', id: 'Solusi Terkait' })}
            </h2>
            <div className="space-y-3">
              {relatedSolutions.map((sol) => (
                <Link
                  key={sol.slug}
                  to={`/solutions/${sol.slug}`}
                  className="block p-4 rounded-xl border border-[#DCE7EE] hover:border-[#0B639F] transition-colors space-y-1"
                >
                  <p className="font-display font-bold text-[#062B47]">
                    {lang === 'id' ? sol.titleId : sol.title}
                  </p>
                  <p className="type-body-sm text-[#556C7D]">
                    {lang === 'id' ? sol.shortSummaryId : sol.shortSummary}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-subsection-title text-[#062B47]">
              {t({ en: 'Related Capabilities', id: 'Kapabilitas Terkait' })}
            </h2>
            <div className="space-y-3">
              {relatedProducts.map((prod) => (
                <Link
                  key={prod.slug}
                  to={`/products/${prod.slug}`}
                  className="block p-4 rounded-xl border border-[#DCE7EE] hover:border-[#0B639F] transition-colors space-y-1"
                >
                  <p className="font-display font-bold text-[#062B47]">{prod.name}</p>
                  <p className="type-body-sm text-[#556C7D]">{prod.shortDescription}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
