import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { SITE_CONFIG } from '../../data/siteConfig';

type ScreenKey =
  | 'executive'
  | 'documents'
  | 'workflow'
  | 'projects'
  | 'bi'
  | 'copilot';

export function ProductExperienceShowcase() {
  const { t } = useLanguage();
  const [activeScreen, setActiveScreen] = useState<ScreenKey>('executive');

  const screens: { key: ScreenKey; label: { en: string; id: string }; icon: typeof LayoutDashboard }[] = [
    { key: 'executive', label: { en: 'Executive Dashboard', id: 'Dasbor Eksekutif' }, icon: LayoutDashboard },
    { key: 'documents', label: { en: 'Document Management', id: 'Manajemen Dokumen' }, icon: FileText },
    { key: 'workflow', label: { en: 'Workflow Approval', id: 'Persetujuan Alur Kerja' }, icon: ClipboardCheck },
    { key: 'projects', label: { en: 'Project Management', id: 'Manajemen Proyek' }, icon: FolderKanban },
    { key: 'bi', label: { en: 'Business Intelligence', id: 'Intelijen Bisnis' }, icon: BarChart3 },
    { key: 'copilot', label: { en: 'Pak BOS Copilot', id: 'Kopilot Pak BOS' }, icon: MessageSquare },
  ];

  return (
    <div className="space-y-6">
      {/* Cohesive Screen Switcher */}
      <div className="flex flex-wrap justify-center gap-2">
        {screens.map((scr) => {
          const Icon = scr.icon;
          const isActive = activeScreen === scr.key;
          return (
            <button
              key={scr.key}
              type="button"
              onClick={() => setActiveScreen(scr.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#102A43] text-white border-[#102A43] shadow-sm'
                  : 'bg-white text-[#172B3A] border-[#D4E2F0] hover:border-[#1769AA]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t(scr.label)}</span>
            </button>
          );
        })}
      </div>

      {/* Unified Browser Window Shell */}
      <div className="bg-white border border-[#D4E2F0] rounded-2xl shadow-[0_24px_60px_-15px_rgba(16,42,67,0.14)] overflow-hidden">
        <div className="bg-[#102A43] text-white px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-xs font-extrabold tracking-wide text-white">
              PALAPA BOS
            </span>
            <span className="text-slate-400" aria-hidden="true">/</span>
            <span className="text-xs font-medium text-[#EAF3FB]">
              {t(screens.find((s) => s.key === activeScreen)!.label)}
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#9ec3e6]">
            {t({ en: 'UNIFIED PLATFORM SHELL', id: 'ANTARMUKA PLATFORM TERPADU' })}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#F5F7FA] min-h-[340px]">
          {/* Shared Left Navigation Rail */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border-r border-[#EAF3FB] p-4 space-y-1.5">
            <p className="px-2.5 pb-2 text-[11px] font-mono text-[#65758B] border-b border-[#EAF3FB]">
              ACTIVE MODULES
            </p>
            {screens.map((scr) => {
              const Icon = scr.icon;
              const isActive = activeScreen === scr.key;
              return (
                <button
                  key={scr.key}
                  type="button"
                  onClick={() => setActiveScreen(scr.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EAF3FB] text-[#1769AA]'
                      : 'text-[#65758B] hover:bg-[#F5F7FA] hover:text-[#172B3A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(scr.label)}</span>
                </button>
              );
            })}
          </aside>

          {/* Dynamic Module Viewport */}
          <div className="lg:col-span-9 p-5 sm:p-7">
            {activeScreen === 'executive' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102A43]">
                  Executive Overview (Sample View)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white border border-[#E2EAF2] rounded-xl p-4">
                    <p className="text-xs text-[#65758B]">Operational Readiness</p>
                    <p className="font-mono text-2xl font-bold text-[#1769AA] mt-1 tabular-nums">92.4%</p>
                  </div>
                  <div className="bg-white border border-[#E2EAF2] rounded-xl p-4">
                    <p className="text-xs text-[#65758B]">Active Projects</p>
                    <p className="font-mono text-2xl font-bold text-[#102A43] mt-1 tabular-nums">14</p>
                  </div>
                  <div className="bg-white border border-[#E2EAF2] rounded-xl p-4">
                    <p className="text-xs text-[#65758B]">Open Workflow Reviews</p>
                    <p className="font-mono text-2xl font-bold text-[#19A7A0] mt-1 tabular-nums">06</p>
                  </div>
                </div>
                <div className="bg-white border border-[#E2EAF2] rounded-xl p-4 text-sm text-[#65758B]">
                  Cross-department alerts, pending management sign-offs, and weekly KPI summaries are consolidated into one daily decision view.
                </div>
              </div>
            )}

            {activeScreen === 'documents' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102A43]">
                  Document Control &amp; Governance Hub
                </h3>
                <div className="bg-white border border-[#E2EAF2] rounded-xl divide-y divide-[#F5F7FA]">
                  {[
                    { code: 'SOP-OPS-004', title: 'Standard Operating Procedure — Plant Shift Handover', rev: 'v4.1 · Approved' },
                    { code: 'POL-GOV-011', title: 'Document Retention & Access Governance Policy', rev: 'v2.0 · Approved' },
                    { code: 'WI-LOG-019', title: 'Inbound Receiving & Inspection Checklist', rev: 'v1.4 · In Review' },
                  ].map((doc) => (
                    <div key={doc.code} className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <span className="font-mono text-xs text-[#1769AA] font-semibold">{doc.code}</span>
                        <p className="font-semibold text-[#172B3A]">{doc.title}</p>
                      </div>
                      <span className="text-xs font-medium text-[#19A7A0]">{doc.rev}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeScreen === 'workflow' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102A43]">
                  Structured Workflow &amp; Approval Routing
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { stage: '1. Submitted', title: 'Vendor Qualification #28', owner: 'Procurement Team' },
                    { stage: '2. Technical Review', title: 'Maintenance Budget Adjustment', owner: 'Operations Lead' },
                    { stage: '3. Final Sign-Off', title: 'Q3 Safety Audit Plan', owner: 'Compliance Director' },
                  ].map((item) => (
                    <div key={item.title} className="bg-white border border-[#E2EAF2] rounded-xl p-4 space-y-2">
                      <p className="font-mono text-xs font-semibold text-[#1769AA]">{item.stage}</p>
                      <p className="font-semibold text-sm text-[#102A43]">{item.title}</p>
                      <p className="text-xs text-[#65758B]">{item.owner}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeScreen === 'projects' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102A43]">
                  Project Portfolio &amp; Operational Milestones
                </h3>
                <div className="bg-white border border-[#E2EAF2] rounded-xl p-4 space-y-3">
                  {[
                    { name: 'Regional Warehouse Digitization', pct: 80, stage: 'Implementation' },
                    { name: 'ISO Governance Consolidation', pct: 65, stage: 'Documentation' },
                    { name: 'Multi-Unit ERP Integration', pct: 40, stage: 'Architecture' },
                  ].map((p) => (
                    <div key={p.name} className="space-y-1.5 pb-3 border-b border-[#F5F7FA] last:border-b-0 last:pb-0">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-[#102A43]">{p.name}</span>
                        <span className="font-mono font-semibold text-[#1769AA] tabular-nums">{p.pct}%</span>
                      </div>
                      <div className="h-2 bg-[#EAF3FB] rounded-full overflow-hidden">
                        <div className="h-full bg-[#1769AA] rounded-full" style={{ width: `${p.pct}%` }} />
                      </div>
                      <p className="text-xs text-[#65758B]">Phase: {p.stage}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeScreen === 'bi' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102A43]">
                  Business Intelligence &amp; KPI Scorecard
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { metric: 'SLA Compliance Rate', val: '94.2%', note: 'Across 4 active departments' },
                    { metric: 'Document Revision Currency', val: '97.0%', note: 'Verified inside Governance Hub' },
                    { metric: 'On-Time Milestone Ratio', val: '86.5%', note: 'Active Q2 portfolio' },
                    { metric: 'Pending Escalations', val: '02', note: 'Tracked with accountable owners' },
                  ].map((m) => (
                    <div key={m.metric} className="bg-white border border-[#E2EAF2] rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-[#65758B]">{m.metric}</p>
                        <p className="text-xs text-[#65758B] mt-1">{m.note}</p>
                      </div>
                      <span className="font-mono text-xl font-bold text-[#102A43] tabular-nums">{m.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeScreen === 'copilot' && (
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-[#102A43]">
                  Pak BOS Business Copilot
                </h3>
                <div className="bg-white border border-[#E2EAF2] rounded-xl p-5 flex items-start gap-4">
                  <img
                    src={SITE_CONFIG.assets.pakBosMascot}
                    alt="Pak BOS"
                    className="w-14 h-14 rounded-xl object-cover border border-[#D4E2F0] shrink-0"
                  />
                  <div className="space-y-2 text-sm">
                    <p className="font-semibold text-[#102A43]">
                      Authorized Assistant Inside Every Module
                    </p>
                    <p className="text-[#65758B]">
                      Ask Pak BOS to summarize monthly business KPIs, retrieve approved SOPs, or prepare project status briefs strictly within your permission boundaries.
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#19A7A0]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Human approval required for all workflow submissions</span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
