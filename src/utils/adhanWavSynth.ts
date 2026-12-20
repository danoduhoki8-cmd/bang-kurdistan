import type { AdhanToneSpec } from './adhanAudio';

const DEFAULT_SAMPLE_RATE = 22050;

/**
 * Synthesizes a calm Adhan tone spec into a mono 16-bit PCM WAV byte buffer.
 * Works identically in Node.js (for bundling Android res/raw/*.wav assets).
 */
export function synthesizeToneToWav(
  spec: AdhanToneSpec,
  sampleRate: number = DEFAULT_SAMPLE_RATE
): Uint8Array {
  const durationSec = Math.max(1, spec.durationMs / 1000);
  const numSamples = Math.ceil(durationSec * sampleRate);
  const samples = new Float32Array(numSamples);

  // Boost native notification volume slightly relative to gentle web preview while staying warm and unclipped
  const gainScale = Math.min(0.85, spec.masterVolume * 3.8);

  for (const note of spec.notes) {
    const startIdx = Math.max(0, Math.floor(note.start * sampleRate));
    const totalLen = Math.max(1, Math.floor(note.dur * sampleRate));
    const endIdx = Math.min(numSamples, startIdx + totalLen);
    const attackSec = Math.min(spec.attackSec, note.dur * 0.4);
    const peak = note.gain ?? 0.9;

    const twoPiF = 2 * Math.PI * note.freq;
    const twoPiH = 2 * Math.PI * note.freq * spec.harmonicRatio;

    for (let i = startIdx; i < endIdx; i += 1) {
      const localSec = (i - startIdx) / sampleRate;
      let env: number;
      if (localSec < attackSec) {
        env = attackSec > 0 ? localSec / attackSec : 1;
      } else {
        const releaseDur = Math.max(0.01, note.dur - attackSec);
        const progress = Math.min(1, (localSec - attackSec) / releaseDur);
        env = Math.pow(0.001, progress);
      }

      const fundamental = Math.sin(twoPiF * localSec);
      const overtone = Math.sin(twoPiH * localSec) * spec.harmonicLevel;
      samples[i] += (fundamental + overtone) * env * peak * gainScale;
    }
  }

  // Gentle 1-pole low-pass filter for warm bell/maqam tone
  const rc = 1 / (2 * Math.PI * 1900);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  let prev = 0;
  for (let i = 0; i < numSamples; i += 1) {
    prev += alpha * (samples[i] - prev);
    samples[i] = prev;
  }

  // Encode RIFF/WAVE PCM 16-bit mono
  const dataByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const pcm = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
    view.setInt16(offset, pcm, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}
