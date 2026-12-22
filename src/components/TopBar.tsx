import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { KurdistanCity } from '../data/kurdistanCities';
import { getCityName, type Dialect, type Translations } from '../utils/i18n';

export type ActiveTab =
  | 'today'
  | 'monthly'
  | 'qibla'
  | 'quran'
  | 'easyQuran'
  | 'adhkar'
  | 'cities'
  | 'settings';

interface TopBarProps {
  t: Translations;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  selectedCity: KurdistanCity;
  dialect: Dialect;
  onOpenCityModal: () => void;
}

export function TopBar({
  t,
  activeTab,
  onTabChange,
  selectedCity,
  dialect,
  onOpenCityModal,
}: TopBarProps) {
  const cityName = getCityName(selectedCity, dialect);
  const ChevronIcon = t.dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <header className="no-print flex items-center justify-between gap-3 px-4 pt-4 pb-2">
      {/* Start: City Selector Pill matching Bang header */}
      <button
        type="button"
        onClick={onOpenCityModal}
        aria-label={`${t.changeCity}: ${cityName}`}
        className="inline-flex min-w-0 items-center gap-2 rounded-full bg-white px-2.5 py-1.5 shadow-[0_2px_12px_rgba(15,36,56,0.06)] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-slate-900 dark:border dark:border-slate-800 dark:hover:bg-slate-800 cursor-pointer"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2F8] text-[#13293D] dark:bg-slate-800 dark:text-emerald-400">
          <MapPin className="h-4 w-4" />
        </span>

        <span className="truncate text-sm font-medium text-[#364F64] dark:text-slate-300">
          {t.prayerTimesInPrefix}
        </span>

        <span className="rounded-full bg-[#E9F1F7] px-3 py-0.5 text-sm font-bold text-[#13293D] dark:bg-emerald-950/70 dark:text-emerald-300 whitespace-nowrap">
          {cityName}
        </span>

        <ChevronIcon className="h-4 w-4 shrink-0 text-[#647B8C] dark:text-slate-400" />
      </button>

      {/* End: Circular Mosque button (opens Cities overview / returns Home) */}
      <button
        type="button"
        onClick={() => onTabChange(activeTab === 'cities' ? 'today' : 'cities')}
        aria-label={t.navCities}
        aria-pressed={activeTab === 'cities'}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-[0_2px_12px_rgba(15,36,56,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 cursor-pointer ${
          activeTab === 'cities'
            ? 'bg-[#13293D] text-white dark:bg-emerald-600'
            : 'bg-white text-[#13293D] hover:bg-slate-50 dark:bg-slate-900 dark:border dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2.2c.45.7 1.35 1.75 2.4 2.75 1.15 1.08 1.6 1.85 1.6 2.85v1.2h-8V7.8c0-1 .45-1.77 1.6-2.85C10.65 3.95 11.55 2.9 12 2.2ZM5 7.5a.8.8 0 0 1 .8.8v11.2H4.2V8.3a.8.8 0 0 1 .8-.8Zm14 0a.8.8 0 0 1 .8.8v11.2h-1.6V8.3a.8.8 0 0 1 .8-.8ZM7 10.2h10v9.3h-3.3v-3.1a1.7 1.7 0 0 0-3.4 0v3.1H7v-9.3ZM3 19.5h18v1.5H3v-1.5Z" />
        </svg>
      </button>
    </header>
  );
}
