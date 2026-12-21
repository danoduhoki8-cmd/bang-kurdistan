export type AdhanToneId = 'azan_main';

export const DEFAULT_ADHAN_TONE_ID: AdhanToneId = 'azan_main';

export interface AdhanToneSpec {
  id: AdhanToneId;
  durationMs: number;
  audioUrl: string;
  soundFile: string;
}

export const ADHAN_TONES: AdhanToneSpec[] = [
  {
    id: 'azan_main',
    durationMs: 4050,
    audioUrl: '/sounds/azan_main.mp3',
    soundFile: 'azan_main.mp3',
  },
];

export function isValidAdhanToneId(value: unknown): value is AdhanToneId {
  return (
    typeof value === 'string' &&
    ADHAN_TONES.some((tone) => tone.id === value)
  );
}

let activeAudio: HTMLAudioElement | null = null;
let stopTimer: number | null = null;

export function stopAdhanChime(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio stop errors
    }
    activeAudio = null;
  }
}

export function playAdhanChime(
  toneId: AdhanToneId = DEFAULT_ADHAN_TONE_ID,
  onEnded?: () => void
): boolean {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return false;
  }

  stopAdhanChime();

  const spec =
    ADHAN_TONES.find((item) => item.id === toneId) ?? ADHAN_TONES[0];

  try {
    const audio = new Audio(spec.audioUrl);
    audio.preload = 'auto';
    activeAudio = audio;

    const finish = () => {
      if (activeAudio === audio) {
        stopAdhanChime();
        onEnded?.();
      }
    };

    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finish();
      });
    }

    stopTimer = window.setTimeout(finish, spec.durationMs + 500);
    return true;
  } catch {
    return false;
  }
}
