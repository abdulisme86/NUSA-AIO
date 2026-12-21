import React, { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { INSIGHT_ARTICLES, type InsightArticle } from '../../data/nusaLandingData';

function InsightImage({
  src,
  alt,
  aspectClass,
}: {
  src: string;
  alt: string;
  aspectClass: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-[#EAF2FC] flex items-center justify-center text-[#1769C2]/70 font-display text-sm font-medium`}
      >
        NUSA Editorial Visual
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#EAF2FC]`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function NusaInsightsSection() {
  const [activeArticle, setActiveArticle] = useState<InsightArticle | null>(null);

  const featured = INSIGHT_ARTICLES.find((a) => a.featured) ?? INSIGHT_ARTICLES[0];
  const rest = INSIGHT_ARTICLES.filter((a) => a.id !== featured.id);

  useEffect(() => {
    if (!activeArticle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeArticle]);

  return (
    <>
      <div className="space-y-8">
        {/* Featured article */}
        <article className="nusa-surface-card overflow-hidden group grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <InsightImage
              src={featured.image}
              alt={featured.imageAlt}
              aspectClass="aspect-[16/9] lg:h-full"
            />
          </div>
          <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-[12.5px] font-medium text-[#5C6B7E]">
                <span className="text-[#1769C2] font-semibold">{featured.category}</span>
                <span className="mx-2 text-[#CBD5E1]">·</span>
                <span>{featured.dateLabel}</span>
              </p>
              <h3 className="type-subsection-title text-[#101B2B] group-hover:text-[#1769C2] transition-colors">
                {featured.title}
              </h3>
              <p className="type-body text-[#3A4859]">{featured.excerpt}</p>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#E3E8EF]">
              <span className="text-[12.5px] text-[#5C6B7E]">{featured.readTime}</span>
              <button
                type="button"
                onClick={() => setActiveArticle(featured)}
                className="type-button inline-flex items-center gap-1.5 text-[#1769C2] hover:text-[#101B2B] transition-colors"
              >
                <span>Read More</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>

        {/* Secondary editorial cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rest.map((article) => (
            <article
              key={article.id}
              className="nusa-surface-card overflow-hidden group flex flex-col justify-between"
            >
              <div>
                <InsightImage
                  src={article.image}
                  alt={article.imageAlt}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6 space-y-3">
                  <p className="text-[12px] font-medium text-[#5C6B7E]">
                    <span className="text-[#1769C2] font-semibold">{article.category}</span>
                    <span className="mx-1.5 text-[#CBD5E1]">·</span>
                    <span>{article.dateLabel}</span>
                  </p>
                  <h3 className="type-card-title text-[#101B2B] group-hover:text-[#1769C2] transition-colors">
                    {article.title}
                  </h3>
                  <p className="type-body-sm text-[#3A4859]">{article.excerpt}</p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 flex items-center justify-between border-t border-[#F0F3F7]">
                <span className="text-[12px] text-[#5C6B7E]">{article.readTime}</span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="font-display text-[13.5px] font-semibold inline-flex items-center gap-1.5 text-[#1769C2] hover:text-[#101B2B] transition-colors"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="type-meta text-[#5C6B7E]">
          Editorial Preview Notice: Entries shown above are placeholder topics illustrating the layout and reading experience prior to formal publication.
        </p>
      </div>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nusa-article-modal-title"
          className="fixed inset-0 z-[80] bg-[#101B2B]/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white border border-[#E3E8EF] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <InsightImage
                src={activeArticle.image}
                alt={activeArticle.imageAlt}
                aspectClass="aspect-[16/9]"
              />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article preview"
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-[#101B2B]/80 text-white hover:bg-[#101B2B] flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <p className="text-[12.5px] font-medium text-[#5C6B7E]">
                <span className="text-[#1769C2] font-semibold">{activeArticle.category}</span>
                <span className="mx-2 text-[#CBD5E1]">·</span>
                <span>{activeArticle.dateLabel}</span>
                <span className="mx-2 text-[#CBD5E1]">·</span>
                <span>{activeArticle.readTime}</span>
              </p>

              <h3 id="nusa-article-modal-title" className="type-subsection-title text-[#101B2B]">
                {activeArticle.title}
              </h3>

              <div className="space-y-4">
                {activeArticle.body.map((paragraph, idx) => (
                  <p key={idx} className="type-body text-[#3A4859]">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E3E8EF] flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="type-button px-5 py-2.5 rounded-lg bg-[#101B2B] hover:bg-[#1769C2] text-white transition-colors"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
