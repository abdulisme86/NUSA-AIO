import React from 'react';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NusaAiShowcase } from '../../components/marketing/NusaAiShowcase';
import { useLanguage } from '../../contexts/LanguageContext';

export function PakBosPage() {
  const { t } = useLanguage();

  const safeguards = [
    {
      icon: Lock,
      title: { en: 'Strict Organization & Role Scoping', id: 'Batasan Organisasi & Peran Pengguna' },
      detail: {
        en: 'Every AI assistant retrieves only company records, approved SOPs, and project context that the signed-in user is authorized to access.',
        id: 'Setiap asisten AI hanya mengakses catatan, SOP resmi, dan konteks proyek sesuai hak akses pengguna di dalam organisasinya.',
      },
    },
    {
      icon: UserCheck,
      title: { en: 'Human Accountability First', id: 'Keputusan Tetap di Tangan Manusia' },
      detail: {
        en: 'Briefings, research summaries, and drafted actions prepared by AI assistants always wait for human review before any commitment or approval proceeds.',
        id: 'Ringkasan, hasil riset, dan draf yang disiapkan asisten AI selalu menunggu peninjauan manusia sebelum keputusan dijalankan.',
      },
    },
    {
      icon: ShieldCheck,
      title: { en: 'Grounded in Company Knowledge', id: 'Berbasis Pengetahuan Resmi Perusahaan' },
      detail: {
        en: 'Responses connect directly to indexed company documents, policies, and operational records rather than unverified assumptions.',
        id: 'Jawaban berlandaskan dokumen resmi, kebijakan internal, dan catatan operasional terindeks, bukan perkiraan tanpa sumber.',
      },
    },
  ];

  return (
    <div className="bg-white text-[#162C3D]">
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'NUSA AI ASSISTANTS · POWERED BY PALAPA', id: 'ASISTEN AI NUSA · POWERED BY PALAPA' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance max-w-4xl">
            {t({
              en: 'Specialized AI Assistants Working Alongside Your Team.',
              id: 'Asisten AI Spesialis yang Mendampingi Tim Anda.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            {t({
              en: 'Built inside the unified NUSA platform and powered by Palapa, our role-scoped AI assistants accelerate executive briefings, research, drafting, analysis, and operational coordination under human supervision.',
              id: 'Tersedia di dalam satu platform NUSA dan didukung oleh Palapa, asisten AI spesialis membantu ringkasan eksekutif, riset, penyusunan draf, analisis, dan koordinasi operasional di bawah kendali manusia.',
            })}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/app/ai-assistants"
              className="inline-flex items-center gap-2 px-6 py-3 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Open AI Assistants', id: 'Buka Asisten AI' })}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/capabilities"
              className="inline-flex items-center gap-2 px-6 py-3 type-button text-[#062B47] bg-white hover:bg-[#E6F5F6] border border-[#DCE7EE] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Explore All Capabilities', id: 'Lihat Semua Kapabilitas' })}</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
          <NusaAiShowcase hideCta />
        </div>
      </section>

      {/* Governance & Safeguards */}
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="type-eyebrow text-[#0B639F]">
              {t({ en: 'HUMAN-AI GOVERNANCE', id: 'TATA KELOLA MANUSIA-AI' })}
            </p>
            <h2 className="type-section-title text-[#062B47]">
              {t({
                en: 'Designed for Business Accountability.',
                id: 'Dirancang untuk Akuntabilitas Bisnis.',
              })}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {safeguards.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title.en} className="nusa-card p-6 space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#E6F5F6] text-[#0E9AA7] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="type-card-title text-[#062B47]">{t(item.title)}</h3>
                  <p className="type-body-sm text-[#556C7D]">{t(item.detail)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#062B47] text-white py-16">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <p className="type-eyebrow text-[#5fd4de]">NUSA · POWERED BY PALAPA</p>
            <h2 className="type-section-title text-white">
              {t({
                en: 'Bring Grounded AI Assistance Into Daily Operations.',
                id: 'Hadirkan Asisten AI Terotorisasi ke Operasional Harian Anda.',
              })}
            </h2>
            <p className="type-body text-[#DCE7EE]/85 flex items-center gap-2 pt-1">
              <CheckCircle2 className="w-4 h-4 text-[#0E9AA7] shrink-0" aria-hidden="true" />
              <span>
                {t({
                  en: 'Included directly inside the unified NUSA application.',
                  id: 'Tersedia langsung di dalam aplikasi terpadu NUSA.',
                })}
              </span>
            </p>
          </div>
          <Link
            to="/app/ai-assistants"
            className="inline-flex items-center gap-2 px-6 py-3.5 type-button text-[#062B47] bg-white hover:bg-[#E6F5F6] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>{t({ en: 'Launch AI Assistants', id: 'Buka Asisten AI' })}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
