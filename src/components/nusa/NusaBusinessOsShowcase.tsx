import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  FileText,
  GitBranch,
  LayoutGrid,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { FLAGSHIP_PRODUCT } from '../../data/nusaLandingData';

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  overview: LayoutGrid,
  people: Users,
  workflows: GitBranch,
  information: FileText,
  intelligence: BarChart3,
};

export function NusaBusinessOsShowcase() {
  const [activeId, setActiveId] = useState<string>(FLAGSHIP_PRODUCT.modules[0].id);
  const [modalOpen, setModalOpen] = useState(false);

  const activeModule =
    FLAGSHIP_PRODUCT.modules.find((m) => m.id === activeId) ?? FLAGSHIP_PRODUCT.modules[0];

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  const scrollToContact = () => {
    setModalOpen(false);
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Product copy */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5">
            <p className="type-eyebrow text-[#1769C2]">{FLAGSHIP_PRODUCT.label}</p>
            <h3 className="type-section-title text-[#101B2B]">{FLAGSHIP_PRODUCT.name}</h3>
            <p className="font-display text-[1.1875rem] font-medium text-[#1769C2]">
              {FLAGSHIP_PRODUCT.tagline}
            </p>
          </div>

          <p className="type-lead text-[#3A4859]">{FLAGSHIP_PRODUCT.description}</p>

          <div className="space-y-1.5 pt-2 border-t border-[#D6E3F4]">
            <p className="type-meta text-[#5C6B7E]">
              Modular ecosystem preview · Select a domain to inspect
            </p>
            <div className="flex flex-col divide-y divide-[#D6E3F4]/80" role="tablist" aria-label="NUSA Business OS modules">
              {FLAGSHIP_PRODUCT.modules.map((mod) => {
                const Icon = MODULE_ICONS[mod.id] ?? LayoutGrid;
                const isActive = mod.id === activeModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveId(mod.id)}
                    className={`w-full text-left py-3 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 transition-colors ${
                      isActive
                        ? 'text-[#101B2B] bg-white/80'
                        : 'text-[#3A4859] hover:text-[#101B2B] hover:bg-white/40'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#1769C2]' : 'text-[#5C6B7E]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-display text-[14.5px] font-semibold truncate">
                        {mod.name}
                      </span>
                    </span>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isActive ? 'text-[#1769C2] translate-x-0.5' : 'text-[#9BA8B8]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="type-button inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#101B2B] hover:bg-[#1769C2] text-white transition-colors"
            >
              <span>Explore Product</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <Link
              to="/app"
              className="type-button inline-flex items-center gap-1.5 text-[#1769C2] hover:text-[#101B2B] transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Interactive software dashboard frame */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#CEDBE9] bg-white overflow-hidden shadow-[0_24px_56px_-28px_rgba(16,27,43,0.2)]">
            {/* Browser chrome */}
            <div className="px-4 py-3 bg-[#F7F8FA] border-b border-[#E3E8EF] flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
              </div>
              <div className="px-3 py-1 rounded-md bg-white border border-[#E3E8EF] text-[12px] font-mono text-[#5C6B7E] truncate max-w-[260px]">
                nusatech.asia/business-os/{activeModule.id}
              </div>
              <span className="text-[11px] font-medium text-[#5C6B7E] hidden sm:inline whitespace-nowrap">
                Interface Preview
              </span>
            </div>

            {/* Mock application body */}
            <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[410px]">
              {/* Left compact sidebar */}
              <div className="sm:col-span-4 bg-[#101B2B] text-white p-4 sm:p-5 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="pb-3.5 border-b border-white/10">
                    <p className="font-display text-[13px] font-bold tracking-[0.06em] text-white">
                      NUSA BUSINESS OS
                    </p>
                    <p className="text-[12px] text-white/55 mt-0.5">Illustrative Workspace</p>
                  </div>

                  <div className="flex sm:flex-col gap-1 overflow-x-auto pb-1 sm:pb-0">
                    {FLAGSHIP_PRODUCT.modules.map((mod) => {
                      const Icon = MODULE_ICONS[mod.id] ?? LayoutGrid;
                      const isActive = mod.id === activeModule.id;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => setActiveId(mod.id)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12.5px] font-medium text-left transition-colors whitespace-nowrap sm:whitespace-normal shrink-0 ${
                            isActive
                              ? 'bg-[#1769C2] text-white'
                              : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{mod.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="hidden sm:block pt-4 border-t border-white/10 text-[11.5px] text-white/50">
                  Interactive sample view showing modular navigation structure.
                </div>
              </div>

              {/* Active module canvas */}
              <div className="sm:col-span-8 p-5 sm:p-7 flex flex-col justify-between gap-6 bg-white">
                <div className="space-y-5">
                  <div className="space-y-1.5 border-b border-[#E3E8EF] pb-4">
                    <p className="type-eyebrow text-[#0EA5C6]">Active View</p>
                    <h4 className="font-display text-[1.25rem] font-bold text-[#101B2B]">
                      {activeModule.name}
                    </h4>
                    <p className="type-body-sm text-[#5C6B7E]">{activeModule.headline}</p>
                  </div>

                  {/* Flat metric strip */}
                  <div className="grid grid-cols-3 gap-4 py-1">
                    {activeModule.metrics.map((metric) => (
                      <div key={metric.label} className="space-y-1 min-w-0">
                        <p className="font-display text-[1.375rem] sm:text-[1.625rem] font-bold text-[#101B2B] tabular-nums leading-none">
                          {metric.value}
                        </p>
                        <p className="text-[12px] text-[#5C6B7E] truncate">{metric.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Clean horizontal hairline rows */}
                  <div className="pt-2">
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#5C6B7E] mb-2">
                      Sample Items
                    </p>
                    <ul className="divide-y divide-[#E3E8EF] border-y border-[#E3E8EF]">
                      {activeModule.items.map((item) => (
                        <li
                          key={item.title}
                          className="py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[#101B2B] truncate">
                              {item.title}
                            </p>
                            <p className="text-[12px] text-[#5C6B7E]">{item.area}</p>
                          </div>
                          <span className="text-[12px] font-medium text-[#1769C2] whitespace-nowrap">
                            {item.state}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2 text-[12px] text-[#5C6B7E]">
                  <span>Sample values for product illustration</span>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="font-semibold text-[#1769C2] hover:text-[#101B2B] transition-colors whitespace-nowrap"
                  >
                    Product Overview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible Product Overview Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nusa-bos-modal-title"
          className="fixed inset-0 z-[80] bg-[#101B2B]/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white border border-[#E3E8EF] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 sm:px-8 py-6 bg-[#101B2B] text-white flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="type-eyebrow text-[#66C2D9]">{FLAGSHIP_PRODUCT.label}</p>
                <h3 id="nusa-bos-modal-title" className="type-subsection-title text-white">
                  {FLAGSHIP_PRODUCT.name}
                </h3>
                <p className="type-body-sm text-white/75">{FLAGSHIP_PRODUCT.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close product overview"
                className="w-9 h-9 rounded-lg border border-white/20 flex items-center justify-center text-white/85 hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <p className="type-body text-[#3A4859]">{FLAGSHIP_PRODUCT.description}</p>

              <div className="space-y-3">
                <h4 className="type-eyebrow text-[#5C6B7E]">Included Ecosystem Domains</h4>
                <div className="divide-y divide-[#E3E8EF] border-y border-[#E3E8EF]">
                  {FLAGSHIP_PRODUCT.modules.map((mod) => (
                    <div key={mod.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className="font-display text-[14.5px] font-semibold text-[#101B2B]">
                        {mod.name}
                      </span>
                      <span className="type-body-sm text-[#5C6B7E] sm:text-right">
                        {mod.headline}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                  to="/app"
                  onClick={() => setModalOpen(false)}
                  className="type-button inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1769C2] hover:bg-[#1256A1] text-white transition-colors"
                >
                  <span>Open NUSA Workspace</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="type-button inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#E3E8EF] text-[#101B2B] hover:border-[#1769C2] hover:text-[#1769C2] transition-colors"
                >
                  <span>Request a Walkthrough</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
