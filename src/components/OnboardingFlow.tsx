import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  MapPin,
  Search,
} from 'lucide-react';
import { KURDISTAN_CITIES } from '../data/kurdistanCities';
import {
  getCityGovernorate,
  getCityName,
  type Dialect,
  type Translations,
} from '../utils/i18n';

interface OnboardingFlowProps {
  t: Translations;
  dialect: Dialect;
  selectedCityId: string;
  onChangeDialect: (dialect: Dialect) => void;
  onSelectCity: (cityId: string) => void;
  onComplete: () => void;
}

const LANGUAGE_OPTIONS: {
  id: Dialect;
  nativeTitle: string;
  nativeSubtitle: string;
}[] = [
  {
    id: 'badini',
    nativeTitle: 'کوردی (بادینی)',
    nativeSubtitle: 'دهۆک · زاخۆ · ئاکرێ · ئامێدی',
  },
  {
    id: 'sorani',
    nativeTitle: 'کوردی (سۆرانی)',
    nativeSubtitle: 'هەولێر · سلێمانی · کەرکووک · هەڵەبجە',
  },
  {
    id: 'en',
    nativeTitle: 'English',
    nativeSubtitle: 'Kurdistan Region Prayer Times',
  },
];

export function OnboardingFlow({
  t,
  dialect,
  selectedCityId,
  onChangeDialect,
  onSelectCity,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<'language' | 'city'>('language');
  const [cityQuery, setCityQuery] = useState('');

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return KURDISTAN_CITIES;
    return KURDISTAN_CITIES.filter(
      (c) =>
        c.nameBadini.toLowerCase().includes(q) ||
        c.nameSorani.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.governorateBadini.toLowerCase().includes(q) ||
        c.governorateSorani.toLowerCase().includes(q) ||
        c.governorateEn.toLowerCase().includes(q)
    );
  }, [cityQuery]);

  const ForwardIcon = t.dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = t.dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div
      dir={t.dir}
      className="bg-islamic-pattern flex min-h-screen flex-col items-center justify-center px-4 py-8 text-[#13293D] dark:text-slate-100"
    >
      <div className="w-full max-w-[480px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_8px_32px_rgba(15,36,56,0.08)] dark:border-slate-800 dark:bg-slate-900">
        {/* Progress Header */}
        <div className="border-b border-slate-100 px-6 py-5 sm:px-7 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/pwa-192x192.png"
                alt={t.brandTitle}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-xl object-cover shadow-sm"
              />
              <span className="text-base font-bold tracking-tight text-[#13293D] dark:text-slate-100">
                {t.brandTitle}
              </span>
            </div>

            <span className="text-xs font-medium text-[#647B8C] dark:text-slate-400">
              {step === 'language' ? t.onboardingStep1 : t.onboardingStep2}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2" aria-hidden="true">
            <div className="h-1.5 rounded-full bg-[#10B981]" />
            <div
              className={`h-1.5 rounded-full ${
                step === 'city'
                  ? 'bg-[#10B981]'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          </div>
        </div>

        {/* Step 1: Language Selection */}
        {step === 'language' && (
          <div data-testid="onboarding-step-language" className="p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                {t.onboardingWelcomeTitle}
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {t.onboardingLanguageTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {t.onboardingLanguageSubtitle}
              </p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label={t.onboardingLanguageTitle}>
              {LANGUAGE_OPTIONS.map((option) => {
                const active = dialect === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`onboarding-lang-${option.id}`}
                    onClick={() => onChangeDialect(option.id)}
                    className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-4 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      active
                        ? 'border-emerald-700 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        <Globe className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-base font-bold">{option.nativeTitle}</div>
                        <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {option.nativeSubtitle}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-500'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                data-testid="onboarding-next-btn"
                onClick={() => setStep('city')}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:w-auto cursor-pointer"
              >
                <span>{t.onboardingNext}</span>
                <ForwardIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: City Selection */}
        {step === 'city' && (
          <div data-testid="onboarding-step-city" className="p-6 sm:p-8">
            <div className="mb-5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {t.onboardingCityTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {t.onboardingCitySubtitle}
              </p>
            </div>

            <div className="mb-4">
              <label htmlFor="onboarding-city-search" className="sr-only">
                {t.searchCityPlaceholder}
              </label>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute start-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="onboarding-city-search"
                  type="search"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder={t.searchCityPlaceholder}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 ps-10 pe-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto pe-1">
              {filteredCities.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t.noCitiesFound}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {filteredCities.map((city) => {
                    const active = city.id === selectedCityId;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        data-testid={`onboarding-city-${city.id}`}
                        onClick={() => onSelectCity(city.id)}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                          active
                            ? 'border-emerald-700 bg-emerald-50/85 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                            <span className="truncate text-sm font-semibold">
                              {getCityName(city, dialect)}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {getCityGovernorate(city, dialect)}
                          </div>
                        </div>

                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <button
                type="button"
                data-testid="onboarding-back-btn"
                onClick={() => setStep('language')}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <BackIcon className="h-4 w-4" />
                <span>{t.onboardingBack}</span>
              </button>

              <button
                type="button"
                data-testid="onboarding-finish-btn"
                onClick={onComplete}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 text-sm font-semibold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:flex-initial cursor-pointer"
              >
                <span>{t.onboardingFinish}</span>
                <Check className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
