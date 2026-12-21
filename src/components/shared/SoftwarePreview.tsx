import React from 'react';
import {
  Activity,
  BookOpen,
  Cpu,
  Database,
  FileBarChart2,
  GitBranch,
  Layers,
  Wrench,
} from 'lucide-react';
import type { PreviewModuleKey } from '../../data/products';
import { SITE_CONFIG } from '../../data/siteConfig';

interface SoftwarePreviewProps {
  module: PreviewModuleKey;
  compact?: boolean;
}

export function SoftwarePreview({ module, compact = false }: SoftwarePreviewProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-md overflow-hidden shadow-xs">
      {/* Window Title Bar */}
      <div className="bg-[#0B1F3A] text-white px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs text-cyan-300 whitespace-nowrap">PALAPA WORKPLACE</span>
          <span className="text-slate-400 text-xs" aria-hidden="true">/</span>
          <span className="type-meta font-medium text-slate-100 truncate">
            {module === 'overview' && 'Overview Dashboard'}
            {module === 'mr-palapa' && 'Ask Mr. Palapa'}
            {module === 'assets' && 'Asset & Reliability'}
            {module === 'engineering' && 'Engineering Applications'}
            {module === 'operations' && 'Operational Monitoring'}
            {module === 'data' && 'Data & Connectivity'}
            {module === 'intelligence' && 'Intelligence Workspace'}
            {module === 'reports' && 'Reports & Audit'}
          </span>
        </div>
        <span className="font-mono text-xs text-slate-300 whitespace-nowrap">DEMO PREVIEW</span>
      </div>

      {/* Preview Body */}
      <div className={compact ? 'p-4' : 'p-5'}>
        {module === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs text-slate-500">Monitored Units (Demo)</p>
                <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">12</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Review Queues</p>
                <p className="font-mono text-lg font-semibold text-[#0F4C81] tabular-nums">04</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Linked Docs</p>
                <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">28</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between type-meta py-1.5 border-b border-slate-100">
                <span className="font-medium text-slate-800">C-302B Bearing Temperature Watch</span>
                <span className="font-mono text-amber-700 tabular-nums">83.4 C</span>
              </div>
              <div className="flex items-center justify-between type-meta py-1.5 border-b border-slate-100">
                <span className="font-medium text-slate-800">K-204 Kiln Drive Inspection Plan</span>
                <span className="font-mono text-[#0F4C81]">In Review</span>
              </div>
              <div className="flex items-center justify-between type-meta py-1.5">
                <span className="font-medium text-slate-800">P-101A Cooling Pump Operating Band</span>
                <span className="font-mono text-emerald-700">Nominal</span>
              </div>
            </div>
          </div>
        )}

        {module === 'mr-palapa' && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
              <img
                src={SITE_CONFIG.assets.mrPalapaAvatar}
                alt="Mr. Palapa Advisor"
                className="w-10 h-10 object-cover object-top rounded shrink-0"
              />
              <div className="min-w-0">
                <p className="type-meta font-semibold text-slate-900">Ask Mr. Palapa</p>
                <p className="text-xs text-slate-500">Powered by VALNUSA · Citation-Linked Demo</p>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded p-3 type-meta text-slate-700 space-y-2">
              <p className="font-medium text-slate-900">Query: Check C-302B thermal alarm margin</p>
              <p className="leading-relaxed">
                Demo reading 83.4 C approaches the documented 85 C OEM housing threshold (Ref: C-302-DS-Rev4). Recommend scheduling alignment verification.
              </p>
              <p className="font-mono text-xs text-[#0F4C81]">Human Sign-Off: Required before work order issue</p>
            </div>
          </div>
        )}

        {module === 'assets' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between type-meta pb-2 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <Wrench className="w-3.5 h-3.5 text-[#0F4C81]" aria-hidden="true" />
                <span>Asset Registry Hierarchy</span>
              </span>
              <span className="font-mono text-xs text-slate-500">ISO-14224 Style</span>
            </div>
            <div className="space-y-2 type-meta font-mono">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-800">P-101A · Cooling Pump</span>
                <span className="text-emerald-700">1.8 mm/s</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-800">K-204 · Kiln Main Drive</span>
                <span className="text-amber-700">3.9 mm/s</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-800">C-302B · Air Compressor</span>
                <span className="text-red-700">5.1 mm/s</span>
              </div>
            </div>
          </div>
        )}

        {module === 'engineering' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between type-meta pb-2 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <BookOpen className="w-3.5 h-3.5 text-[#0F4C81]" aria-hidden="true" />
                <span>Engineering Specifications &amp; SOPs</span>
              </span>
              <span className="font-mono text-xs text-slate-500">Rev Controlled</span>
            </div>
            <div className="space-y-2 type-meta">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <p className="font-medium text-slate-900">DOC-ENG-104 · Vibration Threshold Standard</p>
                <p className="text-xs text-slate-500 mt-0.5">Linked to 14 rotating equipment tags · Rev 3</p>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <p className="font-medium text-slate-900">DOC-ENG-307 · Heat Exchanger Approach Guide</p>
                <p className="text-xs text-slate-500 mt-0.5">Process Train 01 · Rev 4</p>
              </div>
            </div>
          </div>
        )}

        {module === 'operations' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between type-meta pb-2 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <Activity className="w-3.5 h-3.5 text-[#0F4C81]" aria-hidden="true" />
                <span>Process Operating Envelope (Demo)</span>
              </span>
              <span className="font-mono text-xs text-cyan-700">24h Profile</span>
            </div>
            <svg viewBox="0 0 280 76" className="w-full h-20" aria-label="Illustrative operating trend chart">
              <line x1="0" y1="20" x2="280" y2="20" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="0" y1="52" x2="280" y2="52" stroke="#E2E8F0" strokeDasharray="3 3" />
              <polyline
                fill="none"
                stroke="#0F4C81"
                strokeWidth="2"
                points="4,54 38,50 72,48 106,42 140,44 174,35 208,28 242,24 276,22"
              />
              <polyline
                fill="none"
                stroke="#06B6D4"
                strokeWidth="1.5"
                points="4,62 38,60 72,58 106,59 140,56 174,55 208,52 242,50 276,49"
              />
            </svg>
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Bearing Temp Trend</span>
              <span>Nominal Limit: 85.0 C</span>
            </div>
          </div>
        )}

        {module === 'data' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between type-meta pb-2 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <Database className="w-3.5 h-3.5 text-[#0F4C81]" aria-hidden="true" />
                <span>OT / IT Tag Contextualization</span>
              </span>
              <span className="font-mono text-xs text-slate-500">Architecture Blueprint</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <p className="text-slate-500">Source</p>
                <p className="text-slate-900 font-medium mt-0.5">SCADA / OPC</p>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <p className="text-slate-500">Context</p>
                <p className="text-[#0F4C81] font-medium mt-0.5">Asset Model</p>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <p className="text-slate-500">Consumer</p>
                <p className="text-slate-900 font-medium mt-0.5">Workplace</p>
              </div>
            </div>
          </div>
        )}

        {module === 'intelligence' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between type-meta pb-2 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <Cpu className="w-3.5 h-3.5 text-[#0F4C81]" aria-hidden="true" />
                <span>Structured Analysis &amp; Agent Concepts</span>
              </span>
              <span className="font-mono text-xs text-slate-500">Human Gate Active</span>
            </div>
            <div className="space-y-2 type-meta">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="font-medium text-slate-800">Orchestrator + Reliability</span>
                <span className="text-[#0F4C81]">Draft Ready</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="font-medium text-slate-800">Quality &amp; Validation</span>
                <span className="text-amber-700">Pending Sign-Off</span>
              </div>
            </div>
          </div>
        )}

        {module === 'reports' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between type-meta pb-2 border-b border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <FileBarChart2 className="w-3.5 h-3.5 text-[#0F4C81]" aria-hidden="true" />
                <span>Shift &amp; Reliability Reports</span>
              </span>
              <span className="font-mono text-xs text-slate-500">Audit Export</span>
            </div>
            <div className="space-y-2 type-meta">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-800">Weekly Asset Exception Digest</span>
                <span className="font-mono text-xs text-slate-500">Demo Template</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-800">Root-Cause Review Pack</span>
                <span className="font-mono text-xs text-slate-500">Draft</span>
              </div>
            </div>
          </div>
        )}

        {!compact && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Modular Workplace Component</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-slate-500">
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Demo Data Only</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
