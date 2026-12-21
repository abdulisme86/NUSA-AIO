import React from 'react';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Database,
  Globe,
  Network,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import {
  FULL_AI_ASSISTANT_ROSTER,
  NUSA_HERO,
  NUSA_VISION_MISSION,
  PALAPA_INTELLIGENCE_LAYER,
} from '../../data/nusaContent';
import { SITE_CONFIG } from '../../data/siteConfig';
import { WorkplaceAdminView } from './WorkplaceAdminView';

export function NusaCompanyView() {
  const { t } = useLanguage();
  const { activeWorkspace } = useWorkplaceAuth();

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E3E8EF] rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2.5">
          <p className="type-eyebrow text-[#1769C2]">
            {activeWorkspace ? activeWorkspace.name.toUpperCase() : 'COMPANY PROFILE'}
          </p>
          <h1 className="type-subsection-title font-bold text-[#101B2B]">
            {t({ en: 'Company & Governance', id: 'Perusahaan & Tata Kelola' })}
          </h1>
          <p className="type-body-sm text-[#5C6B7E] max-w-2xl">
            {t({
              en: 'Central reference for organizational profile, strategic direction, corporate policies, and governance standards across your NUSA account.',
              id: 'Referensi utama profil organisasi, arah strategis, kebijakan perusahaan, dan standar tata kelola di akun NUSA Anda.',
            })}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/app/documents"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1769C2] hover:bg-[#101B2B] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Open Corporate Documents', id: 'Buka Dokumen Perusahaan' })}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/app/people"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#101B2B] bg-[#F7F8FA] hover:bg-[#EAF2FC] border border-[#E3E8EF] rounded-lg transition-colors"
            >
              <span>{t({ en: 'Manage People & Teams', id: 'Kelola Tim & Organisasi' })}</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-4 bg-[#F7F8FA] border border-[#E3E8EF] rounded-xl p-4 space-y-1.5 text-sm">
          <p className="font-mono text-[11px] font-semibold text-[#0EA5C6]">LEGAL IDENTITY</p>
          <p className="font-display font-bold text-[#101B2B]">{SITE_CONFIG.legalEntity}</p>
          <p className="text-[#5C6B7E]">{t(NUSA_HERO.originNote)}</p>
          <p className="type-meta text-[#5C6B7E] pt-2 border-t border-[#E3E8EF]">
            Sector: {activeWorkspace?.industrySector ?? 'Technology & Business Operations'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#101B2B] text-white rounded-xl p-6 space-y-3">
          <p className="type-eyebrow text-[#66C2D9]">{t({ en: 'VISION & PHILOSOPHY', id: 'VISI & FILOSOFI' })}</p>
          <p className="font-display text-lg font-bold leading-snug">
            &ldquo;{t(NUSA_VISION_MISSION.vision)}&rdquo;
          </p>
          <p className="type-body-sm text-[#E3E8EF]/80 pt-2 border-t border-white/15">
            {t(NUSA_VISION_MISSION.philosophy)}
          </p>
        </div>

        <div className="bg-white border border-[#E3E8EF] rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#101B2B]">
            <Building2 className="w-4 h-4 text-[#0EA5C6]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold">
              {t({ en: 'Operating Principles', id: 'Prinsip Operasional' })}
            </h2>
          </div>
          <ul className="divide-y divide-[#E3E8EF]">
            {NUSA_VISION_MISSION.principles.slice(0, 4).map((p) => (
              <li key={p.title.en} className="py-2.5">
                <p className="text-sm font-semibold text-[#101B2B]">{t(p.title)}</p>
                <p className="type-meta text-[#5C6B7E]">{t(p.detail)}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function NusaPeopleView() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E3E8EF] rounded-2xl p-6 space-y-2">
        <p className="type-eyebrow text-[#1769C2]">
          {t({ en: 'PEOPLE, TEAMS & AI GOVERNANCE', id: 'TIM, ORGANISASI & TATA KELOLA AI' })}
        </p>
        <h1 className="type-subsection-title font-bold text-[#101B2B]">
          {t({ en: 'People & Teams', id: 'Tim & Organisasi' })}
        </h1>
        <p className="type-body-sm text-[#5C6B7E] max-w-3xl">
          {t({
            en: 'Manage internal staff, partner access, invitations, and role permissions alongside authorized AI assistants assisting your organization.',
            id: 'Kelola staf internal, akses mitra, undangan anggota, serta izin peran berdampingan dengan asisten AI yang terotorisasi.',
          })}
        </p>
      </div>

      {/* Live Organization Roster, Invites & Audit Log */}
      <WorkplaceAdminView />

      {/* Authorized AI Assistant Roster */}
      <section className="bg-white border border-[#E3E8EF] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EAF2FC] text-[#0EA5C6] flex items-center justify-center">
              <Bot className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#101B2B]">
                {t({ en: 'Authorized AI Assistants', id: 'Asisten AI Terotorisasi' })}
              </h2>
              <p className="type-meta text-[#5C6B7E]">
                {t({
                  en: 'Strictly read/draft scoped under human sign-off',
                  id: 'Dibatasi untuk baca/draf di bawah persetujuan manusia',
                })}
              </p>
            </div>
          </div>
          <Link
            to="/app/ai-assistants"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769C2] hover:text-[#101B2B]"
          >
            <span>{t({ en: 'Open AI Assistants', id: 'Buka Asisten AI' })}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {FULL_AI_ASSISTANT_ROSTER.map((item) => (
            <div
              key={item.en}
              className="bg-[#F7F8FA] border border-[#E3E8EF] rounded-lg px-4 py-3 flex items-center justify-between gap-2"
            >
              <span className="text-sm font-medium text-[#101B2B]">{t(item)}</span>
              <span className="font-mono text-[11px] text-[#0EA5C6] shrink-0">Scoped</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E3E8EF] flex items-center gap-2 type-meta text-[#5C6B7E]">
          <Users className="w-4 h-4 text-[#1769C2] shrink-0" aria-hidden="true" />
          <span>
            {t({
              en: 'Human members remain fully accountable for approvals, external messages, and policy changes.',
              id: 'Anggota manusia tetap bertanggung jawab penuh atas persetujuan, komunikasi eksternal, dan perubahan kebijakan.',
            })}
          </span>
        </div>
      </section>
    </div>
  );
}

const CONNECTOR_CATALOG = [
  {
    name: 'REST API Gateway',
    category: 'Platform API',
    status: 'Active',
    description: 'Authenticated JSON endpoints connecting organization records, documents, and tasks.',
  },
  {
    name: 'Database & Document Index',
    category: 'Core Storage',
    status: 'Active',
    description: 'Protected cloud relational storage and indexed search for authorized AI retrieval.',
  },
  {
    name: 'Webhooks & Event Streams',
    category: 'Automation',
    status: 'In Progress',
    description: 'Outbound signed event notifications for task updates, approvals, and project changes.',
  },
  {
    name: 'Accounting & ERP Bridges',
    category: 'Finance Systems',
    status: 'Planned',
    description: 'Structured connectors syncing purchase orders, vendor records, and reporting summaries.',
  },
  {
    name: 'Email & Messaging Channels',
    category: 'Communications',
    status: 'Planned',
    description: 'Optional notification digests and human-approved dispatch integrations.',
  },
  {
    name: 'Partner Portal Connectors',
    category: 'Regional Expansion',
    status: 'Planned',
    description: 'Federated read/write endpoints for verified partner organizations across Asia.',
  },
];

export function NusaIntegrationsView() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E3E8EF] rounded-2xl p-6 space-y-2">
        <p className="type-eyebrow text-[#1769C2]">
          {t({ en: 'API-FIRST CONNECTIVITY', id: 'KONEKTIVITAS BERBASIS API' })}
        </p>
        <h1 className="type-subsection-title font-bold text-[#101B2B]">
          {t({ en: 'Integrations', id: 'Integrasi' })}
        </h1>
        <p className="type-body-sm text-[#5C6B7E] max-w-3xl">
          {t({
            en: 'Review active API services and upcoming connectors linking NUSA with external software, data stores, and partner platforms.',
            id: 'Tinjau layanan API aktif serta rencana konektor yang menghubungkan NUSA dengan perangkat lunak eksternal, basis data, dan mitra.',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CONNECTOR_CATALOG.map((conn) => (
          <div key={conn.name} className="bg-white border border-[#E3E8EF] rounded-2xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-lg bg-[#EAF2FC] text-[#0EA5C6] flex items-center justify-center">
                  {conn.category === 'Core Storage' ? (
                    <Database className="w-4 h-4" aria-hidden="true" />
                  ) : conn.category === 'Regional Expansion' ? (
                    <Globe className="w-4 h-4" aria-hidden="true" />
                  ) : conn.category === 'Platform API' ? (
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Network className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    conn.status === 'Active'
                      ? 'text-[#0EA5C6]'
                      : conn.status === 'In Progress'
                        ? 'text-[#1769C2]'
                        : 'text-[#5C6B7E]'
                  }`}
                >
                  {conn.status}
                </span>
              </div>
              <p className="type-meta font-semibold text-[#1769C2]">{conn.category}</p>
              <h2 className="font-display text-base font-bold text-[#101B2B]">{conn.name}</h2>
              <p className="type-body-sm text-[#5C6B7E]">{conn.description}</p>
            </div>
            <div className="pt-3 border-t border-[#E3E8EF] flex items-center gap-1.5 text-xs text-[#5C6B7E]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0EA5C6]" aria-hidden="true" />
              <span>Organization-scoped permissions</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#101B2B] text-white rounded-xl p-6 space-y-4">
        <div>
          <p className="type-eyebrow text-[#66C2D9]">POWERED BY PALAPA</p>
          <h2 className="font-display text-lg font-bold text-white mt-0.5">
            {t({ en: 'Enabling Intelligence & Integration Layer', id: 'Lapisan Kecerdasan & Integrasi Teknologi' })}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PALAPA_INTELLIGENCE_LAYER.map((layer) => (
            <div
              key={layer.title.en}
              className="border border-white/15 bg-white/[0.04] rounded-lg p-4 space-y-1"
            >
              <p className="text-sm font-semibold text-white">{t(layer.title)}</p>
              <p className="text-xs text-[#E3E8EF]/80">{t(layer.detail)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
