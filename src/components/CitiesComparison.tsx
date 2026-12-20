import { Check, MapPin } from 'lucide-react';
import {
  formatMinutesClockOnly,
  type CalculationOptions,
  getAllCitiesComparison,
} from '../utils/prayerTimes';
import { getCityGovernorate, getCityName, type Dialect, type Translations } from '../utils/i18n';

interface CitiesComparisonProps {
  t: Translations;
  dialect: Dialect;
  selectedCityId: string;
  year: number;
  month: number;
  day: number;
  options: CalculationOptions;
  use12Hour: boolean;
  onSelectCity: (cityId: string) => void;
}

export function CitiesComparison({
  t,
  dialect,
  selectedCityId,
  year,
  month,
  day,
  options,
  use12Hour,
  onSelectCity,
}: CitiesComparisonProps) {
  const rows = getAllCitiesComparison(year, month, day, options);

  return (
    <section aria-label={t.citiesOverviewTitle} className="space-y-3 px-4 pt-2 pb-4">
      <div className="rounded-2xl bg-white px-5 py-4 shadow-[0_2px_12px_rgba(15,36,56,0.04)] dark:border dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-lg font-bold text-[#13293D] dark:text-slate-100">
          {t.citiesOverviewTitle}
        </h1>
        <p className="mt-0.5 text-xs text-[#647B8C] dark:text-slate-400">
          {t.citiesOverviewSubtitle}
        </p>
      </div>

      <div className="space-y-2.5">
        {rows.map(({ city, times }) => {
          const isSelected = city.id === selectedCityId;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => onSelectCity(city.id)}
              className={`w-full rounded-2xl px-4 py-3.5 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                isSelected
                  ? 'border-2 border-[#10B981] bg-[#E5F9F3] shadow-[0_4px_16px_rgba(16,185,129,0.12)] dark:border-emerald-400 dark:bg-emerald-950/45'
                  : 'border border-transparent bg-white shadow-[0_2px_10px_rgba(15,36,56,0.04)] hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isSelected
                        ? 'bg-[#10B981] text-white'
                        : 'bg-[#EAF2F8] text-[#13293D] dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-base font-bold text-[#13293D] dark:text-slate-100">
                      {getCityName(city, dialect)}
                    </div>
                    <div className="truncate text-xs text-[#647B8C] dark:text-slate-400">
                      {getCityGovernorate(city, dialect)}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <div className="text-center">
                    <div className="text-[10px] text-[#647B8C] dark:text-slate-400">
                      {t.prayers.fajr}
                    </div>
                    <div
                      dir="ltr"
                      className="font-clock-tabular text-sm font-bold text-[#0F2438] dark:text-white"
                    >
                      {formatMinutesClockOnly(times.fajr, use12Hour)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-[#647B8C] dark:text-slate-400">
                      {t.prayers.dhuhr}
                    </div>
                    <div
                      dir="ltr"
                      className="font-clock-tabular text-sm font-bold text-[#0F2438] dark:text-white"
                    >
                      {formatMinutesClockOnly(times.dhuhr, use12Hour)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-[#647B8C] dark:text-slate-400">
                      {t.prayers.maghrib}
                    </div>
                    <div
                      dir="ltr"
                      className="font-clock-tabular text-sm font-bold text-[#0F766E] dark:text-emerald-400"
                    >
                      {formatMinutesClockOnly(times.maghrib, use12Hour)}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
