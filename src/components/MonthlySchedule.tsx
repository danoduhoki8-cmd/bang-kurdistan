import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Printer } from 'lucide-react';
import type { KurdistanCity } from '../data/kurdistanCities';
import {
  calculateMonthPrayerTimes,
  formatCsvMonth,
  formatMinutesClockOnly,
  type CalculationOptions,
} from '../utils/prayerTimes';
import { getCityName, type Dialect, type Translations } from '../utils/i18n';

interface MonthlyScheduleProps {
  t: Translations;
  dialect: Dialect;
  city: KurdistanCity;
  initialYear: number;
  initialMonth: number;
  todayDateKey: string;
  options: CalculationOptions;
  use12Hour: boolean;
}

export function MonthlySchedule({
  t,
  dialect,
  city,
  initialYear,
  initialMonth,
  todayDateKey,
  options,
  use12Hour,
}: MonthlyScheduleProps) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);

  const rows = useMemo(
    () => calculateMonthPrayerTimes(city, year, month, options),
    [city, year, month, options]
  );

  const cityName = getCityName(city, dialect);
  const monthLabel = `${t.gregorianMonths[month - 1]} ${year}`;

  function handlePrevMonth() {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  function handleDownloadCsv() {
    const csv = formatCsvMonth(city, rows, use12Hour);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prayer-times-${city.id}-${year}-${String(month).padStart(2, '0')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const isRtl = t.dir === 'rtl';

  return (
    <div className="px-4 pt-2 pb-4">
      <section
        aria-label={t.monthlyTitle}
        className="rounded-2xl bg-white p-5 shadow-[0_2px_14px_rgba(15,36,56,0.05)] dark:border dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h1 className="text-lg font-bold text-[#13293D] dark:text-slate-100">
              {t.monthlyTitle} — {cityName}
            </h1>
            <p className="mt-0.5 text-xs text-[#647B8C] dark:text-slate-400">
              {t.methods[options.method].name} ·{' '}
              {options.madhab === 'shafi' ? t.shafiLabel : t.hanafiLabel}
            </p>
          </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={t.prevMonth}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-white dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
            <span
              data-testid="monthly-heading"
              className="min-w-[130px] px-3 text-center text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap"
            >
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={t.nextMonth}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-white dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{t.downloadCsv}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>{t.printSchedule}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <th className="py-3 px-3 text-start">{t.dateColumn}</th>
              <th className="py-3 px-3 text-start">{t.prayers.imsak}</th>
              <th className="py-3 px-3 text-start">{t.prayers.fajr}</th>
              <th className="py-3 px-3 text-start">{t.prayers.sunrise}</th>
              <th className="py-3 px-3 text-start">{t.prayers.dhuhr}</th>
              <th className="py-3 px-3 text-start">{t.prayers.asr}</th>
              <th className="py-3 px-3 text-start">{t.prayers.maghrib}</th>
              <th className="py-3 px-3 text-start">{t.prayers.isha}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.map((r) => {
              const isToday = r.dateKey === todayDateKey;
              return (
                <tr
                  key={r.dateKey}
                  data-today={isToday ? 'true' : 'false'}
                  className={
                    isToday
                      ? 'bg-emerald-50/85 font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }
                >
                  <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">
                    <span>{r.dateKey}</span>
                    {isToday && (
                      <span className="ms-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        ({t.todayBadge})
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular text-slate-500 dark:text-slate-400">
                    {formatMinutesClockOnly(r.imsak, use12Hour)}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular">
                    {formatMinutesClockOnly(r.fajr, use12Hour)}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular text-slate-500 dark:text-slate-400">
                    {formatMinutesClockOnly(r.sunrise, use12Hour)}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular">
                    {formatMinutesClockOnly(r.dhuhr, use12Hour)}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular">
                    {formatMinutesClockOnly(r.asr, use12Hour)}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular font-semibold">
                    {formatMinutesClockOnly(r.maghrib, use12Hour)}
                  </td>
                  <td className="py-2.5 px-2 font-clock-tabular">
                    {formatMinutesClockOnly(r.isha, use12Hour)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
    </div>
  );
}
