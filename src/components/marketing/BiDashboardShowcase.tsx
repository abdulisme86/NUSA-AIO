import React from 'react';
import { BarChart3, CheckCircle2, FileSpreadsheet, TrendingUp } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export function BiDashboardShowcase() {
  const { t } = useLanguage();

  const highlights = [
    { en: 'Unified Business Dashboard', id: 'Dasbor Bisnis Terpadu' },
    { en: 'KPI Monitoring', id: 'Pemantauan KPI' },
    { en: 'Performance Analytics', id: 'Analitik Kinerja' },
    { en: 'Management Reporting', id: 'Pelaporan Manajemen' },
    { en: 'AI-Assisted Insights', id: 'Wawasan Berbantuan AI' },
  ];

  const departments = [
    { name: 'Operations', kpi: '92%', workflow: 'On Track', projects: '6 Active', status: 'Healthy' },
    { name: 'Supply Chain', kpi: '87%', workflow: '2 Pending', projects: '3 Active', status: 'Monitor' },
    { name: 'Project Delivery', kpi: '89%', workflow: 'On Track', projects: '5 Active', status: 'Healthy' },
    { name: 'Governance & IMS', kpi: '95%', workflow: 'Audit Ready', projects: '2 Active', status: 'Healthy' },
  ];

  return (
    <div className="space-y-8">
      {/* 5 Key BI Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {highlights.map((item) => (
          <div
            key={item.en}
            className="bg-white border border-[#D4E2F0] rounded-xl px-4 py-3 flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-[#19A7A0] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-[#102A43]">{t(item)}</span>
          </div>
        ))}
      </div>

      {/* Large BI Dashboard Mockup */}
      <div className="bg-white border border-[#D4E2F0] rounded-2xl shadow-[0_24px_60px_-15px_rgba(16,42,67,0.14)] overflow-hidden">
        <div className="bg-[#102A43] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-[#19A7A0]" aria-hidden="true" />
            <span className="font-display text-sm font-bold">
              PALAPA BOS · {t({ en: 'Executive Business Intelligence', id: 'Dasbor Eksekutif BI' })}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#9ec3e6]">
            {t({ en: 'ILLUSTRATIVE SAMPLE DATA ONLY', id: 'DATA SAMPEL ILUSTRATIF' })}
          </span>
        </div>

        <div className="p-5 sm:p-7 bg-[#F5F7FA] space-y-6">
          {/* Executive KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t({ en: 'Executive KPI Index', id: 'Indeks KPI Eksekutif' }), val: '91.4%', delta: '+2.4% vs Q1' },
              { label: t({ en: 'Project Schedule Adherence', id: 'Ketepatan Proyek' }), val: '86.0%', delta: '14 active' },
              { label: t({ en: 'Workflow Turnaround', id: 'Kecepatan Alur Kerja' }), val: '1.8 d', delta: 'On SLA target' },
              { label: t({ en: 'Controlled SOP Currency', id: 'Kepatuhan SOP' }), val: '97.2%', delta: 'Audit ready' },
            ].map((card) => (
              <div key={card.label} className="bg-white border border-[#E2EAF2] rounded-xl p-4">
                <p className="text-xs font-medium text-[#65758B]">{card.label}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#102A43] tabular-nums">
                  {card.val}
                </p>
                <p className="mt-1 text-xs font-medium text-[#19A7A0]">{card.delta}</p>
              </div>
            ))}
          </div>

          {/* Trend Chart + Operational Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-[#E2EAF2] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#102A43] flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-[#1769AA]" aria-hidden="true" />
                    <span>
                      {t({
                        en: 'Business Performance & Workflow Completion Trend',
                        id: 'Tren Kinerja Bisnis & Penyelesaian Alur Kerja',
                      })}
                    </span>
                  </h3>
                  <p className="text-xs text-[#65758B]">
                    {t({
                      en: 'Sample 6-month trajectory across active modules',
                      id: 'Contoh tren 6 bulan lintas modul aktif',
                    })}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#65758B]">JAN – JUN</span>
              </div>

              <svg viewBox="0 0 540 170" className="w-full h-auto block" role="img" aria-label="Sample business trend line chart">
                <g stroke="#EAF3FB" strokeWidth="1">
                  <line x1="20" y1="30" x2="520" y2="30" />
                  <line x1="20" y1="70" x2="520" y2="70" />
                  <line x1="20" y1="110" x2="520" y2="110" />
                  <line x1="20" y1="145" x2="520" y2="145" />
                </g>
                {/* Area fill */}
                <polygon
                  points="35,122 128,108 221,95 314,82 407,62 500,44 500,145 35,145"
                  fill="#EAF3FB"
                />
                {/* KPI Performance Line */}
                <polyline
                  points="35,122 128,108 221,95 314,82 407,62 500,44"
                  fill="none"
                  stroke="#1769AA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Secondary Workflow Line */}
                <polyline
                  points="35,132 128,118 221,115 314,96 407,84 500,70"
                  fill="none"
                  stroke="#19A7A0"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />
                {[
                  { x: 35, y: 122, m: 'Jan' },
                  { x: 128, y: 108, m: 'Feb' },
                  { x: 221, y: 95, m: 'Mar' },
                  { x: 314, y: 82, m: 'Apr' },
                  { x: 407, y: 62, m: 'May' },
                  { x: 500, y: 44, m: 'Jun' },
                ].map((pt) => (
                  <g key={pt.m}>
                    <circle cx={pt.x} cy={pt.y} r="4.5" fill="#FFFFFF" stroke="#1769AA" strokeWidth="2.5" />
                    <text
                      x={pt.x}
                      y="163"
                      textAnchor="middle"
                      fill="#65758B"
                      fontSize="11"
                      fontFamily="Inter, sans-serif"
                    >
                      {pt.m}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E2EAF2] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#102A43] flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-[#1769AA]" aria-hidden="true" />
                  <span>{t({ en: 'Operational Reports', id: 'Laporan Operasional' })}</span>
                </h3>
                <span className="font-mono text-[10px] text-[#65758B]">SCHEDULED</span>
              </div>
              <div className="divide-y divide-[#F5F7FA] text-xs">
                {[
                  { name: 'Executive Monthly Summary (PDF)', cycle: 'Monthly · Governance' },
                  { name: 'Department SLA & Workflow Report', cycle: 'Weekly · Operations' },
                  { name: 'Project Portfolio Milestone Review', cycle: 'Bi-weekly · PMO' },
                  { name: 'Supply Chain Exception Digest', cycle: 'Weekly · Logistics' },
                ].map((rep) => (
                  <div key={rep.name} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#172B3A]">{rep.name}</p>
                      <p className="text-[11px] text-[#65758B]">{rep.cycle}</p>
                    </div>
                    <span className="font-mono text-[11px] text-[#1769AA] font-semibold">READY</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Department Performance Table */}
          <div className="bg-white border border-[#E2EAF2] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2EAF2] flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#102A43]">
                {t({ en: 'Department Performance & Workflow Status', id: 'Kinerja Departemen & Status Alur Kerja' })}
              </h3>
              <span className="font-mono text-[11px] text-[#65758B]">SAMPLE TABLE</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F7FA] text-xs font-semibold text-[#65758B]">
                  <tr>
                    <th className="px-5 py-2.5">Department</th>
                    <th className="px-5 py-2.5">KPI Achievement</th>
                    <th className="px-5 py-2.5">Workflow Status</th>
                    <th className="px-5 py-2.5">Project Performance</th>
                    <th className="px-5 py-2.5">Review State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F7FA] text-xs sm:text-sm">
                  {departments.map((d) => (
                    <tr key={d.name} className="hover:bg-[#F5F7FA]/60">
                      <td className="px-5 py-3 font-semibold text-[#102A43]">{d.name}</td>
                      <td className="px-5 py-3 font-mono font-semibold text-[#1769AA] tabular-nums">
                        {d.kpi}
                      </td>
                      <td className="px-5 py-3 text-[#172B3A]">{d.workflow}</td>
                      <td className="px-5 py-3 text-[#65758B] tabular-nums">{d.projects}</td>
                      <td className="px-5 py-3 font-medium text-[#19A7A0]">{d.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
