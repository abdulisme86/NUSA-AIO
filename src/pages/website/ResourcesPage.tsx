import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  RESOURCE_CATEGORIES,
  RESOURCES_CATALOG,
  type ResourceCategory,
} from '../../data/resources';

export function ResourcesPage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ResourceCategory>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESOURCES_CATALOG.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'RESOURCES & INSIGHTS', id: 'WAWASAN & PANDUAN' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance">
            {t({
              en: 'Perspectives on Connected Ecosystems & Applied AI.',
              id: 'Perspektif Ekosistem Terhubung & Penerapan AI.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            {t({
              en: 'Guides from NUSA covering unified business operations, document governance, API-first integration, human-AI oversight, and regional expansion across Asia.',
              id: 'Panduan dari NUSA mengenai operasional bisnis terpadu, tata kelola dokumen, integrasi API, pengawasan manusia-AI, dan ekspansi regional di Asia.',
            })}
          </p>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="nusa-card p-5 space-y-4">
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-[#556C7D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t({
                en: 'Search guides or topics...',
                id: 'Cari panduan atau topik...',
              })}
              aria-label="Search resources"
              className="w-full pl-10 pr-3.5 py-2.5 text-base sm:text-[0.9375rem] bg-[#F4F8FA] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                category === 'All'
                  ? 'bg-[#062B47] text-white border-[#062B47]'
                  : 'bg-white text-[#162C3D] border-[#DCE7EE] hover:border-[#0B639F]'
              }`}
            >
              {t({ en: 'All Topics', id: 'Semua Topik' })}
            </button>
            {RESOURCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#062B47] text-white border-[#062B47]'
                    : 'bg-white text-[#162C3D] border-[#DCE7EE] hover:border-[#0B639F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="nusa-card p-10 text-center space-y-3">
            <p className="type-card-title text-[#062B47]">
              {t({ en: 'No articles match your filter', id: 'Tidak ada artikel yang sesuai filter' })}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="px-4 py-2 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg cursor-pointer"
            >
              {t({ en: 'Reset Filters', id: 'Atur Ulang Filter' })}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((item) => (
              <article
                key={item.slug}
                className="nusa-card p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 type-meta text-[#556C7D]">
                    <span className="font-semibold text-[#0B639F]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.contentLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTime}</span>
                  </div>
                  <h2 className="type-card-title text-[#062B47]">{item.title}</h2>
                  <p className="type-body-sm text-[#556C7D]">{item.summary}</p>
                </div>
                <div className="pt-3 border-t border-[#DCE7EE]">
                  <Link
                    to={`/resources/${item.slug}`}
                    className="inline-flex items-center gap-1.5 type-body-sm font-semibold text-[#0B639F] hover:text-[#062B47]"
                  >
                    <span>{t({ en: 'Read Article', id: 'Baca Artikel' })}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
