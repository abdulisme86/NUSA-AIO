import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SoftwarePreview } from '../../components/shared/SoftwarePreview';
import { StatusLabel } from '../../components/shared/StatusLabel';
import {
  PRODUCT_CATEGORIES,
  PRODUCTS_CATALOG,
  type ProductCategory,
  type ProductStatus,
} from '../../data/products';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | ProductStatus>('All');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS_CATALOG.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && p.status !== selectedStatus) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory, selectedStatus]);

  return (
    <div className="bg-[#F4F8FA] min-h-screen text-[#162C3D]">
      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="type-eyebrow text-[#0B639F]">NUSA CAPABILITY SUITES</p>
          <h1 className="type-page-title text-[#062B47] text-balance">
            Connected Suites Inside One Unified Platform.
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            Explore the core functional suites available inside NUSA. Status labels distinguish
            active capabilities from areas in development or planned on our roadmap.
          </p>
        </div>
      </section>

      <section className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="nusa-card p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#556C7D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search capabilities..."
                aria-label="Search capabilities"
                className="w-full pl-10 pr-3.5 py-2.5 text-base sm:text-[0.9375rem] bg-[#F4F8FA] border border-[#DCE7EE] rounded-lg focus:outline-none focus:border-[#0B639F]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F8FA] border border-[#DCE7EE] rounded-lg">
              {(['All', 'Available', 'In Development', 'Planned'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    selectedStatus === status
                      ? 'bg-[#062B47] text-white'
                      : 'text-[#556C7D] hover:text-[#062B47]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#DCE7EE]">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#062B47] text-white border-[#062B47]'
                  : 'bg-white text-[#162C3D] border-[#DCE7EE] hover:border-[#0B639F]'
              }`}
            >
              All Categories
            </button>
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#062B47] text-white border-[#062B47]'
                    : 'bg-white text-[#162C3D] border-[#DCE7EE] hover:border-[#0B639F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="nusa-card p-10 text-center space-y-3">
            <p className="type-card-title text-[#062B47]">No capabilities match your current filters</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedStatus('All');
              }}
              className="px-5 py-2.5 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <article
                key={product.slug}
                className="nusa-card overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="p-4 bg-[#E6F5F6]/50 border-b border-[#DCE7EE]">
                    <SoftwarePreview module={product.previewModule} compact />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 type-meta">
                      <span className="text-[#0B639F] font-semibold truncate">{product.category}</span>
                      <StatusLabel status={product.status} />
                    </div>
                    <h2 className="type-card-title text-[#062B47]">{product.name}</h2>
                    <p className="type-body-sm text-[#556C7D]">{product.shortDescription}</p>
                    <ul className="pt-3 border-t border-[#DCE7EE] space-y-1.5">
                      {product.keyCapabilities.map((cap) => (
                        <li key={cap} className="type-meta text-[#162C3D] flex items-start gap-2">
                          <span className="text-[#0E9AA7] font-mono" aria-hidden="true">·</span>
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-[#DCE7EE] bg-white flex items-center justify-between">
                  <Link
                    to={`/products/${product.slug}`}
                    className="inline-flex items-center gap-1.5 type-body-sm font-semibold text-[#0B639F] hover:text-[#062B47]"
                  >
                    <span>Explore Suite</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/contact?inquiry=demo&product=${encodeURIComponent(product.name)}`}
                    className="type-body-sm font-semibold text-[#062B47] hover:text-[#0B639F]"
                  >
                    Discuss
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
