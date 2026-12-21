import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { RESOURCES_CATALOG } from '../../data/resources';

export function ResourceDetailPage() {
  const { t } = useLanguage();
  const { slug } = useParams<{ slug: string }>();
  const resource = RESOURCES_CATALOG.find((r) => r.slug === slug);

  if (!resource) {
    return (
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="type-subsection-title text-[#062B47]">
          {t({ en: 'Article Not Found', id: 'Artikel Tidak Ditemukan' })}
        </h1>
        <Link
          to="/resources"
          className="inline-flex items-center gap-2 type-body-sm font-semibold text-[#0B639F] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t({ en: 'Back to Resources', id: 'Kembali ke Wawasan' })}</span>
        </Link>
      </div>
    );
  }

  const relatedArticles = RESOURCES_CATALOG.filter((r) => r.slug !== resource.slug).slice(0, 2);

  return (
    <div className="bg-[#F4F8FA] min-h-screen py-12 lg:py-16 text-[#162C3D]">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 type-body-sm font-medium text-[#556C7D] hover:text-[#062B47]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t({ en: 'Back to Resources', id: 'Kembali ke Wawasan' })}</span>
        </Link>

        <div className="nusa-card p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2 type-meta text-[#556C7D]">
            <span className="font-semibold text-[#0B639F]">{resource.category}</span>
            <span aria-hidden="true">·</span>
            <span>{resource.contentLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{resource.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{resource.readTime}</span>
          </div>

          <h1 className="type-page-title text-[#062B47] text-balance">{resource.title}</h1>
          <p className="type-lead text-[#556C7D]">{resource.summary}</p>

          <div className="pt-6 border-t border-[#DCE7EE] space-y-6">
            {resource.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="type-subsection-title text-[#062B47]">{sec.heading}</h2>
                <p className="type-body text-[#162C3D]">{sec.body}</p>
              </section>
            ))}
          </div>

          <div className="pt-6 border-t border-[#DCE7EE] flex flex-wrap items-center justify-between gap-4">
            <p className="type-meta text-[#556C7D]">
              {t({
                en: 'Published by NUSA · PT. PALAPA NUSATECH ASIA.',
                id: 'Diterbitkan oleh NUSA · PT. PALAPA NUSATECH ASIA.',
              })}
            </p>
            <Link
              to="/app"
              className="type-body-sm font-semibold text-[#0B639F] hover:text-[#062B47]"
            >
              {t({ en: 'Open NUSA Platform →', id: 'Buka Platform NUSA →' })}
            </Link>
          </div>
        </div>

        <div className="nusa-card p-6 sm:p-8 space-y-4">
          <h2 className="type-subsection-title text-[#062B47]">
            {t({ en: 'Related Resources', id: 'Artikel Terkait' })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedArticles.map((item) => (
              <Link
                key={item.slug}
                to={`/resources/${item.slug}`}
                className="bg-[#F4F8FA] border border-[#DCE7EE] hover:border-[#0B639F] rounded-xl p-5 space-y-2 transition-colors block"
              >
                <p className="type-meta font-semibold text-[#0B639F]">{item.category}</p>
                <h3 className="font-display text-base font-bold text-[#062B47]">{item.title}</h3>
                <span className="inline-flex items-center gap-1 type-meta font-semibold text-[#062B47]">
                  <span>{t({ en: 'Read Article', id: 'Baca Artikel' })}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
