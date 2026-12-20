import test from 'node:test';
import assert from 'node:assert/strict';
import { KURDISTAN_CITIES, getCityById } from '../data/kurdistanCities';
import {
  calculateDayPrayerTimes,
  calculateMonthPrayerTimes,
  calculateQiblaDirection,
  formatCountdown,
  formatCsvMonth,
  formatMinutesToTime,
  getKurdishDate,
  getKurdistanNowParts,
  getNextPrayerInfo,
} from './prayerTimes';

test('all 14 Kurdistan cities produce strictly ordered prayer times across all seasons', () => {
  const sampleDates = [
    [2026, 1, 15],
    [2026, 3, 21],
    [2026, 6, 21],
    [2026, 9, 22],
    [2026, 11, 30],
  ];

  for (const city of KURDISTAN_CITIES) {
    for (const [y, m, d] of sampleDates) {
      const t = calculateDayPrayerTimes(city, y, m, d, {
        method: 'kurdistan_awqaf',
        madhab: 'shafi',
      });
      assert.ok(t.imsak < t.fajr, `${city.id} ${t.dateKey}: imsak < fajr`);
      assert.ok(t.fajr < t.sunrise, `${city.id} ${t.dateKey}: fajr < sunrise`);
      assert.ok(t.sunrise < t.dhuhr, `${city.id} ${t.dateKey}: sunrise < dhuhr`);
      assert.ok(t.dhuhr < t.asr, `${city.id} ${t.dateKey}: dhuhr < asr`);
      assert.ok(t.asr < t.maghrib, `${city.id} ${t.dateKey}: asr < maghrib`);
      assert.ok(t.maghrib < t.isha, `${city.id} ${t.dateKey}: maghrib < isha`);
      assert.ok(t.midnight > t.isha, `${city.id} ${t.dateKey}: midnight > isha`);
      assert.ok(t.lastThird > t.midnight, `${city.id} ${t.dateKey}: lastThird > midnight`);
    }
  }
});

test('Duhok, Erbil, and Sulaymaniyah match official 366-day Kurdistan Awqaf timetable and change daily', () => {
  const duhok = getCityById('duhok');
  const erbil = getCityById('erbil');
  const suli = getCityById('sulaymaniyah');

  const duhokDec3 = calculateDayPrayerTimes(duhok, 2026, 12, 3, {
    method: 'kurdistan_awqaf',
    madhab: 'shafi',
  });
  assert.equal(formatMinutesToTime(duhokDec3.fajr), '05:29');
  assert.equal(formatMinutesToTime(duhokDec3.sunrise), '07:02');
  assert.equal(formatMinutesToTime(duhokDec3.dhuhr), '12:06');
  assert.equal(formatMinutesToTime(duhokDec3.asr), '14:41');
  assert.equal(formatMinutesToTime(duhokDec3.maghrib), '16:56');
  assert.equal(formatMinutesToTime(duhokDec3.isha), '18:16');

  const duhokDec4 = calculateDayPrayerTimes(duhok, 2026, 12, 4, {
    method: 'kurdistan_awqaf',
    madhab: 'shafi',
  });
  assert.equal(formatMinutesToTime(duhokDec4.sunrise), '07:03');
  assert.equal(formatMinutesToTime(duhokDec4.dhuhr), '12:07');

  const erbilDec3 = calculateDayPrayerTimes(erbil, 2026, 12, 3, {
    method: 'kurdistan_awqaf',
    madhab: 'shafi',
  });
  assert.equal(formatMinutesToTime(erbilDec3.fajr), '05:42');
  assert.equal(formatMinutesToTime(erbilDec3.sunrise), '07:02');
  assert.equal(formatMinutesToTime(erbilDec3.dhuhr), '12:04');
  assert.equal(formatMinutesToTime(erbilDec3.asr), '14:34');
  assert.equal(formatMinutesToTime(erbilDec3.maghrib), '16:55');
  assert.equal(formatMinutesToTime(erbilDec3.isha), '18:10');

  const suliJan9 = calculateDayPrayerTimes(suli, 2026, 1, 9, {
    method: 'kurdistan_awqaf',
    madhab: 'shafi',
  });
  assert.equal(formatMinutesToTime(suliJan9.fajr), '05:45');
  assert.equal(formatMinutesToTime(suliJan9.sunrise), '07:06');
  assert.equal(formatMinutesToTime(suliJan9.dhuhr), '12:09');
  assert.equal(formatMinutesToTime(suliJan9.asr), '14:48');
  assert.equal(formatMinutesToTime(suliJan9.maghrib), '17:09');
  assert.equal(formatMinutesToTime(suliJan9.isha), '18:19');

  const duhokJun21 = calculateDayPrayerTimes(duhok, 2026, 6, 21, {
    method: 'kurdistan_awqaf',
    madhab: 'shafi',
  });
  assert.equal(formatMinutesToTime(duhokJun21.fajr), '03:07');
  assert.equal(formatMinutesToTime(duhokJun21.sunrise), '04:58');
  assert.equal(formatMinutesToTime(duhokJun21.dhuhr), '12:18');
  assert.equal(formatMinutesToTime(duhokJun21.asr), '16:07');
  assert.equal(formatMinutesToTime(duhokJun21.maghrib), '19:34');
  assert.equal(formatMinutesToTime(duhokJun21.isha), '21:01');
});

test('Hanafi Asr is strictly later than Shafi Asr', () => {
  const erbil = getCityById('erbil');
  const shafi = calculateDayPrayerTimes(erbil, 2026, 6, 15, {
    method: 'kurdistan_awqaf',
    madhab: 'shafi',
  });
  const hanafi = calculateDayPrayerTimes(erbil, 2026, 6, 15, {
    method: 'kurdistan_awqaf',
    madhab: 'hanafi',
  });
  assert.ok(hanafi.asr > shafi.asr + 30, 'Hanafi Asr should be noticeably later than Shafi Asr');
  assert.equal(hanafi.dhuhr, shafi.dhuhr);
});

test('getNextPrayerInfo finds upcoming prayer and wraps to tomorrow Fajr after Isha', () => {
  const erbil = getCityById('erbil');
  const today = calculateDayPrayerTimes(erbil, 2026, 11, 30);
  const tomorrow = calculateDayPrayerTimes(erbil, 2026, 12, 1);

  // Mid-morning: after sunrise, before dhuhr
  const midMorning = getNextPrayerInfo(today, tomorrow, 9, 30, 0);
  assert.equal(midMorning.currentPrayer, 'sunrise');
  assert.equal(midMorning.nextPrayer, 'dhuhr');
  assert.equal(midMorning.isTomorrowFajr, false);
  assert.ok(midMorning.remainingSeconds > 0);
  assert.ok(midMorning.progressPercent >= 0 && midMorning.progressPercent <= 100);

  // Late night: 23:00 (after Isha)
  const lateNight = getNextPrayerInfo(today, tomorrow, 23, 0, 0);
  assert.equal(lateNight.currentPrayer, 'isha');
  assert.equal(lateNight.nextPrayer, 'fajr');
  assert.equal(lateNight.isTomorrowFajr, true);
  assert.equal(lateNight.nextPrayerMinutes, tomorrow.fajr);
  assert.ok(lateNight.remainingSeconds > 3600);
});

test('Qibla direction and distance for Kurdistan cities point South-Southwest toward Makkah', () => {
  const duhok = getCityById('duhok');
  const erbil = getCityById('erbil');
  const suli = getCityById('sulaymaniyah');

  const qDuhok = calculateQiblaDirection(duhok.latitude, duhok.longitude);
  const qErbil = calculateQiblaDirection(erbil.latitude, erbil.longitude);
  const qSuli = calculateQiblaDirection(suli.latitude, suli.longitude);

  assert.ok(qDuhok.bearingDegrees > 188 && qDuhok.bearingDegrees < 196);
  assert.ok(qErbil.bearingDegrees > 192 && qErbil.bearingDegrees < 200);
  assert.ok(qSuli.bearingDegrees > 196 && qSuli.bearingDegrees < 206);
  assert.ok(qErbil.distanceKm > 1600 && qErbil.distanceKm < 1800);
});

test('Kurdish solar calendar resolves Newroz and November 30 accurately', () => {
  const newroz = getKurdishDate(2026, 3, 21);
  assert.equal(newroz.year, 2726);
  assert.equal(newroz.monthIndex, 0); // Xakelewe
  assert.equal(newroz.day, 1);

  const nov30 = getKurdishDate(2026, 11, 30);
  assert.equal(nov30.year, 2726);
  assert.equal(nov30.monthIndex, 8); // Sermawerz
  assert.equal(nov30.day, 9);
});

test('Monthly timetable calculates exact days in month and exports CSV cleanly', () => {
  const erbil = getCityById('erbil');
  const feb2026 = calculateMonthPrayerTimes(erbil, 2026, 2);
  const feb2024 = calculateMonthPrayerTimes(erbil, 2024, 2);
  const nov2026 = calculateMonthPrayerTimes(erbil, 2026, 11);

  assert.equal(feb2026.length, 28);
  assert.equal(feb2024.length, 29);
  assert.equal(nov2026.length, 30);

  const csv = formatCsvMonth(erbil, nov2026, false);
  const lines = csv.split('\n');
  assert.equal(lines.length, 31); // header + 30 days
  assert.ok(lines[0].startsWith('Date,Imsak,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Isha'));
});

test('Time and countdown formatting work reliably', () => {
  assert.equal(formatMinutesToTime(325, false), '05:25');
  assert.equal(formatMinutesToTime(785, true), '1:05 PM');
  assert.equal(formatCountdown(3665), '01:01:05');
  assert.equal(getKurdistanNowParts(new Date('2026-11-30T09:00:00Z')).hour, 12);
});
