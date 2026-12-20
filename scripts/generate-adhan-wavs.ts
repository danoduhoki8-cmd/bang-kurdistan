import fs from 'node:fs';
import path from 'node:path';
import { ADHAN_TONES } from '../src/utils/adhanAudio';
import { synthesizeToneToWav } from '../src/utils/adhanWavSynth';

const targetDir = process.argv[2]
  ? path.resolve(process.cwd(), process.argv[2])
  : path.resolve(process.cwd(), 'android/app/src/main/res/raw');

fs.mkdirSync(targetDir, { recursive: true });

for (const tone of ADHAN_TONES) {
  const wavBytes = synthesizeToneToWav(tone);
  const outPath = path.join(targetDir, `${tone.id}.wav`);
  fs.writeFileSync(outPath, wavBytes);
  console.log(`Generated ${outPath} (${wavBytes.byteLength} bytes)`);
}
