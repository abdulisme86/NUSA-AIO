import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { SITE_CONFIG } from '../../data/siteConfig';

type TabKey = 'overview' | 'approvals' | 'projects';

export function HeroDashboardMockup() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  const approvals = [
    { id: 'APR-104', title: 'Vendor Sourcing Package #14', dept: 'Supply Chain', status: 'Pending Review' },
    { id: 'APR-105', title: 'Q2 SOP Revision v3.2', dept: 'Governance', status: 'Pending Sign-off' },
  ];

  const projects = [
    { name: 'Warehouse Barcode Rollout', owner: 'Logistics', progress: 78, state: 'On Track' },
    { name: 'IMS ISO Audit Readiness', owner: 'Governance', progress: 64, state: 'In Progress' },
    { name: 'ERP Connector Phase 1', owner: 'Digital Ops', progress: 45, state: 'Scoped' },
  ];

  function toggleApprove(id: string) {
    setApprovedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div
      className="bg-white border border-[#D4E2F0] rounded-2xl overflow-hidden shadow-[0_24px_60px_-15px_rgba(16,42,67,0.16)]"
      role="region"
      aria-label="PALAPA BOS interactive product interface preview"
    >
      {/* Browser Top Frame */}
      <div className="bg-[#102A43] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-500/70" aria-hidden="true" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-500/70" aria-hidden="true" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-500/70" aria-hidden="true" />
          <span className="ml-2 font-mono text-[11px] font-medium text-[#EAF3FB]/90 truncate">
            app.palapabos · Executive Workspace
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#9ec3e6] whitespace-nowrap">
          {t({ en: 'ILLUSTRATIVE PREVIEW', id: 'PRATINJAU ILUSTRATIF' })}
        </span>
      </div>

      {/* App Shell Body */}
      <div className="grid grid-cols-1 sm:grid-cols-12 bg-[#F5F7FA] min-h-[390px]">
        {/* Left Compact Sidebar */}
        <div className="hidden sm:flex sm:col-span-3 bg-white border-r border-[#EAF3FB] p-3 flex-col justify-between">
          <div className="space-y-1">
            <div className="px-2.5 py-2 mb-2 border-b border-[#EAF3FB]">
              <p className="font-display text-xs font-extrabold tracking-tight text-[#102A43]">
                PALAPA BOS
              </p>
              <p className="text-[11px] text-[#65758B]">Modular Workspace</p>
            </div>
            {[
              { key: 'overview' as TabKey, label: t({ en: 'Overview', id: 'Ringkasan' }), icon: LayoutDashboard },
              { key: 'approvals' as TabKey, label: t({ en: 'Approvals', id: 'Persetujuan' }), icon: ClipboardCheck },
              { key: 'projects' as TabKey, label: t({ en: 'Projects', id: 'Proyek' }), icon: FolderKanban },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EAF3FB] text-[#1769AA]'
                      : 'text-[#65758B] hover:bg-[#F5F7FA] hover:text-[#172B3A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="pt-2 mt-2 border-t border-[#EAF3FB] space-y-1 text-[11px] text-[#65758B] px-2.5">
              <p className="flex items-center gap-1.5 py-1">
                <BarChart3 className="w-3.5 h-3.5 text-[#19A7A0]" aria-hidden="true" />
                <span>BI Analytics</span>
              </p>
              <p className="flex items-center gap-1.5 py-1">
                <Activity className="w-3.5 h-3.5 text-[#1769AA]" aria-hidden="true" />
                <span>IMS &amp; Workflow</span>
              </p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#EAF3FB]/70 border border-[#D4E2F0] space-y-1.5">
            <div className="flex items-center gap-2">
              <img
                src={SITE_CONFIG.assets.pakBosMascot}
                alt="Pak BOS Copilot"
                className="w-7 h-7 rounded-full object-cover border border-[#1769AA]/30"
              />
              <div>
                <p className="text-[11px] font-bold text-[#102A43]">Pak BOS</p>
                <p className="text-[10px] text-[#1769AA]">Business Copilot</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Workspace Canvas */}
        <div className="sm:col-span-9 p-4 space-y-3.5">
          {/* Mobile Tab Bar */}
          <div className="flex sm:hidden items-center gap-1 bg-white p-1 rounded-lg border border-[#E2EAF2]">
            {(['overview', 'approvals', 'projects'] as TabKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded capitalize ${
                  activeTab === key ? 'bg-[#1769AA] text-white' : 'text-[#65758B]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: t({ en: 'Active Modules', id: 'Modul Aktif' }), val: '05', accent: 'text-[#1769AA]' },
              { label: t({ en: 'On-Track Projects', id: 'Proyek Terjadwal' }), val: '14', accent: 'text-[#19A7A0]' },
              { label: t({ en: 'Open Approvals', id: 'Persetujuan' }), val: String(2 - approvedIds.length).padStart(2, '0'), accent: 'text-[#102A43]' },
              { label: t({ en: 'Workflow SLA', id: 'Kepatuhan SLA' }), val: '94%', accent: 'text-[#1769AA]' },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white border border-[#E2EAF2] rounded-xl p-2.5"
              >
                <p className="text-[10px] font-medium text-[#65758B] truncate">{kpi.label}</p>
                <p className={`mt-0.5 font-mono text-lg font-bold tabular-nums ${kpi.accent}`}>
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Department Performance + Project Status */}
              <div className="md:col-span-7 space-y-3">
                <div className="bg-white border border-[#E2EAF2] rounded-xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#102A43]">
                      {t({ en: 'Department Performance', id: 'Kinerja Departemen' })}
                    </p>
                    <span className="text-[10px] font-mono text-[#65758B]">Q2 SAMPLE</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { dept: 'Operations & Workflow', pct: 88, color: 'bg-[#1769AA]' },
                      { dept: 'Project Delivery', pct: 82, color: 'bg-[#19A7A0]' },
                      { dept: 'Governance & IMS', pct: 91, color: 'bg-[#102A43]' },
                    ].map((row) => (
                      <div key={row.dept} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#172B3A] font-medium">{row.dept}</span>
                          <span className="font-mono font-semibold text-[#172B3A] tabular-nums">
                            {row.pct}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-[#EAF3FB] rounded-full overflow-hidden">
                          <div
                            className={`h-full ${row.color} rounded-full`}
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activity & Project Summary */}
                <div className="bg-white border border-[#E2EAF2] rounded-xl p-3 space-y-2">
                  <p className="text-xs font-bold text-[#102A43]">
                    {t({ en: 'Recent Business Activity', id: 'Aktivitas Bisnis Terbaru' })}
                  </p>
                  <div className="space-y-1.5 text-[11px] text-[#65758B]">
                    <div className="flex items-center justify-between py-1 border-b border-[#F5F7FA]">
                      <span className="text-[#172B3A] truncate">SOP-OPS-04 updated in Document Hub</span>
                      <span className="font-mono text-[10px] shrink-0">10m ago</span>
                    </div>
                    <div className="flex items-center justify-between py-1">
                      <span className="text-[#172B3A] truncate">Monthly KPI Digest shared with Directors</span>
                      <span className="font-mono text-[10px] shrink-0">1h ago</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending Approvals + Mini Pak BOS Assistant */}
              <div className="md:col-span-5 space-y-3">
                <div className="bg-white border border-[#E2EAF2] rounded-xl p-3 space-y-2">
                  <p className="text-xs font-bold text-[#102A43]">
                    {t({ en: 'Pending Approvals', id: 'Menunggu Persetujuan' })}
                  </p>
                  <div className="space-y-2">
                    {approvals.map((apr) => {
                      const done = approvedIds.includes(apr.id);
                      return (
                        <div
                          key={apr.id}
                          className="p-2 rounded-lg bg-[#F5F7FA] border border-[#EAF3FB] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-[#172B3A] truncate">
                              {apr.title}
                            </p>
                            <p className="text-[10px] text-[#65758B]">
                              {apr.id} · {apr.dept}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleApprove(apr.id)}
                            className={`px-2 py-1 text-[10px] font-semibold rounded cursor-pointer shrink-0 transition-colors ${
                              done
                                ? 'bg-[#19A7A0]/15 text-[#19A7A0]'
                                : 'bg-[#1769AA] text-white hover:bg-[#102A43]'
                            }`}
                          >
                            {done ? 'Reviewed' : 'Approve'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mini Pak BOS Panel */}
                <div className="bg-[#102A43] text-white rounded-xl p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#19A7A0]" aria-hidden="true" />
                    <p className="text-[11px] font-bold">Pak BOS Copilot</p>
                  </div>
                  <p className="text-[11px] text-[#EAF3FB]/90 leading-relaxed">
                    &ldquo;2 workflow approvals are ready for review and Q2 Governance readiness stands at 91%.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="bg-white border border-[#E2EAF2] rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold text-[#102A43]">Workflow Approval Queue (Interactive Preview)</p>
              <div className="space-y-2.5">
                {approvals.map((apr) => {
                  const done = approvedIds.includes(apr.id);
                  return (
                    <div
                      key={apr.id}
                      className="p-3 rounded-lg bg-[#F5F7FA] border border-[#EAF3FB] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#172B3A]">{apr.title}</p>
                        <p className="text-[11px] text-[#65758B]">
                          {apr.id} · {apr.dept} · {done ? 'Marked Reviewed' : apr.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleApprove(apr.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1769AA] text-white hover:bg-[#102A43] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{done ? 'Undo' : 'Approve'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="bg-white border border-[#E2EAF2] rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold text-[#102A43]">Active Project Portfolio (Illustrative)</p>
              <div className="space-y-2.5">
                {projects.map((proj) => (
                  <div key={proj.name} className="p-3 rounded-lg bg-[#F5F7FA] border border-[#EAF3FB] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#172B3A]">{proj.name}</span>
                      <span className="font-mono font-semibold text-[#1769AA] tabular-nums">
                        {proj.progress}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#65758B]">
                      <span>{proj.owner}</span>
                      <span>{proj.state}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
