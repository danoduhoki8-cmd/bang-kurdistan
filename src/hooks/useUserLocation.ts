import { useCallback, useEffect, useState } from 'react';

export type LocationStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unavailable';

export interface UserCoordinates {
  latitude: number;
  longitude: number;
}

export interface UserLocationState {
  coords: UserCoordinates | null;
  status: LocationStatus;
  requestLocation: () => void;
}

export function useUserLocation(autoRequest = true): UserLocationState {
  const isSupported =
    typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const [coords, setCoords] = useState<UserCoordinates | null>(null);
  const [status, setStatus] = useState<LocationStatus>(
    isSupported ? (autoRequest ? 'requesting' : 'idle') : 'unavailable'
  );

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatus('unavailable');
      return;
    }

    setStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setStatus('granted');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
        } else {
          setStatus('unavailable');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  useEffect(() => {
    if (!autoRequest) return;
    requestLocation();
  }, [autoRequest, requestLocation]);

  return { coords, status, requestLocation };
}
