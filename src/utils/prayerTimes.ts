import { KURDISTAN_CITIES, getCityById, type KurdistanCity } from '../data/kurdistanCities';
import { AWQAF_TABLES } from '../data/awqafKurdistanTables';

export type CalculationMethodId =
  | 'kurdistan_awqaf'
  | 'mwl'
  | 'egyptian'
  | 'umm_al_qura'
  | 'isna';
export type AsrMadhab = 'shafi' | 'hanafi';
export type PrayerKey = 'imsak' | 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type CorePrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface CalculationOptions {
  method: CalculationMethodId;
  madhab: AsrMadhab;
}

export interface DayPrayerTimes {
  dateKey: string; // YYYY-MM-DD
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  imsak: number; // minutes from midnight (0..1440)
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  midnight: number; // minutes from midnight (may be >= 1440 for after midnight)
  lastThird: number; // minutes from midnight (may be >= 1440)
  daylightMinutes: number;
}

export interface NextPrayerInfo {
  currentPrayer: CorePrayerKey | 'isha';
  nextPrayer: CorePrayerKey;
  nextPrayerMinutes: number;
  remainingSeconds: number;
  progressPercent: number;
  isTomorrowFajr: boolean;
}

export interface QiblaInfo {
  bearingDegrees: number;
  distanceKm: number;
  cardinal: 'S' | 'SSW' | 'SW' | 'SSE';
}

export interface KurdistanNowParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  totalMinutes: number;
  weekday: number; // 0 = Sunday .. 6 = Saturday
}

export interface KurdishDateParts {
  year: number;
  monthIndex: number; // 0..11 (0 = Xakelewe)
  day: number;
}

interface MethodParams {
  fajrAngle: number;
  ishaAngle: number | null;
  ishaOffsetMinutes?: number;
}

const METHOD_PARAMS: Record<CalculationMethodId, MethodParams> = {
  // Kurdistan & Iraq standard astronomical parameters (no artificial sea-horizon dip or offsets)
  kurdistan_awqaf: {
    fajrAngle: 18.5,
    ishaAngle: null,
    ishaOffsetMinutes: 90,
  },
  mwl: {
    fajrAngle: 18.0,
    ishaAngle: 17.0,
  },
  egyptian: {
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  umm_al_qura: {
    fajrAngle: 18.5,
    ishaAngle: null,
    ishaOffsetMinutes: 90,
  },
  isna: {
    fajrAngle: 15.0,
    ishaAngle: 15.0,
  },
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const KURDISTAN_UTC_OFFSET_HOURS = 3; // Asia/Baghdad UTC+3, no DST

function sinDeg(deg: number): number {
  return Math.sin(deg * DEG2RAD);
}

function cosDeg(deg: number): number {
  return Math.cos(deg * DEG2RAD);
}

function tanDeg(deg: number): number {
  return Math.tan(deg * DEG2RAD);
}

function arcsinDeg(x: number): number {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}

function arccosDeg(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}

function arccotDeg(x: number): number {
  return Math.atan(1 / x) * RAD2DEG;
}

function normalizeAngle(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

function normalizeHours(hours: number): number {
  const mod = hours % 24;
  return mod < 0 ? mod + 24 : mod;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; eqTimeHours: number } {
  const D = jd - 2451545.0;
  const g = normalizeAngle(357.529 + 0.98560028 * D);
  const q = normalizeAngle(280.459 + 0.98564736 * D);
  const L = normalizeAngle(q + 1.915 * sinDeg(g) + 0.02 * sinDeg(2 * g));
  const e = 23.439 - 0.00000036 * D;

  const ra =
    Math.atan2(cosDeg(e) * sinDeg(L), cosDeg(L)) * RAD2DEG / 15;
  const eqt = q / 15 - normalizeHours(ra);
  // Keep equation of time in [-1, 1] hours range
  let eqTimeHours = eqt;
  if (eqTimeHours > 12) eqTimeHours -= 24;
  if (eqTimeHours < -12) eqTimeHours += 24;

  const declination = arcsinDeg(sinDeg(e) * sinDeg(L));
  return { declination, eqTimeHours };
}

function hourAngleForElevation(
  latitude: number,
  declination: number,
  elevationAngleDeg: number
): number {
  const numerator = sinDeg(elevationAngleDeg) - sinDeg(latitude) * sinDeg(declination);
  const denominator = cosDeg(latitude) * cosDeg(declination);
  const cosH = numerator / denominator;
  if (cosH > 1 || cosH < -1) {
    // High latitude fallback (never occurs in Kurdistan ~35-37°N, but safe)
    return 0;
  }
  return arccosDeg(cosH) / 15;
}

function asrHourAngle(
  latitude: number,
  declination: number,
  shadowFactor: number
): number {
  const angle = arccotDeg(shadowFactor + tanDeg(Math.abs(latitude - declination)));
  return hourAngleForElevation(latitude, declination, angle);
}

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

export function formatMinutesToTime(
  totalMinutes: number,
  use12Hour = false
): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  if (!use12Hour) {
    return `${pad2(hours24)}:${pad2(mins)}`;
  }
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${pad2(mins)} ${period}`;
}

export function formatMinutesClockOnly(
  totalMinutes: number,
  use12Hour = false
): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  if (!use12Hour) {
    return `${pad2(hours24)}:${pad2(mins)}`;
  }
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${pad2(hours12)}:${pad2(mins)}`;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

export function getKurdistanNowParts(now: Date = new Date()): KurdistanNowParts {
  // Kurdistan Region / Iraq operates strictly on UTC+3 year-round
  const shiftedMs = now.getTime() + KURDISTAN_UTC_OFFSET_HOURS * 3600 * 1000;
  const d = new Date(shiftedMs);
  const hour = d.getUTCHours();
  const minute = d.getUTCMinutes();
  const second = d.getUTCSeconds();
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour,
    minute,
    second,
    totalMinutes: hour * 60 + minute,
    weekday: d.getUTCDay(),
  };
}

const GOVERNORATE_REF_MAP: Record<string, string> = {
  amedi: 'duhok',
  soran: 'erbil',
  koya: 'erbil',
  ranya: 'sulaymaniyah',
  chamchamal: 'sulaymaniyah',
  qaladiza: 'sulaymaniyah',
};

function getOfficialAwqafTuple(
  city: KurdistanCity,
  month: number,
  day: number
): [number, number, number, number, number, number] | null {
  const mmDd = `${pad2(month)}-${pad2(day)}`;
  const direct = AWQAF_TABLES[city.id]?.[mmDd];
  if (direct) {
    return [direct[0], direct[1], direct[2], direct[3], direct[4], direct[5]];
  }
  const refId = GOVERNORATE_REF_MAP[city.id];
  if (!refId) return null;
  const refTuple = AWQAF_TABLES[refId]?.[mmDd];
  if (!refTuple) return null;
  const refCity = getCityById(refId);
  const deltaMin = Math.round((refCity.longitude - city.longitude) * 4);
  return [
    refTuple[0] + deltaMin,
    refTuple[1] + deltaMin,
    refTuple[2] + deltaMin,
    refTuple[3] + deltaMin,
    refTuple[4] + deltaMin,
    refTuple[5] + deltaMin,
  ];
}

export function calculateDayPrayerTimes(
  city: KurdistanCity,
  year: number,
  month: number,
  day: number,
  options: CalculationOptions = { method: 'kurdistan_awqaf', madhab: 'shafi' }
): DayPrayerTimes {
  const params = METHOD_PARAMS[options.method] ?? METHOD_PARAMS.kurdistan_awqaf;
  const baseJd = julianDate(year, month, day);
  const jdAtLocalHour = (localHour: number) =>
    baseJd + (localHour - KURDISTAN_UTC_OFFSET_HOURS) / 24;

  // Two-pass per-prayer solar position for astronomical methods and Hanafi Asr
  const approxNoonHours = 12 + KURDISTAN_UTC_OFFSET_HOURS - city.longitude / 15;
  const computeSolarNoon = (jd: number) => {
    const pos = sunPosition(jd);
    return {
      declination: pos.declination,
      noonHours: 12 + KURDISTAN_UTC_OFFSET_HOURS - city.longitude / 15 - pos.eqTimeHours,
    };
  };

  // Standard atmospheric refraction + solar semi-diameter (0.833 deg)
  const SUNRISE_SUNSET_DIP = -0.833;
  const shadowFactor = options.madhab === 'hanafi' ? 2 : 1;

  const dhuhrPass1 = computeSolarNoon(jdAtLocalHour(approxNoonHours));
  const dhuhrPos = computeSolarNoon(jdAtLocalHour(dhuhrPass1.noonHours));
  const astroDhuhrMin = Math.round(dhuhrPos.noonHours * 60);

  const asrPass1 = computeSolarNoon(jdAtLocalHour(15));
  const asrApprox =
    asrPass1.noonHours + asrHourAngle(city.latitude, asrPass1.declination, shadowFactor);
  const asrPos = computeSolarNoon(jdAtLocalHour(asrApprox));
  const asrOffset = asrHourAngle(city.latitude, asrPos.declination, shadowFactor);
  const astroAsrMin = Math.round((asrPos.noonHours + asrOffset) * 60);

  let fajrMin: number;
  let sunriseMin: number;
  let dhuhrMin: number;
  let asrMin: number;
  let maghribMin: number;
  let ishaMin: number;

  const awqafTuple =
    options.method === 'kurdistan_awqaf'
      ? getOfficialAwqafTuple(city, month, day)
      : null;

  if (awqafTuple) {
    [fajrMin, sunriseMin, dhuhrMin, asrMin, maghribMin, ishaMin] = awqafTuple;
    if (options.madhab === 'hanafi') {
      // Preserve official Kurdistan Dhuhr alignment while applying Hanafi shadow factor
      asrMin = astroAsrMin + (dhuhrMin - astroDhuhrMin);
    }
  } else {
    const fajrPass1 = computeSolarNoon(jdAtLocalHour(5));
    const fajrApprox =
      fajrPass1.noonHours -
      hourAngleForElevation(city.latitude, fajrPass1.declination, -params.fajrAngle);
    const fajrPos = computeSolarNoon(jdAtLocalHour(fajrApprox));

    const sunrisePass1 = computeSolarNoon(jdAtLocalHour(6));
    const sunriseApprox =
      sunrisePass1.noonHours -
      hourAngleForElevation(city.latitude, sunrisePass1.declination, SUNRISE_SUNSET_DIP);
    const sunrisePos = computeSolarNoon(jdAtLocalHour(sunriseApprox));

    const maghribPass1 = computeSolarNoon(jdAtLocalHour(18));
    const maghribApprox =
      maghribPass1.noonHours +
      hourAngleForElevation(city.latitude, maghribPass1.declination, SUNRISE_SUNSET_DIP);
    const maghribPos = computeSolarNoon(jdAtLocalHour(maghribApprox));

    const fajrOffset = hourAngleForElevation(
      city.latitude,
      fajrPos.declination,
      -params.fajrAngle
    );
    const sunriseOffset = hourAngleForElevation(
      city.latitude,
      sunrisePos.declination,
      SUNRISE_SUNSET_DIP
    );
    const maghribOffset = hourAngleForElevation(
      city.latitude,
      maghribPos.declination,
      SUNRISE_SUNSET_DIP
    );

    fajrMin = Math.round((fajrPos.noonHours - fajrOffset) * 60);
    sunriseMin = Math.round((sunrisePos.noonHours - sunriseOffset) * 60);
    dhuhrMin = astroDhuhrMin;
    asrMin = astroAsrMin;
    maghribMin = Math.round((maghribPos.noonHours + maghribOffset) * 60);

    if (params.ishaAngle !== null) {
      const ishaPass1 = computeSolarNoon(jdAtLocalHour(19.5));
      const ishaApprox =
        ishaPass1.noonHours +
        hourAngleForElevation(city.latitude, ishaPass1.declination, -params.ishaAngle);
      const ishaPos = computeSolarNoon(jdAtLocalHour(ishaApprox));
      const ishaOffset = hourAngleForElevation(
        city.latitude,
        ishaPos.declination,
        -params.ishaAngle
      );
      ishaMin = Math.round((ishaPos.noonHours + ishaOffset) * 60);
    } else {
      ishaMin = maghribMin + (params.ishaOffsetMinutes ?? 90);
    }
  }

  const imsakMin = fajrMin - 10;

  // Islamic night is from Maghrib to Fajr of next day
  const nightDuration = fajrMin + 1440 - maghribMin;
  const midnightMin = maghribMin + Math.round(nightDuration / 2);
  const lastThirdMin = maghribMin + Math.round((nightDuration * 2) / 3);

  const dateKey = `${year}-${pad2(month)}-${pad2(day)}`;

  return {
    dateKey,
    year,
    month,
    day,
    imsak: imsakMin,
    fajr: fajrMin,
    sunrise: sunriseMin,
    dhuhr: dhuhrMin,
    asr: asrMin,
    maghrib: maghribMin,
    isha: ishaMin,
    midnight: midnightMin,
    lastThird: lastThirdMin,
    daylightMinutes: maghribMin - sunriseMin,
  };
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function calculateMonthPrayerTimes(
  city: KurdistanCity,
  year: number,
  month: number,
  options: CalculationOptions = { method: 'kurdistan_awqaf', madhab: 'shafi' }
): DayPrayerTimes[] {
  const daysCount = getDaysInMonth(year, month);
  const rows: DayPrayerTimes[] = [];
  for (let d = 1; d <= daysCount; d += 1) {
    rows.push(calculateDayPrayerTimes(city, year, month, d, options));
  }
  return rows;
}

export function getNextPrayerInfo(
  todayTimes: DayPrayerTimes,
  tomorrowTimes: DayPrayerTimes,
  currentHour: number,
  currentMinute: number,
  currentSecond: number
): NextPrayerInfo {
  const nowSec = currentHour * 3600 + currentMinute * 60 + currentSecond;
  const schedule: Array<{ key: CorePrayerKey; sec: number }> = [
    { key: 'fajr', sec: todayTimes.fajr * 60 },
    { key: 'sunrise', sec: todayTimes.sunrise * 60 },
    { key: 'dhuhr', sec: todayTimes.dhuhr * 60 },
    { key: 'asr', sec: todayTimes.asr * 60 },
    { key: 'maghrib', sec: todayTimes.maghrib * 60 },
    { key: 'isha', sec: todayTimes.isha * 60 },
  ];

  for (let i = 0; i < schedule.length; i += 1) {
    if (nowSec < schedule[i].sec) {
      const next = schedule[i];
      const prevSec = i === 0 ? (todayTimes.isha - 1440) * 60 : schedule[i - 1].sec;
      const prevKey = i === 0 ? 'isha' : schedule[i - 1].key;
      const totalSpan = Math.max(1, next.sec - prevSec);
      const elapsed = Math.max(0, nowSec - prevSec);
      return {
        currentPrayer: prevKey,
        nextPrayer: next.key,
        nextPrayerMinutes: Math.round(next.sec / 60),
        remainingSeconds: next.sec - nowSec,
        progressPercent: Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100))),
        isTomorrowFajr: false,
      };
    }
  }

  // After today's Isha -> next prayer is tomorrow's Fajr
  const tomorrowFajrSec = (tomorrowTimes.fajr + 1440) * 60;
  const todayIshaSec = todayTimes.isha * 60;
  const totalSpan = Math.max(1, tomorrowFajrSec - todayIshaSec);
  const elapsed = Math.max(0, nowSec - todayIshaSec);

  return {
    currentPrayer: 'isha',
    nextPrayer: 'fajr',
    nextPrayerMinutes: tomorrowTimes.fajr,
    remainingSeconds: tomorrowFajrSec - nowSec,
    progressPercent: Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100))),
    isTomorrowFajr: true,
  };
}

// Kaaba coordinates in Makkah
const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

export function calculateQiblaDirection(latitude: number, longitude: number): QiblaInfo {
  const lat1 = latitude * DEG2RAD;
  const lat2 = KAABA_LAT * DEG2RAD;
  const dLng = (KAABA_LNG - longitude) * DEG2RAD;

  const y = Math.sin(dLng);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLng);
  const bearingDegrees = Math.round(normalizeAngle(Math.atan2(y, x) * RAD2DEG) * 10) / 10;

  // Haversine distance in km
  const R = 6371;
  const dLat = lat2 - lat1;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c * 10) / 10;

  let cardinal: QiblaInfo['cardinal'] = 'SSW';
  if (bearingDegrees < 170) cardinal = 'SSE';
  else if (bearingDegrees < 191.25) cardinal = 'S';
  else if (bearingDegrees < 213.75) cardinal = 'SSW';
  else cardinal = 'SW';

  return { bearingDegrees, distanceKm, cardinal };
}

function isGregorianLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// Accurate Kurdish Solar Calendar (starts Newroz = March 21, Year = Gregorian + 700)
export function getKurdishDate(year: number, month: number, day: number): KurdishDateParts {
  // Determine Newroz day (March 21 for standard modern Kurdish calendar)
  const currentUtc = Date.UTC(year, month - 1, day);
  const newrozThisYear = Date.UTC(year, 2, 21); // March 21

  let kurdishYear: number;
  let newrozRef: number;

  if (currentUtc >= newrozThisYear) {
    kurdishYear = year + 700;
    newrozRef = newrozThisYear;
  } else {
    kurdishYear = year + 699;
    newrozRef = Date.UTC(year - 1, 2, 21);
  }

  const dayOfYear = Math.floor((currentUtc - newrozRef) / 86400000); // 0-indexed from 1 Xakelewe

  // First 6 months have 31 days (186 days), next 5 have 30 days (150 days), 12th has 29/30
  if (dayOfYear < 186) {
    const monthIndex = Math.floor(dayOfYear / 31);
    const kDay = (dayOfYear % 31) + 1;
    return { year: kurdishYear, monthIndex, day: kDay };
  }

  const rem = dayOfYear - 186;
  if (rem < 150) {
    const monthIndex = 6 + Math.floor(rem / 30);
    const kDay = (rem % 30) + 1;
    return { year: kurdishYear, monthIndex, day: kDay };
  }

  const lastDay = rem - 150 + 1;
  const maxLast = isGregorianLeap(currentUtc >= newrozThisYear ? year + 1 : year) ? 30 : 29;
  return {
    year: kurdishYear,
    monthIndex: 11,
    day: Math.min(maxLast, lastDay),
  };
}

export function getHijriDateString(year: number, month: number, day: number, isEnglish: boolean): string {
  try {
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const locale = isEnglish ? 'en-US-u-ca-islamic-umalqura' : 'ar-IQ-u-ca-islamic-umalqura';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return '';
  }
}

export function formatCsvMonth(
  city: KurdistanCity,
  rows: DayPrayerTimes[],
  use12Hour: boolean
): string {
  const headers = ['Date', 'Imsak', 'Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.dateKey,
        formatMinutesToTime(r.imsak, use12Hour),
        formatMinutesToTime(r.fajr, use12Hour),
        formatMinutesToTime(r.sunrise, use12Hour),
        formatMinutesToTime(r.dhuhr, use12Hour),
        formatMinutesToTime(r.asr, use12Hour),
        formatMinutesToTime(r.maghrib, use12Hour),
        formatMinutesToTime(r.isha, use12Hour),
      ].join(',')
    );
  }
  return lines.join('\n');
}

export function getAllCitiesComparison(
  year: number,
  month: number,
  day: number,
  options: CalculationOptions
): Array<{ city: KurdistanCity; times: DayPrayerTimes }> {
  return KURDISTAN_CITIES.map((city) => ({
    city,
    times: calculateDayPrayerTimes(city, year, month, day, options),
  }));
}
