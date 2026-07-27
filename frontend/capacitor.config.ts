import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gyrowall.app',
  appName: 'GyroWall 3D',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
