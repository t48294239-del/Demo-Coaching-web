import React from 'react';
import { ReceiptText } from 'lucide-react';
import { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  receiptCount: number;
  onNavigateHome: () => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenReceipts: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  receiptCount,
  onNavigateHome,
  onScrollToSection,
  onOpenReceipts,
}) => {
  const handleNavClick = (sectionId: string) => {
    if (currentView !== 'shop') {
      onNavigateHome();
      setTimeout(() => onScrollToSection(sectionId), 80);
    } else {
      onScrollToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
        >
          উৎকর্ষ একাডেমি
        </button>

        {/* Zone 2: 4-5 Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleNavClick('courses')}
            className="whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            কোর্স শপ
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('workflow')}
            className="whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            পেমেন্ট প্রক্রিয়া
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('mentors')}
            className="whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            শিক্ষকবৃন্দ
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('success')}
            className="whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            সাফল্যের গল্প
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenReceipts}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              রশিদ তালিকা{receiptCount > 0 ? ` (${receiptCount})` : ''}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
