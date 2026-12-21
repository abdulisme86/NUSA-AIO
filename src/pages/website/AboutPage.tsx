import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NusaEcosystemDiagram } from '../../components/marketing/NusaEcosystemDiagram';
import { useLanguage } from '../../contexts/LanguageContext';
import { NUSA_HERO, NUSA_VISION_MISSION } from '../../data/nusaContent';
import { SITE_CONFIG } from '../../data/siteConfig';

export function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="bg-white text-[#162C3D]">
      {/* Company Overview */}
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="type-eyebrow text-[#0B639F]">
              {t({ en: 'ABOUT NUSA · PT. PALAPA NUSATECH ASIA', id: 'TENTANG NUSA · PT. PALAPA NUSATECH ASIA' })}
            </p>
            <h1 className="type-page-title text-[#062B47] text-balance">
              {t(NUSA_HERO.headline)}
            </h1>
            <p className="type-lead text-[#162C3D]">
              {t({
                en: 'NUSA is an Indonesian technology company focused on developing intelligent digital solutions, connected systems, AI-assisted operations, and scalable platforms for organizations across Indonesia and Asia.',
                id: 'NUSA adalah perusahaan teknologi Indonesia yang berfokus mengembangkan solusi digital cerdas, sistem terhubung, operasional berbantuan AI, dan platform yang dapat diskalakan untuk organisasi di Indonesia dan Asia.',
              })}
            </p>
            <p className="type-body text-[#556C7D]">
              {t({
                en: 'Guided by our philosophy — From the Legacy of Palapa to the Future of Asia — we unite people, business knowledge, processes, and applied technology inside one cohesive ecosystem.',
                id: 'Berlandaskan filosofi kami — Dari Warisan Palapa Menuju Masa Depan Asia — kami menyatukan manusia, pengetahuan bisnis, proses, dan teknologi dalam satu ekosistem terpadu.',
              })}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/roadmap"
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
              >
                <span>{t({ en: 'View Development Roadmap', id: 'Lihat Peta Jalan' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-[#062B47] bg-white hover:bg-[#E6F5F6] border border-[#DCE7EE] rounded-lg transition-colors"
              >
                <span>{t({ en: 'Contact Our Team', id: 'Hubungi Tim Kami' })}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-[#DCE7EE] bg-white p-3">
              <img
                src={SITE_CONFIG.assets.nusaBrandPoster}
                alt="NUSA — Uniting Nusantara. Connecting Asia. Official Corporate Brand Poster"
                className="w-full h-auto rounded-lg object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Philosophy */}
      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="bg-[#062B47] text-white rounded-xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="type-eyebrow text-[#5fd4de]">{t({ en: 'OUR VISION', id: 'VISI KAMI' })}</p>
              <blockquote className="type-subsection-title text-white leading-snug">
                &ldquo;{t(NUSA_VISION_MISSION.vision)}&rdquo;
              </blockquote>
            </div>
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/15 pt-5 lg:pt-0 lg:pl-8 space-y-1.5">
              <p className="type-eyebrow text-[#5fd4de]">{t({ en: 'PHILOSOPHY', id: 'FILOSOFI' })}</p>
              <p className="font-display text-lg font-bold text-white leading-snug">
                {t(NUSA_VISION_MISSION.philosophy)}
              </p>
              <p className="type-body-sm text-[#DCE7EE]/80 pt-1">
                {t(NUSA_HERO.originNote)}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <p className="type-eyebrow text-[#0B639F]">{t({ en: 'OUR MISSION', id: 'MISI KAMI' })}</p>
              <h2 className="type-section-title text-[#062B47]">
                {t({
                  en: 'Seven Commitments Guiding NUSA',
                  id: 'Tujuh Komitmen Utama NUSA',
                })}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {NUSA_VISION_MISSION.missions.map((m) => (
                <div key={m.code} className="nusa-card p-6 space-y-2">
                  <p className="font-mono text-xs font-semibold text-[#0E9AA7] tabular-nums">
                    {m.code}
                  </p>
                  <p className="type-body text-[#062B47] font-semibold">{t(m.text)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="type-eyebrow text-[#0B639F]">{t({ en: 'CORE PRINCIPLES', id: 'PRINSIP UTAMA' })}</p>
            <h2 className="type-section-title text-[#062B47]">
              {t({ en: 'Six Principles Behind Our Technology', id: 'Enam Prinsip di Balik Teknologi Kami' })}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {NUSA_VISION_MISSION.principles.map((val) => (
              <div key={val.title.en} className="nusa-card p-6 space-y-2">
                <h3 className="type-card-title text-[#062B47]">{t(val.title)}</h3>
                <p className="type-body-sm text-[#556C7D]">{t(val.detail)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ecosystem Diagram */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="type-eyebrow text-[#0B639F]">{t({ en: 'ONE UNIFIED PLATFORM', id: 'SATU PLATFORM TERPADU' })}</p>
            <h2 className="type-section-title text-[#062B47]">
              {t({ en: 'Connected Architecture Built for Expansion.', id: 'Arsitektur Terhubung yang Siap Berkembang.' })}
            </h2>
          </div>
          <NusaEcosystemDiagram />
        </div>
      </section>
    </div>
  );
}
