import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sakusync.app',
  appName: 'SakuSync',
  webDir: 'dist',
  android: {
    backgroundColor: '#020205',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
