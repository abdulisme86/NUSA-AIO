import React, { useState } from 'react';
import {
  Bot,
  Cloud,
  Code2,
  Database,
  Link2,
  Workflow,
  Check,
} from 'lucide-react';
import { TECHNOLOGY_CATEGORIES } from '../../data/nusaLandingData';

const TECH_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  ai: Bot,
  automation: Workflow,
  cloud: Cloud,
  data: Database,
  engineering: Code2,
  integration: Link2,
};

// Positioned around the central NUSA hub inside a 420x360 coordinate space
const NODE_POSITIONS = [
  { x: 210, y: 46 },
  { x: 350, y: 120 },
  { x: 350, y: 242 },
  { x: 210, y: 314 },
  { x: 70, y: 242 },
  { x: 70, y: 120 },
];

export function NusaTechEcosystem() {
  const [selectedId, setSelectedId] = useState(TECHNOLOGY_CATEGORIES[0].id);
  const selected =
    TECHNOLOGY_CATEGORIES.find((cat) => cat.id === selectedId) ?? TECHNOLOGY_CATEGORIES[0];
  const SelectedIcon = TECH_ICONS[selected.id] ?? Bot;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      {/* Interconnected ecosystem hub diagram */}
      <div className="lg:col-span-6">
        <div className="relative rounded-2xl border border-[#E3E8EF] bg-[#F7F8FA] p-4 sm:p-6 overflow-hidden">
          <div className="absolute inset-0 nusa-grid-bg opacity-60 pointer-events-none" aria-hidden="true" />

          <div className="relative aspect-[7/6] max-w-[460px] mx-auto">
            <svg
              viewBox="0 0 420 360"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Concentric orbital guide rings */}
              <circle
                cx="210"
                cy="180"
                r="134"
                fill="none"
                stroke="#D4DFEC"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                cx="210"
                cy="180"
                r="76"
                fill="none"
                stroke="#DCE6F2"
                strokeWidth="1"
              />

              {/* Connectors between center and each node */}
              {TECHNOLOGY_CATEGORIES.map((cat, idx) => {
                const pos = NODE_POSITIONS[idx];
                const isActive = cat.id === selected.id;
                return (
                  <line
                    key={cat.id}
                    x1="210"
                    y1="180"
                    x2={pos.x}
                    y2={pos.y}
                    stroke={isActive ? '#1769C2' : '#CBD6E4'}
                    strokeWidth={isActive ? 2.25 : 1.25}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* Outer ring subtle neighbor links */}
              {NODE_POSITIONS.map((pos, idx) => {
                const next = NODE_POSITIONS[(idx + 1) % NODE_POSITIONS.length];
                return (
                  <line
                    key={idx}
                    x1={pos.x}
                    y1={pos.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="#E1E8F0"
                    strokeWidth="1"
                  />
                );
              })}
            </svg>

            {/* Center hub */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[88px] h-[88px] sm:w-[100px] sm:h-[100px] rounded-full bg-[#101B2B] text-white flex flex-col items-center justify-center shadow-[0_14px_30px_-14px_rgba(16,27,43,0.45)] border-4 border-white z-10"
            >
              <span className="font-display font-bold text-[14px] tracking-[0.1em]">NUSA</span>
              <span className="text-[10px] text-[#66C2D9] font-medium tracking-[0.06em] uppercase mt-0.5">
                Core
              </span>
            </div>

            {/* Interactive category nodes */}
            {TECHNOLOGY_CATEGORIES.map((cat, idx) => {
              const Icon = TECH_ICONS[cat.id] ?? Bot;
              const pos = NODE_POSITIONS[idx];
              const isActive = cat.id === selected.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedId(cat.id)}
                  aria-pressed={isActive}
                  style={{
                    left: `${(pos.x / 420) * 100}%`,
                    top: `${(pos.y / 360) * 100}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1.5 group focus-visible:rounded-xl`}
                >
                  <span
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center transition-all duration-200 ${
                      isActive
                        ? 'bg-[#1769C2] border-[#1769C2] text-white shadow-[0_10px_24px_-10px_rgba(23,105,194,0.65)] scale-105'
                        : 'bg-white border-[#D6E0EC] text-[#101B2B] group-hover:border-[#1769C2] group-hover:text-[#1769C2]'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`hidden sm:inline text-[11px] font-display font-semibold leading-tight text-center max-w-[104px] px-1.5 py-0.5 rounded bg-white/90 ${
                      isActive ? 'text-[#1769C2]' : 'text-[#3A4859]'
                    }`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category selector list + active detail panel */}
      <div className="lg:col-span-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {TECHNOLOGY_CATEGORIES.map((cat) => {
            const Icon = TECH_ICONS[cat.id] ?? Bot;
            const isActive = cat.id === selected.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedId(cat.id)}
                aria-pressed={isActive}
                className={`text-left px-3.5 py-3 rounded-xl border transition-colors flex flex-col gap-2 ${
                  isActive
                    ? 'bg-[#EAF2FC] border-[#1769C2]/45 text-[#101B2B]'
                    : 'bg-white border-[#E3E8EF] text-[#3A4859] hover:border-[#1769C2]/30'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-[#1769C2]' : 'text-[#5C6B7E]'}`}
                  aria-hidden="true"
                />
                <span className="font-display text-[12.5px] font-semibold leading-snug">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#E3E8EF] bg-white p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-4">
            <span className="w-11 h-11 rounded-xl bg-[#EAF2FC] text-[#1769C2] flex items-center justify-center shrink-0">
              <SelectedIcon className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <p className="type-eyebrow text-[#0EA5C6]">Core Discipline</p>
              <h3 className="type-subsection-title text-[#101B2B]">{selected.name}</h3>
            </div>
          </div>

          <p className="type-body text-[#3A4859]">{selected.summary}</p>

          <ul className="space-y-2.5 pt-4 border-t border-[#E3E8EF]">
            {selected.focusPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5 type-body-sm text-[#101B2B]">
                <Check className="w-4 h-4 text-[#1769C2] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
