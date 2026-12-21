import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Lock,
  Network,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { NusaEcosystemDiagram } from '../../components/marketing/NusaEcosystemDiagram';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  PALAPA_INTELLIGENCE_LAYER,
  SECURITY_CONTROLS,
  UNIFIED_APP_MODULES,
} from '../../data/nusaContent';

const MODULE_ICONS: Record<string, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  company: Building2,
  operations: Briefcase,
  projects: FolderKanban,
  people: Users,
  'ai-assistants': Bot,
  documents: FileText,
  analytics: BarChart3,
  integrations: Network,
  settings: Settings,
};

export function PlatformPage() {
  const { t } = useLanguage();

  return (
    <div className="bg-white text-[#162C3D]">
      {/* Capabilities Hero */}
      <section className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="type-eyebrow text-[#0B639F]">
            {t({ en: 'NUSA CAPABILITIES · POWERED BY PALAPA', id: 'KAPABILITAS NUSA · POWERED BY PALAPA' })}
          </p>
          <h1 className="type-page-title text-[#062B47] text-balance max-w-4xl">
            {t({
              en: 'Ten Connected Capabilities. One Unified Ecosystem.',
              id: 'Sepuluh Kapabilitas Terhubung. Satu Ekosistem Terpadu.',
            })}
          </h1>
          <p className="type-lead text-[#556C7D] max-w-3xl">
            {t({
              en: 'Instead of scattering records across disconnected tools, NUSA delivers one cohesive digital platform for leadership, daily operations, projects, teams, documents, analytics, integrations, and AI-assisted execution.',
              id: 'Daripada memecah data ke banyak aplikasi terpisah, NUSA menghadirkan satu platform digital terpadu untuk pimpinan, operasional harian, proyek, tim, dokumen, analitik, integrasi, dan asisten AI.',
            })}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-6 py-3 type-button text-white bg-[#0B639F] hover:bg-[#062B47] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Open NUSA Platform', id: 'Buka Platform NUSA' })}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact?inquiry=demo"
              className="inline-flex items-center gap-2 px-6 py-3 type-button text-[#062B47] bg-white hover:bg-[#E6F5F6] border border-[#DCE7EE] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Request a Walkthrough', id: 'Jadwalkan Diskusi' })}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Unified Ecosystem Diagram */}
      <section className="bg-white border-b border-[#DCE7EE] py-16 lg:py-20">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="type-eyebrow text-[#0B639F]">
              {t({ en: 'UNIFIED ARCHITECTURE', id: 'ARSITEKTUR TERPADU' })}
            </p>
            <h2 className="type-section-title text-[#062B47]">
              {t({
                en: 'How Every Area Shares One Connected Foundation.',
                id: 'Bagaimana Setiap Bagian Berbagi Satu Fondasi Terhubung.',
              })}
            </h2>
          </div>
          <NusaEcosystemDiagram />
        </div>
      </section>

      {/* 10 Customer-Facing Application Areas */}
      <section id="modules" className="bg-[#F4F8FA] border-b border-[#DCE7EE] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="type-eyebrow text-[#0B639F]">
              {t({ en: 'APPLICATION NAVIGATION OVERVIEW', id: 'RINGKASAN MODUL APLIKASI' })}
            </p>
            <h2 className="type-section-title text-[#062B47]">
              {t({
                en: 'Clear, Transparent Scope Across All 10 Platform Areas.',
                id: 'Cakupan yang Jelas di Seluruh 10 Bagian Platform.',
              })}
            </h2>
            <p className="type-body text-[#556C7D]">
              {t({
                en: 'Availability labels distinguish capabilities active inside NUSA today from features currently in progress on our roadmap.',
                id: 'Status ketersediaan membedakan kapabilitas yang sudah aktif digunakan dari fitur yang sedang dikembangkan.',
              })}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {UNIFIED_APP_MODULES.map((mod) => {
              const Icon = MODULE_ICONS[mod.id] ?? LayoutDashboard;
              return (
                <article key={mod.id} className="nusa-card p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-lg bg-[#E6F5F6] text-[#0E9AA7] flex items-center justify-center">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold tabular-nums ${
                          mod.status === 'Active' ? 'text-[#0E9AA7]' : 'text-[#556C7D]'
                        }`}
                      >
                        {mod.status}
                      </span>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] text-[#0B639F] font-semibold tabular-nums">
                        {mod.code}
                      </p>
                      <h3 className="type-card-title text-[#062B47] mt-0.5">{t(mod.name)}</h3>
                    </div>
                    <p className="type-body-sm text-[#556C7D]">{t(mod.summary)}</p>
                  </div>

                  <ul className="pt-3 border-t border-[#DCE7EE] space-y-1.5 text-xs text-[#162C3D]">
                    {mod.features.map((feat) => (
                      <li key={feat.en} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0B639F] shrink-0 mt-1.5" aria-hidden="true" />
                        <span>{t(feat)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Palapa Intelligence & Integration Layer */}
      <section className="bg-[#062B47] text-white border-b border-[#0B3D63] py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="type-eyebrow text-[#5fd4de]">
              {t({ en: 'POWERED BY PALAPA', id: 'DIDUKUNG OLEH PALAPA' })}
            </p>
            <h2 className="type-section-title text-white">
              {t({
                en: 'The Enabling Intelligence & Integration Layer.',
                id: 'Lapisan Kecerdasan & Integrasi Teknologi.',
              })}
            </h2>
            <p className="type-body text-[#DCE7EE]/85">
              {t({
                en: 'Behind the unified NUSA interface, Palapa provides the AI orchestration, document retrieval, contextual reasoning, and API bridges that connect every module cleanly.',
                id: 'Di balik antarmuka NUSA yang sederhana, Palapa menyediakan orkestrasi AI, pencarian dokumen, penalaran kontekstual, dan penghubung API yang menyatukan seluruh modul.',
              })}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PALAPA_INTELLIGENCE_LAYER.map((item, idx) => (
              <div
                key={item.title.en}
                className="border border-white/15 bg-white/[0.04] rounded-xl p-6 space-y-2"
              >
                <p className="font-mono text-xs text-[#5fd4de] tabular-nums">
                  0{idx + 1}
                </p>
                <h3 className="type-card-title text-white">{t(item.title)}</h3>
                <p className="type-body-sm text-[#DCE7EE]/80">{t(item.detail)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Governance */}
      <section className="bg-white py-16 lg:py-22">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="type-eyebrow text-[#0B639F]">
              {t({ en: 'SECURITY & GOVERNANCE', id: 'KEAMANAN & TATA KELOLA' })}
            </p>
            <h2 className="type-section-title text-[#062B47]">
              {t({
                en: 'Built With Clear Boundaries and Accountability.',
                id: 'Dibangun dengan Batasan Jelas dan Akuntabilitas.',
              })}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SECURITY_CONTROLS.map((sec, idx) => {
              const Icon = [Lock, ShieldCheck, Bot, UserCheck, FileText, Building2][idx] ?? Lock;
              return (
                <div key={sec.title.en} className="nusa-card p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[#E6F5F6] text-[#0E9AA7] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#0B639F]">
                      {t(sec.layer)}
                    </span>
                  </div>
                  <h3 className="type-card-title text-[#062B47]">{t(sec.title)}</h3>
                  <p className="type-body-sm text-[#556C7D]">{t(sec.detail)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
