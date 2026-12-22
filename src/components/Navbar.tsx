import React from 'react';
import { ReceiptText } from 'lucide-react';
import { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  receiptCount: number;
  onNavigateHome: () => void;
  onNavigateCourses: () => void;
  onNavigateLiveDemo: () => void;
  onNavigateProfile: () => void;
  onOpenReceipts: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  receiptCount,
  onNavigateHome,
  onNavigateCourses,
  onNavigateLiveDemo,
  onNavigateProfile,
  onOpenReceipts,
}) => {
  return (
    <header className="relative md:sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
        >
          উৎকর্ষ একাডেমি
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'shop' ? 'text-emerald-700 font-semibold' : 'hover:text-emerald-700'
            }`}
          >
            হোম
          </button>
          <button
            type="button"
            onClick={onNavigateCourses}
            className="whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            কোর্সসমূহ
          </button>
          <button
            type="button"
            onClick={onNavigateLiveDemo}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'live-demo'
                ? 'text-emerald-700 font-semibold'
                : 'hover:text-emerald-700'
            }`}
          >
            লাইভ ক্লাসের ডেমো
          </button>
          <button
            type="button"
            onClick={onNavigateProfile}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              currentView === 'profile' || currentView === 'admin'
                ? 'text-emerald-700 font-semibold'
                : 'hover:text-emerald-700'
            }`}
          >
            প্রোফাইল ও অ্যাডমিন
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenReceipts}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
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
