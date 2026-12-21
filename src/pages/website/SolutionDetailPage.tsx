import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ResilientImage } from '../../components/shared/ResilientImage';
import { useLanguage } from '../../contexts/LanguageContext';
import { PRODUCTS_CATALOG } from '../../data/products';
import { SOLUTIONS_CATALOG } from '../../data/solutions';

export function SolutionDetailPage() {
  const { lang, t } = useLanguage();
  const { slug } = useParams<{ slug: string }>();
  const solution = SOLUTIONS_CATALOG.find((s) => s.slug === slug);

  if (!solution) {
    return (
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="type-subsection-title text-[#062B47]">
          {t({ en: 'Solution Not Found', id: 'Solusi Tidak Ditemukan' })}
        </h1>
        <Link
          to="/solutions"
          className="inline-flex items-center gap-2 type-body-sm font-semibold text-[#0B639F] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t({ en: 'Back to Solutions', id: 'Kembali ke Solusi' })}</span>
        </Link>
      </div>
    );
  }

  const title = lang === 'id' ? solution.titleId : solution.title;
  const summary = lang === 'id' ? solution.shortSummaryId : solution.shortSummary;

  const linkedProducts = PRODUCTS_CATALOG.filter((p) =>
    solution.relatedProductSlugs.includes(p.slug),
  );

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-12 lg:py-16">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Link
              to="/solutions"
              className="inline-flex items-center gap-1.5 type-body-sm font-medium text-[#556C7D] hover:text-[#062B47]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t({ en: 'All Solutions', id: 'Semua Solusi' })}</span>
            </Link>
            <p className="type-eyebrow text-[#0B639F]">NUSA SOLUTIONS · POWERED BY PALAPA</p>
            <h1 className="type-page-title text-[#062B47] text-balance">{title}</h1>
            <p className="type-lead text-[#556C7D] max-w-2xl">{summary}</p>
            <div className="pt-2">
              <Link
                to={`/contact?inquiry=demo&subject=${encodeURIComponent(solution.title)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
              >
                <span>{t({ en: 'Request Solution Walkthrough', id: 'Jadwalkan Diskusi Solusi' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#DCE7EE] bg-white">
              <ResilientImage
                src={solution.image}
                alt={solution.imageAlt}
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
              {t({ en: 'Key Capabilities', id: 'Kapabilitas Utama' })}
            </h2>
            <ul className="space-y-2.5">
              {solution.keyCapabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5 type-body-sm text-[#162C3D]">
                  <CheckCircle2
                    className="w-4 h-4 text-[#0E9AA7] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="nusa-card p-6 space-y-3">
            <h2 className="type-card-title text-[#062B47]">
              {t({ en: 'Business Benefits', id: 'Manfaat Bisnis' })}
            </h2>
            <ul className="space-y-2.5">
              {solution.businessBenefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 type-body-sm text-[#556C7D]"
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="nusa-card p-6 space-y-2">
            <h2 className="type-card-title text-[#062B47]">
              {t({ en: 'Business Challenge', id: 'Tantangan Bisnis' })}
            </h2>
            <p className="type-body-sm text-[#556C7D]">{solution.challenge}</p>
          </div>
          <div className="nusa-card p-6 space-y-2">
            <h2 className="type-card-title text-[#062B47]">
              {t({ en: 'System & Process Connection', id: 'Keterhubungan Sistem & Proses' })}
            </h2>
            <p className="type-body-sm text-[#556C7D]">{solution.processConnection}</p>
          </div>
        </div>

        <div className="nusa-card p-6 sm:p-8 space-y-4">
          <h2 className="type-subsection-title text-[#062B47]">
            {t({ en: 'Delivery Stages', id: 'Tahapan Implementasi' })}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {solution.deliverySteps.map((step) => (
              <div
                key={step.phase}
                className="p-4 rounded-xl border border-[#DCE7EE] bg-[#F4F8FA] space-y-1.5"
              >
                <p className="font-mono text-xs font-bold text-[#0E9AA7]">{step.phase}</p>
                <p className="type-body-sm text-[#162C3D]">{step.action}</p>
              </div>
            ))}
          </div>
        </div>

        {linkedProducts.length > 0 && (
          <div className="nusa-card p-6 space-y-4">
            <h2 className="type-subsection-title text-[#062B47]">
              {t({ en: 'Related Capabilities', id: 'Kapabilitas Terkait' })}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {linkedProducts.map((prod) => (
                <Link
                  key={prod.slug}
                  to={`/products/${prod.slug}`}
                  className="border border-[#DCE7EE] rounded-xl p-5 hover:border-[#0B639F] transition-colors space-y-1.5 block"
                >
                  <p className="type-meta text-[#0B639F] font-semibold">{prod.category}</p>
                  <p className="type-card-title text-[#062B47]">{prod.name}</p>
                  <p className="type-body-sm text-[#556C7D]">{prod.shortDescription}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
