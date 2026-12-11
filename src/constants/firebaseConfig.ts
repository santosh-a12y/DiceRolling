export const CURRENT_APP_VERSION = '0.0.1';

export const REMOTE_CONFIG_KEYS = {
  android: {
    enabled: 'android_update_enabled',
    latestVersion: 'android_latest_version',
    minVersion: 'android_min_version',
    forceUpdate: 'android_force_update',
    title: 'android_update_title',
    message: 'android_update_message',
    storeUrl: 'android_store_url',
  },
  ios: {
    enabled: 'ios_update_enabled',
    latestVersion: 'ios_latest_version',
    minVersion: 'ios_min_version',
    forceUpdate: 'ios_force_update',
    title: 'ios_update_title',
    message: 'ios_update_message',
    storeUrl: 'ios_store_url',
  },
} as const;

export const REMOTE_CONFIG_DEFAULTS: Record<string, string | number | boolean> =
  {
    // Android update parameters
    [REMOTE_CONFIG_KEYS.android.enabled]: false,
    [REMOTE_CONFIG_KEYS.android.latestVersion]: CURRENT_APP_VERSION,
    [REMOTE_CONFIG_KEYS.android.minVersion]: CURRENT_APP_VERSION,
    [REMOTE_CONFIG_KEYS.android.forceUpdate]: false,
    [REMOTE_CONFIG_KEYS.android.title]: 'Update Available',
    [REMOTE_CONFIG_KEYS.android.message]:
      'A new version of DiceX is available on Google Play with improvements and fixes.',
    [REMOTE_CONFIG_KEYS.android.storeUrl]:
      'https://play.google.com/store/apps/details?id=com.dicex.app',

    // iOS update parameters
    [REMOTE_CONFIG_KEYS.ios.enabled]: false,
    [REMOTE_CONFIG_KEYS.ios.latestVersion]: CURRENT_APP_VERSION,
    [REMOTE_CONFIG_KEYS.ios.minVersion]: CURRENT_APP_VERSION,
    [REMOTE_CONFIG_KEYS.ios.forceUpdate]: false,
    [REMOTE_CONFIG_KEYS.ios.title]: 'Update Available',
    [REMOTE_CONFIG_KEYS.ios.message]:
      'A new version of DiceX is available on the App Store with improvements and fixes.',
    [REMOTE_CONFIG_KEYS.ios.storeUrl]: 'https://apps.apple.com/app/dicex',
  };

export const ANALYTICS_STORAGE_KEYS = {
  userId: '@dicex/analytics_user_id',
  lastDailyOpenDate: '@dicex/last_daily_open_date',
  activeDaysCount: '@dicex/active_days_count',
} as const;
