import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { NUSA_FAQS } from '../../data/nusaContent';

export function FaqAccordion() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#DCE7EE] border-y border-[#DCE7EE]">
      {NUSA_FAQS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question.en} className="bg-white">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:text-[#0B639F] transition-colors"
            >
              <span className="font-display text-base sm:text-[17px] font-bold text-[#062B47]">
                {t(item.question)}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-[#0E9AA7] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-5 pr-8 text-[15px] leading-relaxed text-[#556C7D]">
                {t(item.answer)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
