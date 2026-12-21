import test from 'node:test';
import assert from 'node:assert/strict';
import { getCityById } from '../data/kurdistanCities';
import {
  buildUpcomingPrayerNotifications,
  getAdhanChannelId,
  kurdistanMinutesToDate,
} from './notificationSchedule';

test('kurdistanMinutesToDate converts UTC+3 Kurdistan time to exact UTC Date', () => {
  // 2026-12-20 12:00 Kurdistan (UTC+3) === 2026-12-20 09:00 UTC
  const date = kurdistanMinutesToDate(2026, 12, 20, 12 * 60);
  assert.equal(date.toISOString(), '2026-12-20T09:00:00.000Z');
});

test('buildUpcomingPrayerNotifications excludes past prayers and schedules real azan_main.mp3', () => {
  const duhok = getCityById('duhok');
  // 2026-12-20 13:30 Kurdistan (10:30 UTC) — after Fajr, Sunrise, Dhuhr; before Asr, Maghrib, Isha
  const nowDate = new Date('2026-12-20T10:30:00.000Z');

  const items = buildUpcomingPrayerNotifications({
    city: duhok,
    calcOptions: { method: 'kurdistan_awqaf', madhab: 'shafi' },
    alertsEnabled: {
      fajr: true,
      sunrise: false,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    },
    adhanToneId: 'azan_main',
    dialect: 'badini',
    nowDate,
    daysAhead: 2,
  });

  // Day 0 remaining: asr, maghrib, isha (3)
  // Day 1 enabled: fajr, dhuhr, asr, maghrib, isha (5)
  assert.equal(items.length, 8);
  assert.equal(items[0].prayerKey, 'asr');
  assert.equal(items.some((item) => item.prayerKey === 'sunrise'), false);
  assert.equal(items[0].channelId, getAdhanChannelId('azan_main'));
  assert.equal(items[0].soundFile, 'azan_main.mp3');

  // Every trigger must be strictly in the future and IDs must be unique integers
  const idSet = new Set<number>();
  for (const item of items) {
    assert.ok(item.triggerAt.getTime() > nowDate.getTime());
    assert.equal(Number.isInteger(item.id), true);
    assert.equal(idSet.has(item.id), false);
    idSet.add(item.id);
  }
});
