import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../../components/marketing/FaqAccordion';
import { useLanguage } from '../../contexts/LanguageContext';

export function PricingPage() {
  const { t } = useLanguage();

  const models = [
    {
      name: { en: 'Foundation', id: 'Fondasi' },
      audience: { en: 'Growing Teams & Early Pilots', id: 'Tim Berkembang & Pilot Awal' },
      detail: {
        en: 'Core unified platform with Dashboard, Company, Business Operations, Projects, Documents, and initial AI assistant access.',
        id: 'Platform terpadu inti mencakup Dasbor, Perusahaan, Operasional Bisnis, Proyek, Dokumen, dan asisten AI awal.',
      },
      points: [
        { en: 'Unified 10-area interface', id: 'Antarmuka terpadu 10 bagian' },
        { en: 'Role-based team access', id: 'Hak akses tim berbasis peran' },
        { en: 'Document repository & indexing', id: 'Pustaka & pengindeksan dokumen' },
      ],
    },
    {
      name: { en: 'Connected', id: 'Terhubung' },
      audience: { en: 'Multi-Department Organizations', id: 'Organisasi Lintas Departemen' },
      detail: {
        en: 'Expands into specialized AI assistants, cross-department analytics summaries, and structured API connectors.',
        id: 'Diperluas dengan asisten AI spesialis, ringkasan analitik lintas departemen, dan konektor API terstruktur.',
      },
      points: [
        { en: 'Specialized AI assistant catalog', id: 'Katalog asisten AI spesialis' },
        { en: 'Operational analytics snapshots', id: 'Ringkasan analitik operasional' },
        { en: 'REST API & webhook readiness', id: 'Kesiapan REST API & webhook' },
      ],
    },
    {
      name: { en: 'Regional', id: 'Regional' },
      audience: { en: 'Enterprise & Asia Expansion', id: 'Korporasi & Ekspansi Asia' },
      detail: {
        en: 'Designed for multi-organization coordination, external partner hubs, and custom integration governance.',
        id: 'Dirancang untuk koordinasi multi-organisasi, kolaborasi mitra eksternal, dan tata kelola integrasi khusus.',
      },
      points: [
        { en: 'Multi-organization isolation', id: 'Isolasi multi-organisasi' },
        { en: 'Partner & consultant scoping', id: 'Batasan akses mitra & konsultan' },
        { en: 'Dedicated integration planning', id: 'Perencanaan integrasi khusus' },
      ],
    },
  ];

  return (
    <div className="bg-white text-[#162C3D]">
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'DEPLOYMENT OPTIONS · NUSA', id: 'OPSI PENERAPAN · NUSA' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance max-w-4xl">
            {t({
              en: 'Start Lean and Scale With Your Organization.',
              id: 'Mulai Ramping dan Berkembang Sesuai Skala Organisasi.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            {t({
              en: 'NUSA adoption scopes around active teams, data storage, AI assistant governance, and integration needs. Commercial proposals are tailored transparently after a discovery session.',
              id: 'Penerapan NUSA disesuaikan dengan jumlah tim aktif, penyimpanan dokumen, tata kelola asisten AI, dan kebutuhan integrasi perusahaan Anda.',
            })}
          </p>
        </div>
      </section>

      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {models.map((tier, idx) => (
            <article
              key={tier.name.en}
              className={`rounded-xl p-6 flex flex-col justify-between space-y-6 border ${
                idx === 1
                  ? 'bg-[#062B47] text-white border-[#062B47]'
                  : 'bg-white text-[#162C3D] border-[#DCE7EE]'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <h2
                    className={`font-display text-2xl font-extrabold ${
                      idx === 1 ? 'text-white' : 'text-[#062B47]'
                    }`}
                  >
                    {t(tier.name)}
                  </h2>
                  <p
                    className={`text-xs font-semibold mt-1 ${
                      idx === 1 ? 'text-[#5fd4de]' : 'text-[#0B639F]'
                    }`}
                  >
                    {t(tier.audience)}
                  </p>
                </div>
                <p className={`type-body-sm ${idx === 1 ? 'text-[#DCE7EE]/85' : 'text-[#556C7D]'}`}>
                  {t(tier.detail)}
                </p>
                <ul className="space-y-2 text-xs pt-3 border-t border-current/10">
                  {tier.points.map((pt) => (
                    <li key={pt.en} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          idx === 1 ? 'text-[#0E9AA7]' : 'text-[#0B639F]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{t(pt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to={`/contact?inquiry=demo&subject=${encodeURIComponent(`NUSA ${tier.name.en} Scope`)}`}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 type-button rounded-lg transition-colors ${
                  idx === 1
                    ? 'bg-[#0B639F] hover:bg-[#0E9AA7] text-white'
                    : 'bg-[#E6F5F6] hover:bg-[#062B47] text-[#062B47] hover:text-white'
                }`}
              >
                <span>{t({ en: 'Request Scope', id: 'Diskusikan Cakupan' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <p className="type-eyebrow text-[#0B639F]">FAQ</p>
            <h2 className="type-section-title text-[#062B47]">
              {t({ en: 'Frequently Asked Questions', id: 'Pertanyaan yang Sering Diajukan' })}
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>
    </div>
  );
}
