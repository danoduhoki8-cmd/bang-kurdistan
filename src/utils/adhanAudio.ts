export type AdhanToneId =
  | 'hijaz_serenity'
  | 'kurd_dawn'
  | 'madinah_peace'
  | 'saba_whisper'
  | 'bayati_breeze'
  | 'nahawand_night'
  | 'tasbih_chime'
  | 'fajr_dew';

export const DEFAULT_ADHAN_TONE_ID: AdhanToneId = 'hijaz_serenity';

interface NoteStep {
  freq: number;
  start: number;
  dur: number;
  gain?: number;
}

export interface AdhanToneSpec {
  id: AdhanToneId;
  durationMs: number;
  masterVolume: number;
  waveform: OscillatorType;
  harmonicRatio: number;
  harmonicLevel: number;
  attackSec: number;
  notes: NoteStep[];
}

export const ADHAN_TONES: AdhanToneSpec[] = [
  {
    id: 'hijaz_serenity',
    durationMs: 5200,
    masterVolume: 0.15,
    waveform: 'sine',
    harmonicRatio: 2,
    harmonicLevel: 0.1,
    attackSec: 0.1,
    // Gentle Hijaz maqam cadence
    notes: [
      { freq: 293.66, start: 0.0, dur: 0.75 },
      { freq: 311.13, start: 0.6, dur: 0.65 },
      { freq: 369.99, start: 1.15, dur: 0.8 },
      { freq: 392.0, start: 1.8, dur: 1.0 },
      { freq: 440.0, start: 2.6, dur: 0.9 },
      { freq: 369.99, start: 3.3, dur: 0.75 },
      { freq: 293.66, start: 3.9, dur: 1.25 },
    ],
  },
  {
    id: 'kurd_dawn',
    durationMs: 5400,
    masterVolume: 0.14,
    waveform: 'sine',
    harmonicRatio: 1.5,
    harmonicLevel: 0.08,
    attackSec: 0.14,
    // Soft Kurdistan morning Kurd maqam
    notes: [
      { freq: 293.66, start: 0.0, dur: 0.8 },
      { freq: 311.13, start: 0.65, dur: 0.7 },
      { freq: 349.23, start: 1.25, dur: 0.8 },
      { freq: 392.0, start: 1.9, dur: 0.95 },
      { freq: 440.0, start: 2.65, dur: 0.9 },
      { freq: 392.0, start: 3.4, dur: 0.75 },
      { freq: 349.23, start: 3.95, dur: 0.65 },
      { freq: 293.66, start: 4.4, dur: 1.0 },
    ],
  },
  {
    id: 'madinah_peace',
    durationMs: 5000,
    masterVolume: 0.14,
    waveform: 'sine',
    harmonicRatio: 2,
    harmonicLevel: 0.07,
    attackSec: 0.16,
    // Calm floating Rast intervals
    notes: [
      { freq: 261.63, start: 0.0, dur: 1.0 },
      { freq: 293.66, start: 0.75, dur: 0.9 },
      { freq: 329.63, start: 1.5, dur: 0.9 },
      { freq: 392.0, start: 2.2, dur: 1.2 },
      { freq: 523.25, start: 3.1, dur: 1.0 },
      { freq: 392.0, start: 3.85, dur: 1.15 },
    ],
  },
  {
    id: 'saba_whisper',
    durationMs: 5300,
    masterVolume: 0.13,
    waveform: 'sine',
    harmonicRatio: 2,
    harmonicLevel: 0.05,
    attackSec: 0.18,
    // Tender, contemplative Saba spiritual phrase
    notes: [
      { freq: 293.66, start: 0.0, dur: 0.9 },
      { freq: 311.13, start: 0.75, dur: 0.8 },
      { freq: 349.23, start: 1.4, dur: 0.9 },
      { freq: 369.99, start: 2.1, dur: 1.1 },
      { freq: 349.23, start: 2.95, dur: 0.85 },
      { freq: 311.13, start: 3.6, dur: 0.8 },
      { freq: 293.66, start: 4.2, dur: 1.1 },
    ],
  },
  {
    id: 'bayati_breeze',
    durationMs: 5100,
    masterVolume: 0.14,
    waveform: 'sine',
    harmonicRatio: 2,
    harmonicLevel: 0.09,
    attackSec: 0.12,
    // Gentle Bayati maqam phrase (with ~3/4 tone second degree)
    notes: [
      { freq: 293.66, start: 0.0, dur: 0.75 },
      { freq: 320.2, start: 0.65, dur: 0.7 },
      { freq: 349.23, start: 1.25, dur: 0.8 },
      { freq: 392.0, start: 1.9, dur: 1.0 },
      { freq: 349.23, start: 2.75, dur: 0.75 },
      { freq: 320.2, start: 3.35, dur: 0.7 },
      { freq: 293.66, start: 3.9, dur: 1.2 },
    ],
  },
  {
    id: 'nahawand_night',
    durationMs: 5200,
    masterVolume: 0.13,
    waveform: 'sine',
    harmonicRatio: 2,
    harmonicLevel: 0.06,
    attackSec: 0.15,
    // Peaceful evening Nahawand reflection
    notes: [
      { freq: 261.63, start: 0.0, dur: 0.85 },
      { freq: 293.66, start: 0.7, dur: 0.75 },
      { freq: 311.13, start: 1.35, dur: 0.85 },
      { freq: 392.0, start: 2.05, dur: 1.0 },
      { freq: 415.3, start: 2.85, dur: 0.8 },
      { freq: 392.0, start: 3.45, dur: 0.8 },
      { freq: 261.63, start: 4.05, dur: 1.15 },
    ],
  },
  {
    id: 'tasbih_chime',
    durationMs: 4200,
    masterVolume: 0.13,
    waveform: 'sine',
    harmonicRatio: 3,
    harmonicLevel: 0.04,
    attackSec: 0.06,
    // Minimal 4-note crystal prayer reminder
    notes: [
      { freq: 349.23, start: 0.0, dur: 1.1 },
      { freq: 440.0, start: 0.7, dur: 1.1 },
      { freq: 523.25, start: 1.4, dur: 1.2 },
      { freq: 698.46, start: 2.2, dur: 1.8, gain: 0.65 },
    ],
  },
  {
    id: 'fajr_dew',
    durationMs: 4800,
    masterVolume: 0.12,
    waveform: 'sine',
    harmonicRatio: 2,
    harmonicLevel: 0.05,
    attackSec: 0.22,
    // Ultra-gentle gradual awakening tone for Fajr
    notes: [
      { freq: 392.0, start: 0.0, dur: 1.1, gain: 0.65 },
      { freq: 466.16, start: 0.85, dur: 1.0, gain: 0.8 },
      { freq: 523.25, start: 1.65, dur: 1.1, gain: 0.9 },
      { freq: 587.33, start: 2.5, dur: 1.1, gain: 0.85 },
      { freq: 392.0, start: 3.4, dur: 1.4, gain: 0.7 },
    ],
  },
];

export function isValidAdhanToneId(value: unknown): value is AdhanToneId {
  return (
    typeof value === 'string' &&
    ADHAN_TONES.some((tone) => tone.id === value)
  );
}

let activeAudioCtx: AudioContext | null = null;
let stopTimer: number | null = null;

export function stopAdhanChime(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  if (activeAudioCtx) {
    try {
      activeAudioCtx.close();
    } catch {
      // Ignore close errors
    }
    activeAudioCtx = null;
  }
}

export function playAdhanChime(
  toneId: AdhanToneId = DEFAULT_ADHAN_TONE_ID,
  onEnded?: () => void
): boolean {
  if (typeof window === 'undefined') return false;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return false;

  stopAdhanChime();

  const spec =
    ADHAN_TONES.find((item) => item.id === toneId) ?? ADHAN_TONES[0];

  try {
    const ctx = new AudioCtx();
    activeAudioCtx = ctx;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(spec.masterVolume, now);

    // Gentle low-pass filter keeps all chimes warm, soothing, and free of harsh highs
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1900, now);
    masterGain.connect(lowpass);
    lowpass.connect(ctx.destination);

    for (const note of spec.notes) {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = spec.waveform;
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(note.freq * spec.harmonicRatio, now + note.start);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(spec.harmonicLevel, now + note.start);

      const peak = note.gain ?? 0.9;
      const attackEnd = now + note.start + Math.min(spec.attackSec, note.dur * 0.4);
      env.gain.setValueAtTime(0.001, now + note.start);
      env.gain.exponentialRampToValueAtTime(peak, attackEnd);
      env.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);

      osc.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(masterGain);

      osc.start(now + note.start);
      overtone.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.05);
      overtone.stop(now + note.start + note.dur + 0.05);
    }

    stopTimer = window.setTimeout(() => {
      stopAdhanChime();
      onEnded?.();
    }, spec.durationMs);

    return true;
  } catch {
    return false;
  }
}
