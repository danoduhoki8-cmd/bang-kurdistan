import { useEffect, useMemo, useRef } from 'react';
import {
  BadgeCheck,
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { KURDISTAN_CITIES, type KurdistanCity } from '../data/kurdistanCities';
import { calculateQiblaDirection, type QiblaInfo } from '../utils/prayerTimes';
import {
  findNearestKurdistanCity,
  isAlignedWithQibla,
  relativeQiblaAngle,
} from '../utils/compassMath';
import { useCompassHeading } from '../hooks/useCompassHeading';
import { useUserLocation } from '../hooks/useUserLocation';
import { getCityName, type Dialect, type Translations } from '../utils/i18n';

interface QiblaCompassProps {
  t: Translations;
  dialect: Dialect;
  city: KurdistanCity;
  qibla: QiblaInfo;
}

export function QiblaCompass({ t, dialect, city, qibla }: QiblaCompassProps) {
  const { coords, status: gpsStatus, requestLocation } = useUserLocation(true);

  const effectiveQibla = useMemo(() => {
    if (coords) {
      return calculateQiblaDirection(coords.latitude, coords.longitude);
    }
    return qibla;
  }, [coords, qibla]);

  const nearestCity = useMemo(() => {
    if (coords) {
      return findNearestKurdistanCity(coords.latitude, coords.longitude, KURDISTAN_CITIES);
    }
    return city;
  }, [coords, city]);

  const activeLocationName = getCityName(nearestCity, dialect);
  const cardinalText = t.cardinals[effectiveQibla.cardinal];

  const {
    heading,
    dialRotation,
    isLive,
    needsPermission,
    permissionDenied,
    sensorUnavailable,
    unavailableReason,
    requestCompassPermission,
    retryCompass,
  } = useCompassHeading();

  const aligned =
    isLive &&
    heading !== null &&
    isAlignedWithQibla(effectiveQibla.bearingDegrees, heading, 5);
  const signedTurn =
    isLive && heading !== null
      ? Math.round(relativeQiblaAngle(effectiveQibla.bearingDegrees, heading))
      : null;

  const isOffTarget = !aligned;

  const wasAlignedRef = useRef(false);
  useEffect(() => {
    if (aligned && !wasAlignedRef.current) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(40);
        } catch {
          // Ignore vibration restrictions
        }
      }
    }
    wasAlignedRef.current = aligned;
  }, [aligned]);

  return (
    <div className="px-4 pt-2 pb-4">
      <section
        aria-label={t.qiblaSectionTitle}
        data-testid="qibla-compass"
        data-compass-live={isLive ? 'true' : 'false'}
        data-compass-heading={heading ?? ''}
        data-dial-rotation={Math.round(dialRotation)}
        data-qibla-aligned={aligned ? 'true' : 'false'}
        data-gps-status={gpsStatus}
        data-nearest-city={nearestCity.id}
        className="flex flex-col items-center gap-4"
      >
        {/* Top Distance Banner Card (Bang Style) */}
        <div className="w-full rounded-2xl border border-amber-200/80 bg-white px-4 py-3.5 text-center shadow-[0_2px_12px_rgba(15,36,56,0.06)] dark:border-amber-700/40 dark:bg-slate-900">
          <p className="text-base font-bold text-[#13293D] dark:text-slate-100">
            {t.qiblaDistancePrefix}{' '}
            <span dir="ltr" className="inline-block font-clock-tabular text-amber-700 dark:text-amber-400">
              {effectiveQibla.distanceKm.toFixed(1)}
            </span>{' '}
            {t.qiblaDistanceSuffix}
          </p>

          {/* GPS Location Status & Permission Request */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            {gpsStatus === 'granted' ? (
              <button
                type="button"
                data-testid="gps-refresh-btn"
                onClick={requestLocation}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300 cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t.gpsActiveNearPrefix} {activeLocationName}
                </span>
              </button>
            ) : gpsStatus === 'requesting' ? (
              <span
                data-testid="gps-requesting-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <LocateFixed className="h-3.5 w-3.5 animate-pulse" />
                <span>{t.gpsRequesting}</span>
              </span>
            ) : (
              <button
                type="button"
                data-testid="gps-request-btn"
                onClick={requestLocation}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#13293D] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5 text-[#0F766E] dark:text-emerald-400" />
                <span>{t.gpsRequestBtn}</span>
              </button>
            )}
          </div>

          {gpsStatus === 'denied' && (
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t.gpsDeniedHint} ({activeLocationName})
            </p>
          )}
        </div>

        {/* Live Permission Button (iOS Safari) or Live Guidance Pill */}
        {needsPermission ? (
          <button
            type="button"
            data-testid="enable-live-compass-btn"
            onClick={() => {
              void requestCompassPermission();
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0F766E] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#0c625b] dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
          >
            <Navigation className="h-4 w-4" />
            <span>{t.liveCompassEnableBtn}</span>
          </button>
        ) : aligned ? (
          <div
            data-testid="qibla-aligned-badge"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-800 shadow-sm dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <BadgeCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{t.qiblaAlignedBadge}</span>
          </div>
        ) : isLive && signedTurn !== null ? (
          <div
            data-testid="qibla-turn-hint"
            className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-red-50 px-4 py-1.5 text-xs font-bold text-red-700 shadow-sm dark:border-red-700/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {signedTurn > 0 ? (
              <>
                <RotateCw className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t.qiblaTurnRight}{' '}
                  <span dir="ltr" className="inline-block font-clock-tabular">
                    {Math.abs(signedTurn)}°
                  </span>
                </span>
              </>
            ) : (
              <>
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t.qiblaTurnLeft}{' '}
                  <span dir="ltr" className="inline-block font-clock-tabular">
                    {Math.abs(signedTurn)}°
                  </span>
                </span>
              </>
            )}
          </div>
        ) : permissionDenied || sensorUnavailable ? (
          <div className="flex flex-col items-center gap-2">
            <p className="max-w-xs text-center text-xs font-medium text-amber-800 dark:text-amber-300">
              {unavailableReason === 'iframe'
                ? t.compassIframeBlocked
                : unavailableReason === 'permission'
                  ? t.compassPermissionBlocked
                  : t.liveCompassUnavailable}
            </p>
            <button
              type="button"
              data-testid="retry-compass-btn"
              onClick={retryCompass}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#13293D] shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 text-[#0F766E] dark:text-emerald-400" />
              <span>{t.compassRetryBtn}</span>
            </button>
          </div>
        ) : (
          <p className="text-center text-xs font-medium text-[#647B8C] dark:text-slate-400">
            {t.liveCompassWaiting}
          </p>
        )}

        {/* Top-of-Phone Pointer + Gold-Bezel Green/Red Compass Dial */}
        <div className="flex flex-col items-center">
          {/* Fixed top-of-phone reference marker: GREEN when aligned, RED when off-target */}
          <div className="mb-1 flex flex-col items-center" aria-hidden="true">
            <div
              className={`h-3 w-2 rounded-full ${
                aligned
                  ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.85)]'
                  : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.7)]'
              }`}
            />
            <svg width="20" height="11" viewBox="0 0 20 11" className="mt-0.5">
              <polygon
                points="10,11 1,0 19,0"
                className={aligned ? 'fill-emerald-600' : 'fill-red-600'}
              />
            </svg>
          </div>

          <div
            className={`relative flex h-72 w-72 shrink-0 items-center justify-center rounded-full p-1 ${
              aligned
                ? 'ring-4 ring-emerald-400/50 shadow-[0_0_32px_rgba(16,185,129,0.32)]'
                : 'ring-4 ring-red-400/45 shadow-[0_0_28px_rgba(239,68,68,0.24)]'
            }`}
          >
            <svg
              viewBox="0 0 260 260"
              className="h-full w-full drop-shadow-md"
              role="img"
              aria-label={`${t.qiblaSectionTitle} ${effectiveQibla.bearingDegrees}°`}
            >
              <defs>
                {/* Metallic Gold Bezel Gradient */}
                <linearGradient id="goldBezel" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="30%" stopColor="#D97706" />
                  <stop offset="65%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#A16207" />
                </linearGradient>

                {/* Green (toward Qibla) to Red (away from Qibla) sector backdrop matching reference video */}
                <linearGradient id="qiblaZoneGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#16A34A" stopOpacity="0.96" />
                  <stop offset="42%" stopColor="#15803D" stopOpacity="0.62" />
                  <stop offset="56%" stopColor="#0F172A" stopOpacity="0.9" />
                  <stop offset="72%" stopColor="#B91C1C" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity="0.96" />
                </linearGradient>

                {/* Golden Center Starburst Glow */}
                <radialGradient id="kaabaGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#FACC15" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
                </radialGradient>

                {/* Alignment status needle glow */}
                <filter id="needleGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow
                    dx="0"
                    dy="0"
                    stdDeviation="3.5"
                    floodColor={aligned ? '#22C55E' : '#EF4444'}
                    floodOpacity="0.9"
                  />
                </filter>
              </defs>

              {/* Outer Dark Frame + Gold Bezel */}
              <circle cx="130" cy="130" r="127" fill="#0F172A" />
              <circle
                cx="130"
                cy="130"
                r="121"
                fill="#0B1220"
                stroke="url(#goldBezel)"
                strokeWidth="9"
              />

              {/* Rotating Compass Rose & Qibla Arrow (rotates live with the phone until pointing to Qibla at top) */}
              <g data-testid="qibla-rotating-dial" transform={`rotate(${dialRotation} 130 130)`}>
                {/* Green-front / Red-back directional zone oriented toward Qibla */}
                <circle
                  cx="130"
                  cy="130"
                  r="114"
                  fill="url(#qiblaZoneGradient)"
                  transform={`rotate(${effectiveQibla.bearingDegrees} 130 130)`}
                />

                {/* Subtle dark inner circle behind Kaaba */}
                <circle
                  cx="130"
                  cy="130"
                  r="72"
                  fill="#0B1220"
                  fillOpacity="0.88"
                  stroke="#334155"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />

                {/* Degree Tick Ring */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const deg = i * 15;
                  return (
                    <line
                      key={deg}
                      x1="130"
                      y1="18"
                      x2="130"
                      y2={i % 6 === 0 ? '26' : '22'}
                      stroke="#FFFFFF"
                      strokeOpacity={i % 6 === 0 ? '0.85' : '0.3'}
                      strokeWidth={i % 6 === 0 ? '2' : '1'}
                      transform={`rotate(${deg} 130 130)`}
                    />
                  );
                })}

                {/* Kurdish Cardinal Labels inside the dial (counter-rotated to remain upright & readable) */}
                <text
                  x="130"
                  y="39"
                  textAnchor="middle"
                  dominantBaseline="central"
                  direction="rtl"
                  fontFamily="Vazirmatn, sans-serif"
                  fontSize="12"
                  fontWeight="700"
                  fill="#FFFFFF"
                  transform={`rotate(${-dialRotation} 130 39)`}
                >
                  {t.compassNorth}
                </text>
                <text
                  x="130"
                  y="222"
                  textAnchor="middle"
                  dominantBaseline="central"
                  direction="rtl"
                  fontFamily="Vazirmatn, sans-serif"
                  fontSize="12"
                  fontWeight="700"
                  fill="#FFFFFF"
                  fillOpacity="0.95"
                  transform={`rotate(${-dialRotation} 130 222)`}
                >
                  {t.compassSouth}
                </text>
                <text
                  x="217"
                  y="130"
                  textAnchor="middle"
                  dominantBaseline="central"
                  direction="rtl"
                  fontFamily="Vazirmatn, sans-serif"
                  fontSize="11"
                  fontWeight="700"
                  fill="#FFFFFF"
                  fillOpacity="0.9"
                  transform={`rotate(${-dialRotation} 217 130)`}
                >
                  {t.compassEast}
                </text>
                <text
                  x="43"
                  y="130"
                  textAnchor="middle"
                  dominantBaseline="central"
                  direction="rtl"
                  fontFamily="Vazirmatn, sans-serif"
                  fontSize="11"
                  fontWeight="700"
                  fill="#FFFFFF"
                  fillOpacity="0.9"
                  transform={`rotate(${-dialRotation} 43 130)`}
                >
                  {t.compassWest}
                </text>

                {/* Qibla Arrow Needle pointing toward Makkah */}
                <g
                  transform={`rotate(${effectiveQibla.bearingDegrees} 130 130)`}
                  filter="url(#needleGlow)"
                >
                  {/* Tail fletching */}
                  <polygon
                    points="130,204 123,218 130,213 137,218"
                    fill={aligned ? '#22C55E' : '#EF4444'}
                  />
                  <line
                    x1="130"
                    y1="130"
                    x2="130"
                    y2="210"
                    stroke="#0F172A"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="130"
                    y1="130"
                    x2="130"
                    y2="208"
                    stroke={aligned ? '#4ADE80' : '#F87171'}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  {/* Main Arrow Shaft toward Qibla */}
                  <line
                    x1="130"
                    y1="130"
                    x2="130"
                    y2="46"
                    stroke="#0F172A"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="130"
                    y1="130"
                    x2="130"
                    y2="48"
                    stroke={aligned ? '#22C55E' : '#EF4444'}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />

                  {/* Arrowhead Tip */}
                  <polygon
                    points="130,25 119,53 130,47 141,53"
                    fill={aligned ? '#22C55E' : '#EF4444'}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                </g>
              </g>

              {/* Center Golden Rays & Kaaba Emblem */}
              <circle cx="130" cy="130" r="44" fill="url(#kaabaGlow)" />
              {Array.from({ length: 8 }).map((_, i) => (
                <polygon
                  key={i}
                  points="130,84 126,130 134,130"
                  fill="#FDE047"
                  fillOpacity="0.82"
                  transform={`rotate(${i * 45} 130 130)`}
                />
              ))}

              {/* 3D Isometric Kaaba Icon */}
              <g transform="translate(130 130)">
                {/* Top Roof */}
                <polygon points="0,-16 15,-8 0,0 -15,-8" fill="#1E293B" stroke="#FACC15" strokeWidth="1.2" />
                {/* Left Wall */}
                <polygon points="-15,-8 0,0 0,17 -15,9" fill="#0F172A" stroke="#475569" strokeWidth="0.9" />
                {/* Right Wall */}
                <polygon points="15,-8 0,0 0,17 15,9" fill="#020617" stroke="#334155" strokeWidth="0.9" />
                {/* Golden Kiswah Belt */}
                <polygon points="-15,-2 0,6 0,9 -15,1" fill="#FACC15" />
                <polygon points="15,-2 0,6 0,9 15,1" fill="#EAB308" />
              </g>

              {/* Top Phone-Alignment Notch */}
              <line
                x1="130"
                y1="2"
                x2="130"
                y2="14"
                stroke={aligned ? '#22C55E' : '#EF4444'}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Twin Status Pills Below Compass (Bang Style: Green Qibla ✓ when aligned, Red when off-target) */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {aligned ? (
            <div
              data-testid="qibla-status-pill"
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-emerald-400 bg-emerald-50 px-5 text-sm font-bold text-emerald-700 shadow-sm dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <BadgeCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span>{t.qiblaWord}</span>
            </div>
          ) : (
            <div
              data-testid="qibla-status-pill"
              className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-red-400 bg-red-50 px-5 text-sm font-bold text-red-700 shadow-sm dark:border-red-600/80 dark:bg-red-950/60 dark:text-red-300"
            >
              <Navigation className="h-4 w-4 text-red-600 dark:text-red-400" />
              <span dir="ltr" className="font-clock-tabular">
                {Math.round(effectiveQibla.bearingDegrees)}°
              </span>
            </div>
          )}

          <div
            data-testid="qibla-heading-pill"
            className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-bold shadow-sm ${
              isOffTarget && isLive
                ? 'border-red-200 bg-white text-red-700 dark:border-red-800/60 dark:bg-slate-900 dark:text-red-300'
                : 'border-slate-200 bg-white text-[#13293D] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
            }`}
          >
            <Compass
              className={`h-4 w-4 ${
                aligned
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : isLive
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-[#647B8C] dark:text-slate-400'
              }`}
            />
            <span dir="ltr" className="font-clock-tabular">
              {heading !== null ? `${heading}°` : `${Math.round(effectiveQibla.bearingDegrees)}°`}
            </span>
          </div>
        </div>

        {/* Clean Location & Bearing Summary Row */}
        <p className="text-center text-xs text-[#647B8C] dark:text-slate-400">
          {t.qiblaSectionTitle}:{' '}
          <span dir="ltr" className="inline-block font-clock-tabular font-semibold text-[#13293D] dark:text-slate-200">
            {effectiveQibla.bearingDegrees}°
          </span>{' '}
          {t.qiblaFromNorth} · {cardinalText} · {activeLocationName}
        </p>
      </section>
    </div>
  );
}
