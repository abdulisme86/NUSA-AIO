import React, { useState } from 'react';
import {
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Plug,
  Settings,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { SITE_CONFIG } from '../../data/siteConfig';

type PreviewTab =
  | 'dashboard'
  | 'company'
  | 'operations'
  | 'projects'
  | 'people'
  | 'ai'
  | 'documents'
  | 'analytics'
  | 'integrations'
  | 'settings';

export function NusaDashboardPreview() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<PreviewTab>('dashboard');
  const [checkedIds, setCheckedIds] = useState<string[]>(['t2']);

  const navItems: { id: PreviewTab; label: { en: string; id: string }; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: { en: 'Dashboard', id: 'Dasbor' }, icon: LayoutDashboard },
    { id: 'company', label: { en: 'Company', id: 'Perusahaan' }, icon: Building2 },
    { id: 'operations', label: { en: 'Business Operations', id: 'Operasional Bisnis' }, icon: Briefcase },
    { id: 'projects', label: { en: 'Projects', id: 'Proyek' }, icon: FolderKanban },
    { id: 'people', label: { en: 'People & Teams', id: 'Tim & Organisasi' }, icon: Users },
    { id: 'ai', label: { en: 'AI Assistants', id: 'Asisten AI' }, icon: Bot },
    { id: 'documents', label: { en: 'Documents', id: 'Dokumen' }, icon: FileText },
    { id: 'analytics', label: { en: 'Analytics', id: 'Analitik' }, icon: BarChart3 },
    { id: 'integrations', label: { en: 'Integrations', id: 'Integrasi' }, icon: Plug },
    { id: 'settings', label: { en: 'Settings', id: 'Pengaturan' }, icon: Settings },
  ];

  const tasks = [
    { id: 't1', title: 'Review partner onboarding policy', owner: 'Operations', due: 'Today' },
    { id: 't2', title: 'Finalize Jakarta hub rollout notes', owner: 'Projects', due: 'Done' },
    { id: 't3', title: 'Approve Q1 regional market brief', owner: 'Executive', due: 'Thu' },
  ];

  function toggleTask(id: string) {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const activeLabel = navItems.find((n) => n.id === tab)?.label ?? navItems[0].label;

  return (
    <div
      className="bg-white border border-[#DCE7EE] rounded-xl overflow-hidden shadow-[0_18px_48px_-20px_rgba(6,43,71,0.16)]"
      role="region"
      aria-label="Interactive preview of the unified NUSA platform"
    >
      {/* Clean Browser Bar */}
      <div className="bg-[#062B47] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={SITE_CONFIG.assets.nusaMarkWhite}
            alt=""
            className="h-5 w-auto object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="font-display text-xs font-semibold text-white truncate">
            NUSA · {t(activeLabel)}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#9ED4DA] whitespace-nowrap shrink-0">
          {t({ en: 'Illustrative preview', id: 'Pratinjau ilustratif' })}
        </span>
      </div>

      {/* Unified Single-Application Shell */}
      <div className="grid grid-cols-1 sm:grid-cols-12 min-h-[396px] bg-[#F4F8FA]">
        {/* 10-Item Customer-Facing Navigation */}
        <aside className="hidden sm:flex sm:col-span-4 lg:col-span-4 bg-white border-r border-[#DCE7EE] p-2.5 flex-col gap-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors text-left cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#062B47] text-white'
                    : 'text-[#162C3D] hover:bg-[#E6F5F6]/70 hover:text-[#062B47]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#7ED9E0]' : 'text-[#0E9AA7]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{t(item.label)}</span>
              </button>
            );
          })}
        </aside>

        {/* Active Viewport Content */}
        <div className="sm:col-span-8 lg:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-4">
          {/* Mobile Tab Strip */}
          <div className="flex sm:hidden gap-1.5 overflow-x-auto pb-1">
            {navItems.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id ? 'bg-[#062B47] text-white' : 'bg-white text-[#162C3D] border border-[#DCE7EE]'
                }`}
              >
                {t(item.label)}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-3 border-b border-[#DCE7EE] pb-3">
              <div>
                <p className="font-display text-sm font-bold text-[#062B47]">{t(activeLabel)}</p>
                <p className="text-xs text-[#556C7D]">
                  {t({
                    en: 'One unified account · Role-scoped visibility',
                    id: 'Satu akun terpadu · Akses berbasis peran',
                  })}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#0E9AA7] tabular-nums whitespace-nowrap">
                Powered by Palapa
              </span>
            </div>

            {tab === 'dashboard' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-white border border-[#DCE7EE] rounded-lg p-3">
                    <p className="text-[11px] text-[#556C7D]">{t({ en: 'Active projects', id: 'Proyek aktif' })}</p>
                    <p className="font-mono text-lg font-bold text-[#062B47] tabular-nums mt-0.5">06</p>
                  </div>
                  <div className="bg-white border border-[#DCE7EE] rounded-lg p-3">
                    <p className="text-[11px] text-[#556C7D]">{t({ en: 'Open reviews', id: 'Tinjauan' })}</p>
                    <p className="font-mono text-lg font-bold text-[#0B639F] tabular-nums mt-0.5">03</p>
                  </div>
                  <div className="bg-white border border-[#DCE7EE] rounded-lg p-3">
                    <p className="text-[11px] text-[#556C7D]">{t({ en: 'Documents', id: 'Dokumen' })}</p>
                    <p className="font-mono text-lg font-bold text-[#0E9AA7] tabular-nums mt-0.5">24</p>
                  </div>
                </div>

                <div className="bg-white border border-[#DCE7EE] rounded-lg divide-y divide-[#F4F8FA]">
                  {tasks.map((task) => {
                    const done = checkedIds.includes(task.id);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F4F8FA] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${done ? 'text-[#0E9AA7]' : 'text-[#DCE7EE]'}`}
                            aria-hidden="true"
                          />
                          <span
                            className={`text-xs font-medium truncate ${
                              done ? 'text-[#556C7D] line-through' : 'text-[#162C3D]'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[#556C7D] shrink-0">
                          {done ? 'Done' : task.due}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'ai' && (
              <div className="space-y-3">
                <div className="bg-white border border-[#DCE7EE] rounded-lg p-3.5 text-xs text-[#162C3D] space-y-2">
                  <p className="font-semibold text-[#062B47]">
                    {t({ en: 'AI Executive Assistant', id: 'Asisten AI Eksekutif' })}
                  </p>
                  <p className="text-[#556C7D] leading-relaxed">
                    {t({
                      en: 'Summarized 3 active project briefs from authorized Company Documents. Two decisions require director confirmation before action.',
                      id: 'Merangkum 3 laporan proyek dari Dokumen Perusahaan sesuai hak akses Anda. Dua keputusan menunggu konfirmasi direksi.',
                    })}
                  </p>
                </div>
                <div className="bg-[#E6F5F6] border border-[#C4E6E9] rounded-lg p-3 text-xs text-[#062B47]">
                  {t({
                    en: 'Human approval required · Scope restricted to your organization',
                    id: 'Wajib persetujuan manusia · Terbatas pada organisasi Anda',
                  })}
                </div>
              </div>
            )}

            {tab !== 'dashboard' && tab !== 'ai' && (
              <div className="bg-white border border-[#DCE7EE] rounded-lg p-4 space-y-3">
                <p className="text-xs font-semibold text-[#062B47]">{t(activeLabel)}</p>
                <div className="space-y-2 text-xs text-[#556C7D]">
                  <div className="flex items-center justify-between py-1.5 border-b border-[#F4F8FA]">
                    <span>{t({ en: 'Access scope', id: 'Cakupan akses' })}</span>
                    <span className="font-mono text-[#062B47]">Organization-isolated</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[#F4F8FA]">
                    <span>{t({ en: 'Connected records', id: 'Data terhubung' })}</span>
                    <span className="font-mono text-[#062B47]">Unified database</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span>{t({ en: 'Intelligence support', id: 'Dukungan kecerdasan' })}</span>
                    <span className="font-mono text-[#0E9AA7]">Palapa layer</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-[#556C7D] flex items-center justify-between border-t border-[#DCE7EE] pt-2.5">
            <span>PT. PALAPA NUSATECH ASIA</span>
            <span className="font-mono tabular-nums">10 unified modules</span>
          </div>
        </div>
      </div>
    </div>
  );
}
