import { useEffect, useState } from 'react';
import { BellRing, Check, Music2, Play, Square } from 'lucide-react';
import type { AsrMadhab, CalculationMethodId } from '../utils/prayerTimes';
import {
  ALL_MADHABS,
  ALL_METHODS,
  type Dialect,
  type Translations,
} from '../utils/i18n';
import {
  ADHAN_TONES,
  DEFAULT_ADHAN_TONE_ID,
  playAdhanChime,
  stopAdhanChime,
  type AdhanToneId,
} from '../utils/adhanAudio';
import {
  checkNotificationPermission,
  isNativeApp,
  requestNotificationPermission,
  scheduleNativeTestNotification,
  syncNativePrayerNotifications,
  type NotificationPermissionState,
} from '../utils/nativeNotifications';
import { getCityById } from '../data/kurdistanCities';
import type { CorePrayerKey } from '../utils/prayerTimes';
import { PWAInstallSection } from './PWAInstallSection';

interface SettingsViewProps {
  t: Translations;
  dialect: Dialect;
  onChangeDialect: (d: Dialect) => void;
  method: CalculationMethodId;
  onChangeMethod: (m: CalculationMethodId) => void;
  madhab: AsrMadhab;
  onChangeMadhab: (m: AsrMadhab) => void;
  use12Hour: boolean;
  onChangeUse12Hour: (v: boolean) => void;
  isDark: boolean;
  onChangeIsDark: (v: boolean) => void;
  adhanToneId: AdhanToneId;
  onChangeAdhanTone: (id: AdhanToneId) => void;
  cityId: string;
  alertsEnabled: Record<CorePrayerKey, boolean>;
}

export function SettingsView({
  t,
  dialect,
  onChangeDialect,
  method,
  onChangeMethod,
  madhab,
  onChangeMadhab,
  use12Hour,
  onChangeUse12Hour,
  isDark,
  onChangeIsDark,
  adhanToneId,
  onChangeAdhanTone,
  cityId,
  alertsEnabled,
}: SettingsViewProps) {
  const native = isNativeApp();
  const [playingToneId, setPlayingToneId] = useState<AdhanToneId | null>(null);
  const [testScheduledMsg, setTestScheduledMsg] = useState(false);
  const [notifStatus, setNotifStatus] = useState<NotificationPermissionState>(
    () => {
      if (native) return 'default';
      if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
      return Notification.permission;
    }
  );

  useEffect(() => {
    if (native) {
      void checkNotificationPermission().then(setNotifStatus);
    }
    return () => {
      stopAdhanChime();
    };
  }, [native]);

  function handleToggleTonePreview(toneId: AdhanToneId) {
    if (playingToneId === toneId) {
      stopAdhanChime();
      setPlayingToneId(null);
    } else {
      const started = playAdhanChime(toneId, () => setPlayingToneId(null));
      setPlayingToneId(started ? toneId : null);
    }
  }

  async function handleRequestNotifications() {
    const result = await requestNotificationPermission();
    setNotifStatus(result);
    if (native && result === 'granted') {
      await syncNativePrayerNotifications({
        city: getCityById(cityId),
        calcOptions: { method, madhab },
        alertsEnabled,
        adhanToneId,
        dialect,
        daysAhead: 7,
      });
    }
  }

  async function handleTestNativeBackgroundSound() {
    const ok = await scheduleNativeTestNotification(
      adhanToneId,
      t.brandTitle,
      t.adhanTones[adhanToneId].name
    );
    if (ok) {
      setNotifStatus('granted');
      setTestScheduledMsg(true);
      window.setTimeout(() => setTestScheduledMsg(false), 6000);
    }
  }

  const dialectOptions: Array<{ id: Dialect; label: string }> = [
    { id: 'badini', label: 'کوردی — بادینی' },
    { id: 'sorani', label: 'کوردی — سۆرانی' },
    { id: 'en', label: 'English' },
  ];

  return (
    <div className="px-4 pt-2 pb-4">
      <section
        aria-label={t.settingsTitle}
        className="rounded-2xl bg-white p-5 shadow-[0_2px_14px_rgba(15,36,56,0.05)] dark:border dark:border-slate-800 dark:bg-slate-900"
      >
      <div className="border-b border-slate-100 pb-5 dark:border-slate-800">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t.settingsTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.settingsSubtitle}
        </p>
      </div>

      <div className="mt-6 space-y-8">
        {/* Dialect / Language */}
        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.dialectLabel}
          </label>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {dialectOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDialect(opt.id)}
                aria-pressed={dialect === opt.id}
                className={`h-11 rounded-xl border px-4 text-sm font-medium cursor-pointer ${
                  dialect === opt.id
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Calculation Method */}
        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.methodLabel}
          </label>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ALL_METHODS.map((mId) => {
              const info = t.methods[mId];
              const active = method === mId;
              return (
                <button
                  key={mId}
                  type="button"
                  onClick={() => onChangeMethod(mId)}
                  aria-pressed={active}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-start cursor-pointer ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/90 dark:border-emerald-500 dark:bg-emerald-950/60'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {info.name}
                  </span>
                  <span className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                    {info.note}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asr Madhab */}
        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.madhabLabel}
          </label>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ALL_MADHABS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChangeMadhab(m)}
                aria-pressed={madhab === m}
                className={`h-11 rounded-xl border px-4 text-sm font-medium cursor-pointer ${
                  madhab === m
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {m === 'shafi' ? t.shafiLabel : t.hanafiLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Time format & Appearance */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.timeFormatLabel}
            </label>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeUse12Hour(false)}
                aria-pressed={!use12Hour}
                className={`h-11 rounded-xl border px-3 text-sm font-medium cursor-pointer ${
                  !use12Hour
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.format24h}
              </button>
              <button
                type="button"
                onClick={() => onChangeUse12Hour(true)}
                aria-pressed={use12Hour}
                className={`h-11 rounded-xl border px-3 text-sm font-medium cursor-pointer ${
                  use12Hour
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.format12h}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.themeLabel}
            </label>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeIsDark(false)}
                aria-pressed={!isDark}
                className={`h-11 rounded-xl border px-3 text-sm font-medium cursor-pointer ${
                  !isDark
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.lightMode}
              </button>
              <button
                type="button"
                onClick={() => onChangeIsDark(true)}
                aria-pressed={isDark}
                className={`h-11 rounded-xl border px-3 text-sm font-medium cursor-pointer ${
                  isDark
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.darkMode}
              </button>
            </div>
          </div>
        </div>

        {/* Adhan Alerts & Calm Religious Tones */}
        <div className="border-t border-slate-100 pt-6 dark:border-slate-800">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.adhanToneLabel}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {t.adhanToneHint}
              </p>
            </div>
            <Music2 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" />
          </div>

          <div
            className="mt-4 space-y-2"
            role="radiogroup"
            aria-label={t.adhanToneLabel}
          >
            {ADHAN_TONES.map((tone) => {
              const active = adhanToneId === tone.id;
              const isPlaying = playingToneId === tone.id;
              const info = t.adhanTones[tone.id];
              const isDefault = tone.id === DEFAULT_ADHAN_TONE_ID;

              return (
                <div
                  key={tone.id}
                  data-testid={`tone-option-${tone.id}`}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                    active
                      ? 'border-emerald-700 bg-emerald-50/90 dark:border-emerald-500 dark:bg-emerald-950/50'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeAdhanTone(tone.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-500'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {info.name}
                        </span>
                        {isDefault && (
                          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300">
                            {t.defaultBadge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {info.note}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid={`tone-preview-${tone.id}`}
                    onClick={() => handleToggleTonePreview(tone.id)}
                    aria-label={`${isPlaying ? t.previewStopLabel : t.previewPlayLabel}: ${info.name}`}
                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      isPlaying
                        ? 'border-emerald-700 bg-emerald-800 text-white dark:border-emerald-500 dark:bg-emerald-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>{t.previewStopLabel}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>{t.previewPlayLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                void handleRequestNotifications();
              }}
              disabled={notifStatus === 'granted' || notifStatus === 'unsupported'}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <BellRing className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>
                {notifStatus === 'granted'
                  ? native
                    ? t.nativeNotifsGranted
                    : t.browserNotifsGranted
                  : notifStatus === 'denied'
                    ? native
                      ? t.nativeNotifsDenied
                      : t.browserNotifsDenied
                    : notifStatus === 'unsupported'
                      ? t.browserNotifsUnsupported
                      : native
                        ? t.enableNativeNotifs
                        : t.enableBrowserNotifs}
              </span>
            </button>

            {native && (
              <button
                type="button"
                data-testid="native-test-notif-btn"
                onClick={() => {
                  void handleTestNativeBackgroundSound();
                }}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {testScheduledMsg ? t.nativeTestNotifScheduled : t.nativeTestNotifBtn}
                </span>
              </button>
            )}
          </div>
        </div>

        <PWAInstallSection t={t} />
      </div>
    </section>
    </div>
  );
}
