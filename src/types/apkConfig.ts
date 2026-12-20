export type AppMode = 'bundled' | 'remote';
export type OrientationMode = 'portrait' | 'landscape' | 'sensor';
export type StatusBarStyle = 'light' | 'dark';

export interface AndroidPermissions {
  internet: boolean;
  camera: boolean;
  location: boolean;
  notifications: boolean;
  storage: boolean;
  audio: boolean;
  vibrate: boolean;
}

export interface ApkConfig {
  appName: string;
  packageId: string;
  versionName: string;
  versionCode: number;
  mode: AppMode;
  websiteUrl: string;
  themeColor: string;
  backgroundColor: string;
  statusBarStyle: StatusBarStyle;
  orientation: OrientationMode;
  fullscreen: boolean;
  allowCleartext: boolean;
  hardwareBackExitConfirm: boolean;
  disableZoom: boolean;
  keepScreenOn: boolean;
  offlineFallbackMessage: string;
  permissions: AndroidPermissions;
}

export interface GeneratedFile {
  path: string;
  label: string;
  language: 'typescript' | 'xml' | 'java' | 'yaml' | 'markdown' | 'json';
  content: string;
  description: string;
}

export const DEFAULT_APK_CONFIG: ApkConfig = {
  appName: 'UnlockA2Z',
  packageId: 'com.unlocka2z.app',
  versionName: '1.0.0',
  versionCode: 1,
  mode: 'remote',
  websiteUrl: 'https://unlocka2z.pages.dev/',
  themeColor: '#059669',
  backgroundColor: '#0F172A',
  statusBarStyle: 'light',
  orientation: 'portrait',
  fullscreen: false,
  allowCleartext: false,
  hardwareBackExitConfirm: true,
  disableZoom: true,
  keepScreenOn: false,
  offlineFallbackMessage: 'ইন্টারনেট সংযোগ পাওয়া যায়নি। দয়া করে সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
  permissions: {
    internet: true,
    camera: false,
    location: false,
    notifications: true,
    storage: false,
    audio: false,
    vibrate: true,
  },
};
