import type { KurdistanCity } from '../data/kurdistanCities';
import {
  calculateDayPrayerTimes,
  getKurdistanNowParts,
  type CalculationOptions,
  type CorePrayerKey,
} from './prayerTimes';
import { CORE_PRAYER_KEYS, getCityName, TRANSLATIONS, type Dialect } from './i18n';
import type { AdhanToneId } from './adhanAudio';

export interface ScheduledPrayerNotificationItem {
  id: number;
  prayerKey: CorePrayerKey;
  title: string;
  body: string;
  triggerAt: Date;
  channelId: string;
  soundFile: string;
  extra: {
    prayerKey: CorePrayerKey;
    cityId: string;
    dateKey: string;
    toneId: AdhanToneId;
  };
}

export interface BuildPrayerNotificationsParams {
  city: KurdistanCity;
  calcOptions: CalculationOptions;
  alertsEnabled: Record<CorePrayerKey, boolean>;
  adhanToneId: AdhanToneId;
  dialect: Dialect;
  nowDate?: Date;
  daysAhead?: number;
}

const KURDISTAN_UTC_OFFSET_MINUTES = 180; // UTC+3 (Asia/Baghdad)
const BASE_NOTIFICATION_ID = 1000;
const DAY_STRIDE = 10;

export function getAdhanChannelId(toneId: AdhanToneId): string {
  return `adhan_tone_${toneId}_v2`;
}

export function getAdhanSoundFile(toneId: AdhanToneId): string {
  return `${toneId}.mp3`;
}

/**
 * Converts a Kurdistan local calendar date + minutes since midnight into an exact UTC Date object.
 */
export function kurdistanMinutesToDate(
  year: number,
  month: number,
  day: number,
  minutesFromMidnight: number
): Date {
  const wholeMinutes = Math.round(minutesFromMidnight);
  const utcMs =
    Date.UTC(year, month - 1, day, 0, wholeMinutes - KURDISTAN_UTC_OFFSET_MINUTES, 0, 0);
  return new Date(utcMs);
}

/**
 * Generates deterministic future prayer notification items for native local alarm scheduling.
 */
export function buildUpcomingPrayerNotifications({
  city,
  calcOptions,
  alertsEnabled,
  adhanToneId,
  dialect,
  nowDate = new Date(),
  daysAhead = 7,
}: BuildPrayerNotificationsParams): ScheduledPrayerNotificationItem[] {
  const nowParts = getKurdistanNowParts(nowDate);
  const nowMs = nowDate.getTime();
  const t = TRANSLATIONS[dialect];
  const cityLabel = getCityName(city, dialect);
  const channelId = getAdhanChannelId(adhanToneId);
  const soundFile = getAdhanSoundFile(adhanToneId);
  const safeDays = Math.max(1, Math.min(30, Math.floor(daysAhead)));

  const items: ScheduledPrayerNotificationItem[] = [];

  for (let dayOffset = 0; dayOffset < safeDays; dayOffset += 1) {
    const utcDay = new Date(
      Date.UTC(nowParts.year, nowParts.month - 1, nowParts.day + dayOffset)
    );
    const year = utcDay.getUTCFullYear();
    const month = utcDay.getUTCMonth() + 1;
    const day = utcDay.getUTCDate();

    const dayTimes = calculateDayPrayerTimes(city, year, month, day, calcOptions);

    for (let prayerIdx = 0; prayerIdx < CORE_PRAYER_KEYS.length; prayerIdx += 1) {
      const prayerKey = CORE_PRAYER_KEYS[prayerIdx];
      if (!alertsEnabled[prayerKey]) continue;

      const triggerAt = kurdistanMinutesToDate(year, month, day, dayTimes[prayerKey]);
      if (triggerAt.getTime() <= nowMs) continue;

      items.push({
        id: BASE_NOTIFICATION_ID + dayOffset * DAY_STRIDE + prayerIdx,
        prayerKey,
        title: `${t.prayers[prayerKey]} — ${cityLabel}`,
        body: t.brandTitle,
        triggerAt,
        channelId,
        soundFile,
        extra: {
          prayerKey,
          cityId: city.id,
          dateKey: dayTimes.dateKey,
          toneId: adhanToneId,
        },
      });
    }
  }

  return items;
}
