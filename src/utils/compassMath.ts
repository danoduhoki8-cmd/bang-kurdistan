export interface OrientationSample {
  alpha: number | null;
  absolute?: boolean;
  webkitCompassHeading?: number;
  screenAngle?: number;
}

export function normalizeDegrees(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

/**
 * Extracts clockwise compass heading (0° = North, 90° = East, 180° = South, 270° = West)
 * from browser DeviceOrientation events across Android Chrome and iOS Safari.
 * Returns null if the event does not provide true Earth-referenced heading.
 */
export function extractCompassHeading(sample: OrientationSample): number | null {
  const screenAngle = typeof sample.screenAngle === 'number' && Number.isFinite(sample.screenAngle)
    ? sample.screenAngle
    : 0;

  // iOS Safari provides clockwise magnetic North directly via webkitCompassHeading
  if (
    typeof sample.webkitCompassHeading === 'number' &&
    Number.isFinite(sample.webkitCompassHeading)
  ) {
    return normalizeDegrees(sample.webkitCompassHeading + screenAngle);
  }

  // Android Chrome & W3C deviceorientationabsolute: alpha is counter-clockwise from North
  if (
    sample.absolute === true &&
    typeof sample.alpha === 'number' &&
    Number.isFinite(sample.alpha)
  ) {
    const clockwiseFromNorth = 360 - sample.alpha;
    return normalizeDegrees(clockwiseFromNorth + screenAngle);
  }

  return null;
}

/**
 * Returns the shortest signed angle in [-180, 180] from the top of the phone (heading)
 * to the Qibla direction.
 * Positive => turn clockwise (right); Negative => turn counter-clockwise (left).
 */
export function relativeQiblaAngle(qiblaBearing: number, heading: number): number {
  const diff = ((qiblaBearing - heading + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

export function isAlignedWithQibla(
  qiblaBearing: number,
  heading: number,
  toleranceDeg = 5
): boolean {
  return Math.abs(relativeQiblaAngle(qiblaBearing, heading)) <= toleranceDeg;
}

/**
 * Unwraps a raw [0, 360) angle relative to a previous continuous angle so
 * crossing 359° -> 1° rotates +2° instead of spinning backwards -358°.
 */
export function unwrapAngle(previousContinuous: number, nextRaw: number): number {
  const prevNormalized = normalizeDegrees(previousContinuous);
  const delta = ((nextRaw - prevNormalized + 540) % 360) - 180;
  return previousContinuous + delta;
}

/**
 * Circular low-pass filter to reduce magnetometer jitter while staying responsive.
 */
export function smoothCompassAngle(
  previousContinuous: number | null,
  nextRaw: number,
  alphaFactor = 0.45
): number {
  if (previousContinuous === null) {
    return nextRaw;
  }
  const targetContinuous = unwrapAngle(previousContinuous, nextRaw);
  const delta = targetContinuous - previousContinuous;
  if (Math.abs(delta) >= 25) {
    return targetContinuous;
  }
  return previousContinuous + delta * alphaFactor;
}

export interface GeoPoint {
  id: string;
  latitude: number;
  longitude: number;
}

/**
 * Finds the nearest Kurdistan city to a GPS coordinate using spherical cosine distance.
 */
export function findNearestKurdistanCity<T extends GeoPoint>(
  latitude: number,
  longitude: number,
  cities: readonly T[]
): T {
  let bestCity = cities[0];
  let bestDistSq = Number.POSITIVE_INFINITY;
  const latRad = (latitude * Math.PI) / 180;
  const cosLat = Math.cos(latRad);

  for (const c of cities) {
    const dLat = c.latitude - latitude;
    const dLng = (c.longitude - longitude) * cosLat;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestCity = c;
    }
  }
  return bestCity;
}

/**
 * Converts a [x, y, z, w] Earth-frame quaternion from AbsoluteOrientationSensor
 * into a clockwise compass heading in [0, 360).
 */
export function quaternionToCompassHeading(
  q: readonly [number, number, number, number],
  screenAngle = 0
): number | null {
  const [x, y, z, w] = q;
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(z) ||
    !Number.isFinite(w)
  ) {
    return null;
  }
  const sinyCosp = 2 * (w * z + x * y);
  const cosyCosp = 1 - 2 * (y * y + z * z);
  const alphaDeg = normalizeDegrees((Math.atan2(sinyCosp, cosyCosp) * 180) / Math.PI);
  return normalizeDegrees(360 - alphaDeg + screenAngle);
}
