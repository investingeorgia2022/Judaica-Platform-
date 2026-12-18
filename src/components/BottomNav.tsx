import {
  FileCheck2,
  Gem,
  Lock,
  ScrollText,
  UserCheck,
} from 'lucide-react';
import type { ActiveTab } from '../types';
import type { TranslationDict } from '../i18n/translations';

interface BottomNavProps {
  t: TranslationDict;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export function BottomNav({ t, activeTab, onSelectTab }: BottomNavProps) {
  const isHubActive =
    activeTab === 'dashboard' ||
    activeTab === 'store' ||
    activeTab === 'bot' ||
    activeTab === 'business' ||
    activeTab === 'maaser';

  const tabs: {
    id: ActiveTab;
    label: string;
    icon: typeof ScrollText;
    active: boolean;
  }[] = [
    {
      id: 'marketplace',
      label: t.mobileNavMarket,
      icon: ScrollText,
      active: activeTab === 'marketplace',
    },
    {
      id: 'judaica',
      label: t.mobileNavBoutique,
      icon: Gem,
      active: activeTab === 'judaica',
    },
    {
      id: 'escrow',
      label: t.mobileNavEscrow,
      icon: Lock,
      active: activeTab === 'escrow',
    },
    {
      id: 'registry',
      label: t.mobileNavRegistry,
      icon: FileCheck2,
      active: activeTab === 'registry',
    },
    {
      id: 'dashboard',
      label: t.mobileNavHub,
      icon: UserCheck,
      active: isHubActive,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                tab.active ? 'text-indigo-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="max-w-full truncate px-1">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
