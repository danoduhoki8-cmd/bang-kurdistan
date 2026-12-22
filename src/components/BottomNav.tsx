import {
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  Compass,
  HeartHandshake,
  Home,
  Settings,
} from 'lucide-react';
import type { ActiveTab } from './TopBar';
import type { Translations } from '../utils/i18n';

interface BottomNavProps {
  t: Translations;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export function BottomNav({ t, activeTab, onTabChange }: BottomNavProps) {
  const items: Array<{
    id: ActiveTab;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'today', label: t.navToday, Icon: Home },
    { id: 'monthly', label: t.navMonthly, Icon: CalendarDays },
    { id: 'qibla', label: t.navQibla, Icon: Compass },
    { id: 'quran', label: t.navQuran, Icon: BookOpen },
    { id: 'easyQuran', label: t.navEasyQuran, Icon: BookOpenCheck },
    { id: 'adhkar', label: t.navAdhkar, Icon: HeartHandshake },
    { id: 'settings', label: t.navSettings, Icon: Settings },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="no-print fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px]"
    >
      <div className="flex items-end justify-between gap-0.5 overflow-x-auto no-scrollbar rounded-t-[26px] border-t border-slate-200/70 bg-white/95 px-2 pt-2 pb-2.5 shadow-[0_-6px_24px_rgba(15,36,56,0.08)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        {items.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`nav-tab-${id}`}
              onClick={() => onTabChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex shrink-0 flex-col items-center justify-end gap-1 px-1.5 py-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <span
                className={`flex items-center justify-center transition-transform ${
                  isActive
                    ? '-mt-6 h-11 w-11 rounded-full bg-[#13293D] text-white shadow-[0_6px_16px_rgba(19,41,61,0.3)] ring-4 ring-white dark:bg-emerald-600 dark:ring-slate-900'
                    : 'h-7 w-7 text-[#647B8C] group-hover:text-[#13293D] dark:text-slate-400 dark:group-hover:text-slate-200'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>

              <span
                className={`text-[10px] leading-tight whitespace-nowrap ${
                  isActive
                    ? 'font-bold text-[#13293D] dark:text-emerald-400'
                    : 'font-medium text-[#647B8C] dark:text-slate-400'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
