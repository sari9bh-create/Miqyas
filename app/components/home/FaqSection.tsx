import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export interface FaqEntry {
  question: string;
  answer: string;
}

interface FaqSectionProps {
  title?: string;
  items?: FaqEntry[];
}

const DEFAULT_FAQ_ITEMS: FaqEntry[] = [
  {
    question: 'ما هي مدة التوصيل والشحن للطلبات؟',
    answer: 'يتم تجهيز الطلب خلال 24 ساعة من التأكيد، ويصل خلال 2 إلى 4 أيام عمل عبر شركات الشحن المعتمدة داخل المملكة ودول الخليج.',
  },
  {
    question: 'هل تتوفر خيارات الدفع عند الاستلام والتقسيط؟',
    answer: 'نعم، يدعم المتجر مدى، البطاقات الائتمانية، Apple Pay، وبرامج التقسيط المتاحة في إعدادات الدفع على سلة.',
  },
  {
    question: 'كيف يمكنني استبدال أو إرجاع المنتج؟',
    answer: 'يمكنك طلب الاسترجاع أو الاستبدال خلال 14 يوماً من استلام الشحنة بشرط بقاء المنتج بحالته الأصلية وتغليفه.',
  },
];

export const FaqSection: React.FC<FaqSectionProps> = ({
  title = 'الأسئلة الشائعة',
  items,
}) => {
  const list = items && items.length > 0 ? items : DEFAULT_FAQ_ITEMS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faqSection" className="sumu-card p-5 sm:p-7 space-y-4">
      <div className="flex items-center gap-2.5">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--brand-50)', color: 'var(--brand-600)' }}
        >
          <HelpCircle className="w-4.5 h-4.5" />
        </div>
        <div>
          <h2 className="font-display font-extrabold t-sec-title">{title}</h2>
          <p className="t-sec-sub" style={{ color: 'var(--text-muted)' }}>
            إجابات سريعة حول الشحن، الدفع، والضمان
          </p>
        </div>
      </div>

      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {list.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={`${item.question}-${idx}`} className="py-3 first:pt-1 last:pb-1">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-3 text-right py-1.5 cursor-pointer group"
              >
                <span className="font-display font-bold text-xs sm:text-sm group-hover:opacity-80">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  style={{ color: 'var(--brand-500)' }}
                />
              </button>
              {isOpen && (
                <p
                  className="text-xs sm:text-sm leading-relaxed pt-2 pb-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
