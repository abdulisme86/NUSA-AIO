import React, { useState } from 'react';
import { ArrowRight, Send, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { PAK_BOS_CAPABILITIES } from '../../data/palapaBosContent';
import { SITE_CONFIG } from '../../data/siteConfig';

interface PromptExample {
  id: string;
  userPrompt: { en: string; id: string };
  assistantReply: { en: string; id: string };
  highlights: { en: string[]; id: string[] };
}

const PROMPT_EXAMPLES: PromptExample[] = [
  {
    id: 'summary',
    userPrompt: {
      en: 'Pak BOS, summarize our business performance this month.',
      id: 'Pak BOS, ringkas kinerja bisnis kita bulan ini.',
    },
    assistantReply: {
      en: 'Here is your business overview, including project progress, pending approvals, operational activities, and key performance indicators.',
      id: 'Berikut ringkasan bisnis Anda bulan ini, mencakup progres proyek, persetujuan tertunda, aktivitas operasional, dan indikator KPI utama.',
    },
    highlights: {
      en: [
        'Projects: 14 active initiatives (78% average schedule adherence)',
        'Workflows: 2 approvals pending Management & Governance sign-off',
        'KPI Readiness: 94% SLA adherence across Operations & Process teams',
      ],
      id: [
        'Proyek: 14 inisiatif aktif (rata-rata kepatuhan jadwal 78%)',
        'Alur Kerja: 2 persetujuan menunggu konfirmasi Manajemen & Tata Kelola',
        'Kepatuhan KPI: 94% pencapaian SLA di tim Operasional & Proses',
      ],
    },
  },
  {
    id: 'sop',
    userPrompt: {
      en: 'Find the latest procurement approval workflow SOP.',
      id: 'Temukan SOP terbaru untuk alur persetujuan pengadaan.',
    },
    assistantReply: {
      en: 'Located SOP-PRC-012 (v3.2) inside your authorized Governance & Document Hub.',
      id: 'Ditemukan dokumen SOP-PRC-012 (v3.2) di dalam Pusat Dokumen & Tata Kelola sesuai hak akses Anda.',
    },
    highlights: {
      en: [
        'Scope: Vendor evaluation & purchase approval thresholds',
        'Owner: Supply Chain & Finance Governance Committee',
        'Next step: Would you like a concise summary of Section 4 approval limits?',
      ],
      id: [
        'Ruang Lingkup: Evaluasi pemasok & ambang batas persetujuan pembelian',
        'Pemilik: Komite Tata Kelola Rantai Pasok & Keuangan',
        'Langkah lanjut: Apakah Anda ingin ringkasan batas persetujuan pada Bagian 4?',
      ],
    },
  },
  {
    id: 'draft',
    userPrompt: {
      en: 'Prepare a structured weekly briefing draft for Operations Review.',
      id: 'Siapkan draf ringkasan mingguan untuk rapat tinjauan operasional.',
    },
    assistantReply: {
      en: 'Prepared a structured draft covering active milestones, open exceptions, and recommended review items for your approval.',
      id: 'Draf terstruktur telah disiapkan mencakup pencapaian proyek, isu operasional terbuka, dan rekomendasi pembahasan untuk Anda tinjau.',
    },
    highlights: {
      en: [
        'Ready for manager review before publishing to team workspace',
        'All source records linked inside Project & Operations modules',
        'No external actions taken without explicit human confirmation',
      ],
      id: [
        'Siap ditinjau manajer sebelum dibagikan ke ruang kerja tim',
        'Seluruh data sumber tertaut di modul Proyek & Operasional',
        'Tidak ada tindakan dijalankan tanpa konfirmasi eksplisit pengguna',
      ],
    },
  },
];

export function PakBosShowcase({ hideDiscoverLink = false }: { hideDiscoverLink?: boolean }) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(PROMPT_EXAMPLES[0].id);

  const activeExample =
    PROMPT_EXAMPLES.find((ex) => ex.id === selectedId) ?? PROMPT_EXAMPLES[0];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: 3D Pak BOS Portrait + Identity Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#EAF3FB] border border-[#D4E2F0] rounded-2xl p-5 sm:p-6">
            <div className="rounded-xl overflow-hidden bg-white border border-[#D4E2F0] aspect-square max-w-[360px] mx-auto">
              <img
                src={SITE_CONFIG.assets.pakBosMascot}
                alt="Pak BOS — Your Business Copilot wearing white safety helmet with P emblem and corporate blue suit"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="mt-4 pt-4 border-t border-[#D4E2F0] flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg font-extrabold text-[#102A43]">Pak BOS</p>
                <p className="text-sm font-medium text-[#1769AA]">
                  {t({ en: 'Your Business Copilot', id: 'Kopilot Bisnis Anda' })}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#19A7A0]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t({ en: 'Permission-Scoped', id: 'Sesuai Otorisasi' })}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Conversational Mockup */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#D4E2F0] rounded-2xl shadow-[0_20px_50px_-14px_rgba(16,42,67,0.12)] overflow-hidden">
            <div className="bg-[#102A43] text-white px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={SITE_CONFIG.assets.pakBosMascot}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover border border-white/30"
                />
                <div>
                  <p className="font-display text-sm font-bold leading-none">Pak BOS</p>
                  <p className="text-[11px] text-[#9ec3e6] mt-0.5">
                    {t({
                      en: 'Authorized Business Copilot · Illustrative Preview',
                      id: 'Kopilot Bisnis Terotorisasi · Pratinjau Ilustratif',
                    })}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#9ec3e6]">PALAPA BOS</span>
            </div>

            <div className="p-5 sm:p-6 bg-[#F5F7FA] space-y-4">
              {/* Sample Prompt Selector */}
              <div className="flex flex-wrap gap-2">
                {PROMPT_EXAMPLES.map((ex, i) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setSelectedId(ex.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      selectedId === ex.id
                        ? 'bg-[#1769AA] text-white border-[#1769AA]'
                        : 'bg-white text-[#172B3A] border-[#D4E2F0] hover:border-[#1769AA]'
                    }`}
                  >
                    {t({
                      en: i === 0 ? 'Monthly Summary' : i === 1 ? 'Find SOP' : 'Draft Briefing',
                      id: i === 0 ? 'Ringkasan Bulanan' : i === 1 ? 'Cari SOP' : 'Draf Rapat',
                    })}
                  </button>
                ))}
              </div>

              {/* User Message */}
              <div className="flex justify-end">
                <div className="max-w-md bg-[#1769AA] text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed shadow-xs">
                  &ldquo;{t(activeExample.userPrompt)}&rdquo;
                </div>
              </div>

              {/* Pak BOS Reply */}
              <div className="flex items-start gap-3">
                <img
                  src={SITE_CONFIG.assets.pakBosMascot}
                  alt="Pak BOS avatar"
                  className="w-8 h-8 rounded-full object-cover border border-[#D4E2F0] shrink-0 mt-0.5"
                />
                <div className="flex-1 bg-white border border-[#E2EAF2] rounded-2xl rounded-tl-sm p-4 space-y-3 shadow-xs">
                  <p className="text-sm font-medium text-[#172B3A] leading-relaxed">
                    &ldquo;{t(activeExample.assistantReply)}&rdquo;
                  </p>
                  <ul className="space-y-1.5 pt-2 border-t border-[#F5F7FA] text-xs text-[#65758B]">
                    {t(activeExample.highlights).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#19A7A0] shrink-0 mt-1.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Read-only input bar visual */}
              <div className="bg-white border border-[#D4E2F0] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#65758B]">
                <span>
                  {t({
                    en: 'Access strictly governed by your organization role & permissions...',
                    id: 'Akses diatur ketat oleh peran dan izin organisasi Anda...',
                  })}
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#EAF3FB] text-[#1769AA]">
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          {!hideDiscoverLink && (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#65758B] max-w-md">
                {t({
                  en: 'Designed as a supportive business copilot—never an autonomous replacement for leadership decisions.',
                  id: 'Dirancang sebagai kopilot pendukung kerja—bukan pengganti kendali manajemen.',
                })}
              </p>
              <Link
                to="/pak-bos"
                className="inline-flex items-center gap-2 px-5 py-2.5 type-button text-white bg-[#1769AA] hover:bg-[#102A43] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>{t({ en: 'Discover Pak BOS', id: 'Kenali Pak BOS' })}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 6 Pak BOS Capabilities */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {PAK_BOS_CAPABILITIES.map((cap, idx) => (
          <div key={cap.verb} className="bos-card p-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold text-[#102A43]">
                {idx + 1}. {t(cap.title)}
              </span>
              <span className="font-mono text-xs text-[#19A7A0]">0{idx + 1}</span>
            </div>
            <p className="type-body-sm text-[#65758B]">{t(cap.detail)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
