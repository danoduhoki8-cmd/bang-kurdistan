import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'krd.kurdistan.bang',
  appName: 'دەمێن بانگی ل کوردستانێ',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_launcher_foreground',
      iconColor: '#0F766E',
      sound: 'hijaz_serenity.wav',
    },
  },
};

export default config;
