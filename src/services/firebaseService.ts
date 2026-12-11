import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps } from '@react-native-firebase/app';
import {
  getAnalytics,
  logAppOpen,
  logEvent,
  setAnalyticsCollectionEnabled,
  setUserId as setAnalyticsUserId,
  setUserProperties,
} from '@react-native-firebase/analytics';
import {
  crash,
  getCrashlytics,
  log as crashlyticsLog,
  recordError,
  setAttribute,
  setCrashlyticsCollectionEnabled,
  setUserId as setCrashlyticsUserId,
} from '@react-native-firebase/crashlytics';
import {
  fetchAndActivate,
  getBoolean,
  getRemoteConfig,
  getString,
} from '@react-native-firebase/remote-config';
import { NativeModules, Platform } from 'react-native';
import {
  ANALYTICS_STORAGE_KEYS,
  CURRENT_APP_VERSION,
  REMOTE_CONFIG_DEFAULTS,
  REMOTE_CONFIG_KEYS,
} from '../constants/firebaseConfig';

declare const ErrorUtils:
  | {
      getGlobalHandler?: () =>
        | ((error: Error, isFatal?: boolean) => void)
        | undefined;
      setGlobalHandler?: (
        handler: (error: Error, isFatal?: boolean) => void,
      ) => void;
    }
  | undefined;

export interface AppUpdateInfo {
  platform: 'android' | 'ios';
  title: string;
  message: string;
  storeUrl: string;
  latestVersion: string;
  minVersion: string;
  currentVersion: string;
  forceUpdate: boolean;
}

export interface PlatformRemoteUpdateFields {
  enabled: boolean;
  latestVersion: string;
  minVersion: string;
  forceUpdate: boolean;
  title: string;
  message: string;
  storeUrl: string;
}

let globalErrorHandlerInstalled = false;
let cachedAppVersion: string | null = null;

export async function getAppVersion(): Promise<string> {
  if (cachedAppVersion) {
    return cachedAppVersion;
  }
  try {
    const nativeVersion = await NativeModules.DiceFeedbackModule?.getAppVersion?.();
    if (typeof nativeVersion === 'string' && nativeVersion.trim().length > 0) {
      cachedAppVersion = nativeVersion.trim();
      return cachedAppVersion;
    }
  } catch {
    // Fallback to constant version
  }
  cachedAppVersion = CURRENT_APP_VERSION;
  return cachedAppVersion;
}

export function isFirebaseReady(): boolean {
  try {
    return getApps().length > 0;
  } catch {
    return false;
  }
}

/**
 * Compares dotted version strings (e.g., "1.0" vs "1.1.0").
 * Returns -1 if current < target, 0 if equal, 1 if current > target.
 */
export function compareVersions(current: string, target: string): number {
  const parse = (v: string) =>
    v
      .trim()
      .replace(/^v/i, '')
      .split('.')
      .map(part => {
        const match = part.match(/^\d+/);
        return match ? parseInt(match[0], 10) : 0;
      });

  const a = parse(current);
  const b = parse(target);
  const len = Math.max(a.length, b.length);

  for (let i = 0; i < len; i += 1) {
    const left = a[i] ?? 0;
    const right = b[i] ?? 0;
    if (left < right) {
      return -1;
    }
    if (left > right) {
      return 1;
    }
  }
  return 0;
}

export function evaluateAppUpdate(
  fields: PlatformRemoteUpdateFields,
  platform: 'android' | 'ios',
  currentVersion = CURRENT_APP_VERSION,
): AppUpdateInfo | null {
  if (!fields.enabled) {
    return null;
  }

  const isBelowMin = compareVersions(currentVersion, fields.minVersion) < 0;
  const isBelowLatest =
    compareVersions(currentVersion, fields.latestVersion) < 0;

  if (!isBelowMin && !isBelowLatest) {
    return null;
  }

  return {
    platform,
    title: fields.title || 'Update Available',
    message:
      fields.message ||
      'A new version of DiceX is available. Update now for the latest improvements.',
    storeUrl: fields.storeUrl,
    latestVersion: fields.latestVersion,
    minVersion: fields.minVersion,
    currentVersion,
    forceUpdate: fields.forceUpdate || isBelowMin,
  };
}

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getOrCreateAnalyticsUserId(): Promise<string> {
  try {
    const existing = await AsyncStorage.getItem(ANALYTICS_STORAGE_KEYS.userId);
    if (existing) {
      return existing;
    }
    const generated = `dicex_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    await AsyncStorage.setItem(ANALYTICS_STORAGE_KEYS.userId, generated);
    return generated;
  } catch {
    return `dicex_${Date.now().toString(36)}`;
  }
}

function installGlobalCrashlyticsErrorHandler(): void {
  if (globalErrorHandlerInstalled || typeof ErrorUtils === 'undefined') {
    return;
  }
  globalErrorHandlerInstalled = true;

  const defaultHandler = ErrorUtils.getGlobalHandler?.();
  ErrorUtils.setGlobalHandler?.((error: Error, isFatal?: boolean) => {
    if (isFirebaseReady()) {
      try {
        const crashlytics = getCrashlytics();
        crashlyticsLog(
          crashlytics,
          `Global JS error (fatal=${String(Boolean(isFatal))})`,
        );
        recordError(crashlytics, error);
      } catch {
        // Ignore reporting errors inside fatal handler
      }
    }
    defaultHandler?.(error, isFatal);
  });
}

export function recordAppError(error: Error, context?: string): void {
  if (!isFirebaseReady()) {
    return;
  }
  try {
    const crashlytics = getCrashlytics();
    if (context) {
      crashlyticsLog(crashlytics, context);
    }
    recordError(crashlytics, error);
  } catch {
    // No-op when native Firebase isn't configured yet
  }
}

export function logCrashBreadcrumb(message: string): void {
  if (!isFirebaseReady()) {
    return;
  }
  try {
    crashlyticsLog(getCrashlytics(), message);
  } catch {
    // No-op
  }
}

export function triggerTestCrash(): void {
  if (!isFirebaseReady()) {
    return;
  }
  const crashlytics = getCrashlytics();
  crashlyticsLog(crashlytics, 'Manual Crashlytics test crash triggered');
  crash(crashlytics);
}

export async function initializeFirebaseServices(): Promise<void> {
  installGlobalCrashlyticsErrorHandler();

  const [userId, appVersion] = await Promise.all([
    getOrCreateAnalyticsUserId(),
    getAppVersion(),
  ]);
  if (!isFirebaseReady()) {
    return;
  }

  try {
    const crashlytics = getCrashlytics();
    await setCrashlyticsCollectionEnabled(crashlytics, true);
    await setCrashlyticsUserId(crashlytics, userId);
    await setAttribute(crashlytics, 'platform', Platform.OS);
    await setAttribute(crashlytics, 'app_version', appVersion);
  } catch {
    // Safe fallback if Crashlytics native module isn't ready
  }

  try {
    const analytics = getAnalytics();
    await setAnalyticsCollectionEnabled(analytics, true);
    await setAnalyticsUserId(analytics, userId);
    await setUserProperties(analytics, {
      platform: Platform.OS,
      app_version: appVersion,
    });
  } catch {
    // Safe fallback if Analytics native module isn't ready
  }
}

export async function trackDailyAppOpen(): Promise<{
  isNewDay: boolean;
  date: string;
  activeDays: number;
}> {
  const today = getLocalDateString();
  const appVersion = await getAppVersion();
  let activeDays = 1;
  let isNewDay = false;

  try {
    const [lastDate, rawCount] = await Promise.all([
      AsyncStorage.getItem(ANALYTICS_STORAGE_KEYS.lastDailyOpenDate),
      AsyncStorage.getItem(ANALYTICS_STORAGE_KEYS.activeDaysCount),
    ]);
    const prevCount = rawCount ? parseInt(rawCount, 10) || 0 : 0;

    if (lastDate !== today) {
      isNewDay = true;
      activeDays = prevCount + 1;
      await Promise.all([
        AsyncStorage.setItem(ANALYTICS_STORAGE_KEYS.lastDailyOpenDate, today),
        AsyncStorage.setItem(
          ANALYTICS_STORAGE_KEYS.activeDaysCount,
          String(activeDays),
        ),
      ]);
    } else {
      activeDays = Math.max(1, prevCount);
    }
  } catch {
    // Ignore storage failures
  }

  if (isFirebaseReady()) {
    try {
      const analytics = getAnalytics();
      await logAppOpen(analytics);
      if (isNewDay) {
        await setUserProperties(analytics, {
          active_days: String(activeDays),
          last_active_date: today,
        });
        logEvent(analytics, 'daily_app_open', {
          date: today,
          active_days: activeDays,
          platform: Platform.OS,
          app_version: appVersion,
        });
      }
    } catch {
      // Safe fallback if Analytics isn't configured yet
    }
  }

  return { isNewDay, date: today, activeDays };
}

export function trackAnalyticsEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (!isFirebaseReady()) {
    return;
  }
  try {
    logEvent(getAnalytics(), name, params);
  } catch {
    // Safe fallback
  }
}

export async function checkForAppUpdate(): Promise<AppUpdateInfo | null> {
  if (!isFirebaseReady()) {
    return null;
  }

  const platform: 'android' | 'ios' =
    Platform.OS === 'ios' ? 'ios' : 'android';
  const keys =
    platform === 'ios' ? REMOTE_CONFIG_KEYS.ios : REMOTE_CONFIG_KEYS.android;

  try {
    const [appVersion, remoteConfig] = await Promise.all([
      getAppVersion(),
      Promise.resolve(getRemoteConfig()),
    ]);
    remoteConfig.defaultConfig = REMOTE_CONFIG_DEFAULTS;
    remoteConfig.settings = {
      minimumFetchIntervalMillis: __DEV__ ? 0 : 3600 * 1000,
      fetchTimeoutMillis: 10000,
    };

    await fetchAndActivate(remoteConfig);

    return evaluateAppUpdate(
      {
        enabled: getBoolean(remoteConfig, keys.enabled),
        latestVersion: getString(remoteConfig, keys.latestVersion),
        minVersion: getString(remoteConfig, keys.minVersion),
        forceUpdate: getBoolean(remoteConfig, keys.forceUpdate),
        title: getString(remoteConfig, keys.title),
        message: getString(remoteConfig, keys.message),
        storeUrl: getString(remoteConfig, keys.storeUrl),
      },
      platform,
      appVersion,
    );
  } catch (error) {
    if (error instanceof Error) {
      recordAppError(error, 'checkForAppUpdate');
    }
    return null;
  }
}
