import { useEffect, useMemo, useRef, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { getCityById } from './data/kurdistanCities';
import {
  calculateDayPrayerTimes,
  calculateQiblaDirection,
  getKurdistanNowParts,
  getNextPrayerInfo,
  type AsrMadhab,
  type CalculationMethodId,
  type CorePrayerKey,
} from './utils/prayerTimes';
import { CORE_PRAYER_KEYS, getCityName, TRANSLATIONS, type Dialect } from './utils/i18n';
import {
  DEFAULT_ADHAN_TONE_ID,
  isValidAdhanToneId,
  playAdhanChime,
  type AdhanToneId,
} from './utils/adhanAudio';
import {
  checkNotificationPermission,
  isNativeApp,
  requestNotificationPermission,
  syncNativePrayerNotifications,
} from './utils/nativeNotifications';
import { TopBar, type ActiveTab } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { HeroCountdown } from './components/HeroCountdown';
import { PrayerTimesGrid } from './components/PrayerTimesGrid';
import { QiblaCompass } from './components/QiblaCompass';
import { QuranView } from './components/QuranView';
import { EasyReadingView } from './components/EasyReadingView';
import { AdhkarView } from './components/AdhkarView';
import { CitiesComparison } from './components/CitiesComparison';
import { MonthlySchedule } from './components/MonthlySchedule';
import { SettingsView } from './components/SettingsView';
import { CityModal } from './components/CityModal';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PWAInstallTopBanner } from './components/PWAInstallSection';

const STORAGE_KEY = 'kurdistan_adhan_prefs_v1';

interface PersistedPrefs {
  hasCompletedOnboarding: boolean;
  cityId: string;
  dialect: Dialect;
  method: CalculationMethodId;
  madhab: AsrMadhab;
  use12Hour: boolean;
  isDark: boolean;
  adhanToneId: AdhanToneId;
  alertsEnabled: Record<CorePrayerKey, boolean>;
}

const DEFAULT_PREFS: PersistedPrefs = {
  hasCompletedOnboarding: false,
  cityId: 'duhok',
  dialect: 'badini',
  method: 'kurdistan_awqaf',
  madhab: 'shafi',
  use12Hour: true,
  isDark: false,
  adhanToneId: DEFAULT_ADHAN_TONE_ID,
  alertsEnabled: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
};

function loadPrefs(): PersistedPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  const autostart =
    new URLSearchParams(window.location.search).get('autostart') === '1';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return autostart
        ? { ...DEFAULT_PREFS, hasCompletedOnboarding: true }
        : DEFAULT_PREFS;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
    return {
      hasCompletedOnboarding: autostart || Boolean(parsed.hasCompletedOnboarding),
      cityId: typeof parsed.cityId === 'string' ? parsed.cityId : DEFAULT_PREFS.cityId,
      dialect:
        parsed.dialect === 'badini' || parsed.dialect === 'sorani' || parsed.dialect === 'en'
          ? parsed.dialect
          : DEFAULT_PREFS.dialect,
      method:
        parsed.method === 'kurdistan_awqaf' ||
        parsed.method === 'mwl' ||
        parsed.method === 'egyptian' ||
        parsed.method === 'umm_al_qura' ||
        parsed.method === 'isna'
          ? parsed.method
          : DEFAULT_PREFS.method,
      madhab: parsed.madhab === 'hanafi' ? 'hanafi' : 'shafi',
      use12Hour: typeof parsed.use12Hour === 'boolean' ? parsed.use12Hour : DEFAULT_PREFS.use12Hour,
      isDark: Boolean(parsed.isDark),
      adhanToneId: isValidAdhanToneId(parsed.adhanToneId)
        ? parsed.adhanToneId
        : DEFAULT_ADHAN_TONE_ID,
      alertsEnabled: {
        ...DEFAULT_PREFS.alertsEnabled,
        ...(parsed.alertsEnabled ?? {}),
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<PersistedPrefs>(loadPrefs);
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [easyQuranInitialSurah, setEasyQuranInitialSurah] = useState<number | null>(null);
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [nowDate, setNowDate] = useState<Date>(() => new Date());
  const firedAlertsRef = useRef<Set<string>>(new Set());

  const t = TRANSLATIONS[prefs.dialect];
  const city = useMemo(() => getCityById(prefs.cityId), [prefs.cityId]);
  const calcOptions = useMemo(
    () => ({ method: prefs.method, madhab: prefs.madhab }),
    [prefs.method, prefs.madhab]
  );

  // Save preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage write errors
    }
  }, [prefs]);

  // Sync document direction, language, and dark class
  useEffect(() => {
    const root = document.documentElement;
    root.dir = t.dir;
    root.lang = t.langCode;
    if (prefs.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [t.dir, t.langCode, prefs.isDark]);

  // 1-second clock ticker
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowDate(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const nowParts = useMemo(() => getKurdistanNowParts(nowDate), [nowDate]);

  const todayTimes = useMemo(
    () =>
      calculateDayPrayerTimes(
        city,
        nowParts.year,
        nowParts.month,
        nowParts.day,
        calcOptions
      ),
    [city, nowParts.year, nowParts.month, nowParts.day, calcOptions]
  );

  const tomorrowTimes = useMemo(() => {
    const tomorrowUtc = new Date(
      Date.UTC(nowParts.year, nowParts.month - 1, nowParts.day + 1)
    );
    return calculateDayPrayerTimes(
      city,
      tomorrowUtc.getUTCFullYear(),
      tomorrowUtc.getUTCMonth() + 1,
      tomorrowUtc.getUTCDate(),
      calcOptions
    );
  }, [city, nowParts.year, nowParts.month, nowParts.day, calcOptions]);

  const nextPrayer = useMemo(
    () =>
      getNextPrayerInfo(
        todayTimes,
        tomorrowTimes,
        nowParts.hour,
        nowParts.minute,
        nowParts.second
      ),
    [todayTimes, tomorrowTimes, nowParts.hour, nowParts.minute, nowParts.second]
  );

  const qibla = useMemo(
    () => calculateQiblaDirection(city.latitude, city.longitude),
    [city.latitude, city.longitude]
  );

  // Trigger audio chime & optional Notification when an enabled prayer arrives
  useEffect(() => {
    for (const key of CORE_PRAYER_KEYS) {
      if (!prefs.alertsEnabled[key]) continue;
      if (nowParts.totalMinutes === todayTimes[key] && nowParts.second === 0) {
        const alertId = `${todayTimes.dateKey}-${city.id}-${key}`;
        if (!firedAlertsRef.current.has(alertId)) {
          firedAlertsRef.current.add(alertId);
          playAdhanChime(prefs.adhanToneId);
          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            try {
              new Notification(`${t.prayers[key]} — ${getCityName(city, prefs.dialect)}`, {
                body: t.brandTitle,
              });
            } catch {
              // Ignore notification failures
            }
          }
        }
      }
    }
  }, [
    nowParts.totalMinutes,
    nowParts.second,
    todayTimes,
    prefs.alertsEnabled,
    prefs.adhanToneId,
    prefs.dialect,
    city,
    t,
  ]);

  // Keep native Android exact offline prayer alarms in sync whenever settings change or app resumes
  const hasAutoRequestedNotifRef = useRef(false);
  useEffect(() => {
    if (!isNativeApp()) return;

    const runSync = async () => {
      if (!hasAutoRequestedNotifRef.current) {
        hasAutoRequestedNotifRef.current = true;
        const perm = await checkNotificationPermission();
        if (perm === 'default') {
          await requestNotificationPermission();
        }
      }
      await syncNativePrayerNotifications({
        city,
        calcOptions,
        alertsEnabled: prefs.alertsEnabled,
        adhanToneId: prefs.adhanToneId,
        dialect: prefs.dialect,
        daysAhead: 7,
      });
    };

    void runSync();

    let removeListener: (() => void) | undefined;
    void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) runSync();
    }).then((handle) => {
      removeListener = () => {
        void handle.remove();
      };
    });

    return () => {
      removeListener?.();
    };
  }, [city, calcOptions, prefs.alertsEnabled, prefs.adhanToneId, prefs.dialect]);

  function handleToggleAlert(key: CorePrayerKey) {
    setPrefs((prev) => ({
      ...prev,
      alertsEnabled: {
        ...prev.alertsEnabled,
        [key]: !prev.alertsEnabled[key],
      },
    }));
  }

  if (!prefs.hasCompletedOnboarding) {
    return (
      <OnboardingFlow
        t={t}
        dialect={prefs.dialect}
        selectedCityId={prefs.cityId}
        onChangeDialect={(dialect) => setPrefs((p) => ({ ...p, dialect }))}
        onSelectCity={(cityId) => setPrefs((p) => ({ ...p, cityId }))}
        onComplete={() => setPrefs((p) => ({ ...p, hasCompletedOnboarding: true }))}
      />
    );
  }

  return (
    <div
      dir={t.dir}
      className="bg-islamic-pattern min-h-screen text-[#13293D] dark:text-slate-100"
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col pb-24">
        <TopBar
          t={t}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          selectedCity={city}
          dialect={prefs.dialect}
          onOpenCityModal={() => setIsCityModalOpen(true)}
        />

        <PWAInstallTopBanner t={t} />

        <main className="flex-1">
          {activeTab === 'today' && (
            <>
              <HeroCountdown
                t={t}
                dialect={prefs.dialect}
                nowParts={nowParts}
                todayTimes={todayTimes}
                nextPrayer={nextPrayer}
                use12Hour={prefs.use12Hour}
              />

              <PrayerTimesGrid
                t={t}
                times={todayTimes}
                tomorrowFajrMinutes={tomorrowTimes.fajr}
                nextPrayer={nextPrayer}
                monthIndex={nowParts.month - 1}
                use12Hour={prefs.use12Hour}
                alertsEnabled={prefs.alertsEnabled}
                onToggleAlert={handleToggleAlert}
                onOpenMonthly={() => setActiveTab('monthly')}
              />
            </>
          )}

          {activeTab === 'monthly' && (
            <MonthlySchedule
              t={t}
              dialect={prefs.dialect}
              city={city}
              initialYear={nowParts.year}
              initialMonth={nowParts.month}
              todayDateKey={todayTimes.dateKey}
              options={calcOptions}
              use12Hour={prefs.use12Hour}
            />
          )}

          {activeTab === 'qibla' && (
            <QiblaCompass t={t} dialect={prefs.dialect} city={city} qibla={qibla} />
          )}

          {activeTab === 'quran' && (
            <QuranView
              t={t}
              onOpenEasyReading={(surahNumber) => {
                setEasyQuranInitialSurah(surahNumber);
                setActiveTab('easyQuran');
              }}
            />
          )}

          {activeTab === 'easyQuran' && (
            <EasyReadingView
              t={t}
              initialSurahNumber={easyQuranInitialSurah}
            />
          )}

          {activeTab === 'adhkar' && (
            <AdhkarView
              t={t}
              dialect={prefs.dialect}
              todayDateKey={todayTimes.dateKey}
            />
          )}

          {activeTab === 'cities' && (
            <CitiesComparison
              t={t}
              dialect={prefs.dialect}
              selectedCityId={city.id}
              year={nowParts.year}
              month={nowParts.month}
              day={nowParts.day}
              options={calcOptions}
              use12Hour={prefs.use12Hour}
              onSelectCity={(cityId) => setPrefs((p) => ({ ...p, cityId }))}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              t={t}
              dialect={prefs.dialect}
              onChangeDialect={(dialect) => setPrefs((p) => ({ ...p, dialect }))}
              method={prefs.method}
              onChangeMethod={(method) => setPrefs((p) => ({ ...p, method }))}
              madhab={prefs.madhab}
              onChangeMadhab={(madhab) => setPrefs((p) => ({ ...p, madhab }))}
              use12Hour={prefs.use12Hour}
              onChangeUse12Hour={(use12Hour) => setPrefs((p) => ({ ...p, use12Hour }))}
              isDark={prefs.isDark}
              onChangeIsDark={(isDark) => setPrefs((p) => ({ ...p, isDark }))}
              adhanToneId={prefs.adhanToneId}
              onChangeAdhanTone={(adhanToneId) => setPrefs((p) => ({ ...p, adhanToneId }))}
            />
          )}
        </main>
      </div>

      <BottomNav
        t={t}
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'easyQuran') setEasyQuranInitialSurah(null);
          setActiveTab(tab);
        }}
      />

      <CityModal
        t={t}
        dialect={prefs.dialect}
        isOpen={isCityModalOpen}
        selectedCityId={city.id}
        onSelectCity={(cityId) => setPrefs((p) => ({ ...p, cityId }))}
        onClose={() => setIsCityModalOpen(false)}
      />
    </div>
  );
}
