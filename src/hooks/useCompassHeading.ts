import { useCallback, useEffect, useRef, useState } from 'react';
import {
  extractCompassHeading,
  normalizeDegrees,
  quaternionToCompassHeading,
  smoothCompassAngle,
} from '../utils/compassMath';

interface DeviceOrientationEventWithCompass extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationStaticWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface GenericAbsoluteOrientationSensor {
  quaternion?: number[];
  addEventListener: (type: string, listener: (ev?: unknown) => void) => void;
  removeEventListener: (type: string, listener: (ev?: unknown) => void) => void;
  start: () => void;
  stop: () => void;
}

export type CompassUnavailableReason = 'iframe' | 'permission' | 'no_sensor' | null;

export interface CompassState {
  /** Normalized 0..360 heading of the top of the phone (null if sensor not active yet) */
  heading: number | null;
  /** Unwrapped continuous dial rotation (-heading) for glitch-free transform across 0/360 */
  dialRotation: number;
  /** True once valid Earth-referenced orientation readings are arriving */
  isLive: boolean;
  /** True on iOS Safari requiring a user tap to grant Motion & Orientation permission */
  needsPermission: boolean;
  /** True if user denied permission */
  permissionDenied: boolean;
  /** True if no magnetometer readings arrived after waiting */
  sensorUnavailable: boolean;
  /** Specific reason sensors could not provide live heading */
  unavailableReason: CompassUnavailableReason;
  requestCompassPermission: () => Promise<void>;
  retryCompass: () => void;
}

function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
    return window.screen.orientation.angle;
  }
  const legacyOrientation = (window as unknown as { orientation?: number }).orientation;
  return typeof legacyOrientation === 'number' ? legacyOrientation : 0;
}

function hasRequestPermissionAPI(): boolean {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
    return false;
  }
  const ctor = DeviceOrientationEvent as unknown as DeviceOrientationStaticWithPermission;
  return typeof ctor.requestPermission === 'function';
}

function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function useCompassHeading(): CompassState {
  // Only iOS Safari blocks orientation events behind a required user-gesture requestPermission().
  // Android Chrome delivers deviceorientationabsolute immediately on HTTPS without prompting.
  const [needsPermission, setNeedsPermission] = useState<boolean>(
    () => isIOSDevice() && hasRequestPermissionAPI()
  );
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [sensorUnavailable, setSensorUnavailable] = useState(false);
  const [unavailableReason, setUnavailableReason] = useState<CompassUnavailableReason>(null);
  const [continuousHeading, setContinuousHeading] = useState<number | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const continuousRef = useRef<number | null>(null);
  const hasAbsoluteSourceRef = useRef(false);

  const applySample = useCallback((rawHeading: number) => {
    const nextContinuous = smoothCompassAngle(continuousRef.current, rawHeading);
    continuousRef.current = nextContinuous;
    setContinuousHeading(nextContinuous);
    setIsLive(true);
    setNeedsPermission(false);
    setSensorUnavailable(false);
    setUnavailableReason(null);
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === 'undefined') return () => {};

    let absSensor: GenericAbsoluteOrientationSensor | null = null;
    let absSensorReadingHandler: (() => void) | null = null;
    let absSensorErrorHandler: ((ev?: unknown) => void) | null = null;
    let sawPermissionError = false;

    const handleAbsolute = (ev: Event) => {
      const e = ev as DeviceOrientationEventWithCompass;
      const heading = extractCompassHeading({
        alpha: e.alpha,
        absolute: true,
        webkitCompassHeading: e.webkitCompassHeading,
        screenAngle: getScreenOrientationAngle(),
      });
      if (heading !== null) {
        hasAbsoluteSourceRef.current = true;
        applySample(heading);
      }
    };

    const supportsAbsoluteEvent = 'ondeviceorientationabsolute' in window;

    const handleStandard = (ev: DeviceOrientationEvent) => {
      const e = ev as DeviceOrientationEventWithCompass;
      const isWebkit = typeof e.webkitCompassHeading === 'number';
      // Prefer deviceorientationabsolute on Android so relative gyro never overwrites true North
      if (hasAbsoluteSourceRef.current && !isWebkit) {
        return;
      }
      // On legacy WebViews without deviceorientationabsolute, allow undefined absolute if non-false
      const treatAsAbsolute =
        e.absolute === true || (!supportsAbsoluteEvent && !isIOSDevice() && e.absolute !== false);
      const heading = extractCompassHeading({
        alpha: e.alpha,
        absolute: treatAsAbsolute,
        webkitCompassHeading: e.webkitCompassHeading,
        screenAngle: getScreenOrientationAngle(),
      });
      if (heading !== null) {
        if (isWebkit || e.absolute) {
          hasAbsoluteSourceRef.current = true;
        }
        applySample(heading);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleAbsolute);
    window.addEventListener('deviceorientation', handleStandard);

    // Also start W3C AbsoluteOrientationSensor immediately on supported Android Chrome browsers
    // in case deviceorientationabsolute is throttled or absent on specific hardware.
    const SensorCtor = (
      window as unknown as {
        AbsoluteOrientationSensor?: new (opts?: {
          frequency?: number;
          referenceFrame?: string;
        }) => GenericAbsoluteOrientationSensor;
      }
    ).AbsoluteOrientationSensor;

    if (SensorCtor) {
      const tryStartSensor = (withScreenFrame: boolean) => {
        try {
          const sensor = withScreenFrame
            ? new SensorCtor({ frequency: 30, referenceFrame: 'screen' })
            : new SensorCtor({ frequency: 30 });
          const onReading = () => {
            if (!sensor.quaternion || sensor.quaternion.length < 4) return;
            const heading = quaternionToCompassHeading(
              [
                sensor.quaternion[0],
                sensor.quaternion[1],
                sensor.quaternion[2],
                sensor.quaternion[3],
              ],
              getScreenOrientationAngle()
            );
            if (heading !== null) {
              hasAbsoluteSourceRef.current = true;
              applySample(heading);
            }
          };
          const onError = (ev?: unknown) => {
            const errName = (ev as { error?: { name?: string } })?.error?.name;
            if (errName === 'NotAllowedError' || errName === 'SecurityError') {
              sawPermissionError = true;
            }
          };
          absSensor = sensor;
          absSensorReadingHandler = onReading;
          absSensorErrorHandler = onError;
          sensor.addEventListener('reading', onReading);
          sensor.addEventListener('error', onError);
          sensor.start();
          return true;
        } catch {
          return false;
        }
      };

      if (!tryStartSensor(true)) {
        tryStartSensor(false);
      }
    }

    const unavailableTimer = window.setTimeout(() => {
      if (continuousRef.current === null) {
        setSensorUnavailable(true);
        if (isEmbeddedIframe()) {
          setUnavailableReason('iframe');
        } else if (sawPermissionError) {
          setUnavailableReason('permission');
        } else {
          setUnavailableReason('no_sensor');
        }
      }
    }, 2000);

    return () => {
      window.clearTimeout(unavailableTimer);
      window.removeEventListener('deviceorientationabsolute', handleAbsolute);
      window.removeEventListener('deviceorientation', handleStandard);
      if (absSensor) {
        try {
          if (absSensorReadingHandler) {
            absSensor.removeEventListener('reading', absSensorReadingHandler);
          }
          if (absSensorErrorHandler) {
            absSensor.removeEventListener('error', absSensorErrorHandler);
          }
          absSensor.stop();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [applySample]);

  useEffect(() => {
    if (needsPermission || permissionDenied) return;
    return startListening();
  }, [needsPermission, permissionDenied, retryToken, startListening]);

  const requestCompassPermission = useCallback(async () => {
    if (!hasRequestPermissionAPI()) {
      setNeedsPermission(false);
      return;
    }
    try {
      const ctor = DeviceOrientationEvent as unknown as DeviceOrientationStaticWithPermission;
      const result = await ctor.requestPermission!();
      if (result === 'granted') {
        setNeedsPermission(false);
        setPermissionDenied(false);
      } else {
        setPermissionDenied(true);
        setUnavailableReason('permission');
        setNeedsPermission(false);
      }
    } catch {
      setPermissionDenied(true);
      setUnavailableReason('permission');
      setNeedsPermission(false);
    }
  }, []);

  const retryCompass = useCallback(() => {
    setSensorUnavailable(false);
    setUnavailableReason(null);
    if (hasRequestPermissionAPI() && isIOSDevice()) {
      void requestCompassPermission();
    } else {
      setRetryToken((n) => n + 1);
    }
  }, [requestCompassPermission]);

  const normalizedHeading =
    continuousHeading !== null ? Math.round(normalizeDegrees(continuousHeading)) % 360 : null;
  const dialRotation = continuousHeading !== null ? -continuousHeading : 0;

  return {
    heading: normalizedHeading,
    dialRotation,
    isLive,
    needsPermission,
    permissionDenied,
    sensorUnavailable,
    unavailableReason,
    requestCompassPermission,
    retryCompass,
  };
}
