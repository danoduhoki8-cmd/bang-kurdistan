import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.resolve(
  process.cwd(),
  'android/app/src/main/AndroidManifest.xml'
);

if (!fs.existsSync(manifestPath)) {
  console.error(`AndroidManifest.xml not found at ${manifestPath}`);
  process.exit(1);
}

const REQUIRED_PERMISSIONS = [
  'android.permission.INTERNET',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.USE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.WAKE_LOCK',
  'android.permission.VIBRATE',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION',
];

let xml = fs.readFileSync(manifestPath, 'utf8');
const linesToAdd = REQUIRED_PERMISSIONS.filter((perm) => !xml.includes(`"${perm}"`)).map(
  (perm) => `    <uses-permission android:name="${perm}" />`
);

if (linesToAdd.length > 0) {
  xml = xml.replace(
    /<manifest[^>]*>/,
    (match) => `${match}\n${linesToAdd.join('\n')}`
  );
  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log(`Added ${linesToAdd.length} Android permissions to AndroidManifest.xml`);
} else {
  console.log('All required Android permissions already present.');
}
