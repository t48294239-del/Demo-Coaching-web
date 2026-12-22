import React from 'react';
import { BookOpen, Home, PlayCircle, User } from 'lucide-react';
import { AppView } from '../types';
import { Tilt3D } from './Tilt3D';

interface BottomNavProps {
  currentView: AppView;
  activeTab: 'home' | 'courses' | 'live-demo' | 'profile';
  onSelectHome: () => void;
  onSelectCourses: () => void;
  onSelectLiveDemo: () => void;
  onSelectProfile: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectHome,
  onSelectCourses,
  onSelectLiveDemo,
  onSelectProfile,
}) => {
  const tabs = [
    {
      id: 'home' as const,
      label: 'হোম',
      icon: Home,
      onClick: onSelectHome,
    },
    {
      id: 'courses' as const,
      label: 'কোর্সসমূহ',
      icon: BookOpen,
      onClick: onSelectCourses,
    },
    {
      id: 'live-demo' as const,
      label: 'লাইভ ক্লাস ডেমো',
      icon: PlayCircle,
      onClick: onSelectLiveDemo,
    },
    {
      id: 'profile' as const,
      label: 'প্রোফাইল',
      icon: User,
      onClick: onSelectProfile,
    },
  ];

  return (
    <nav
      aria-label="মোবাইল নিচের নেভিগেশন"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/90 bg-white/95 px-2 py-1.5 shadow-[0_-8px_28px_rgba(15,23,42,0.08)] backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 items-center gap-1">
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <Tilt3D
              key={tab.id}
              asButton
              idleAnimation="breath"
              idleDelayMs={idx * 300}
              maxTilt={12}
              onClick={tab.onClick}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-emerald-600"
                />
              )}
              <Icon
                className={`h-5 w-5 transition-transform duration-150 ${
                  isActive ? 'scale-110 stroke-[2.3]' : 'stroke-[1.9]'
                }`}
                aria-hidden="true"
              />
              <span className="max-w-full truncate text-[10px] font-semibold tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </Tilt3D>
          );
        })}
      </div>
    </nav>
  );
};
