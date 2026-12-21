import React from 'react';
import { CheckCircle2, Clock3, Compass } from 'lucide-react';
import type { ProductStatus } from '../../data/products';

interface StatusLabelProps {
  status: ProductStatus;
}

export function StatusLabel({ status }: StatusLabelProps) {
  if (status === 'Available') {
    return (
      <span className="inline-flex items-center gap-1.5 type-meta font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Available (Preview)</span>
      </span>
    );
  }

  if (status === 'In Development') {
    return (
      <span className="inline-flex items-center gap-1.5 type-meta font-medium text-[#0F4C81] whitespace-nowrap">
        <Clock3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>In Development</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 type-meta font-medium text-slate-600 whitespace-nowrap">
      <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Planned</span>
    </span>
  );
}
