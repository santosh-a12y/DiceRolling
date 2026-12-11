import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps } from '@react-native-firebase/app';
import { logAppOpen, logEvent, setUserProperties } from '@react-native-firebase/analytics';
import { crash } from '@react-native-firebase/crashlytics';
import { REMOTE_CONFIG_KEYS } from '../src/constants/firebaseConfig';
import {
  compareVersions,
  evaluateAppUpdate,
  getLocalDateString,
  trackDailyAppOpen,
  triggerTestCrash,
} from '../src/services/firebaseService';

describe('firebaseService', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test('REMOTE_CONFIG_KEYS exposes separate keys for Android and iOS', () => {
    expect(Object.values(REMOTE_CONFIG_KEYS.android).every(k => k.startsWith('android_'))).toBe(true);
    expect(Object.values(REMOTE_CONFIG_KEYS.ios).every(k => k.startsWith('ios_'))).toBe(true);
  });

  test('compareVersions compares dotted version strings properly', () => {
    expect(compareVersions('1.0', '1.0.0')).toBe(0);
    expect(compareVersions('1.0', '1.0.1')).toBe(-1);
    expect(compareVersions('1.2.0', '1.10.0')).toBe(-1);
    expect(compareVersions('2.0', '1.9.9')).toBe(1);
  });

  test('evaluateAppUpdate respects enabled flag, version check, and forceUpdate', () => {
    expect(
      evaluateAppUpdate(
        {
          enabled: false,
          latestVersion: '2.0',
          minVersion: '1.0',
          forceUpdate: false,
          title: 'Update',
          message: 'Please update',
          storeUrl: 'https://example.com',
        },
        'android',
        '1.0',
      ),
    ).toBeNull();

    expect(
      evaluateAppUpdate(
        {
          enabled: true,
          latestVersion: '1.0.0',
          minVersion: '1.0',
          forceUpdate: false,
          title: 'Update',
          message: 'Please update',
          storeUrl: 'https://example.com',
        },
        'ios',
        '1.0',
      ),
    ).toBeNull();

    expect(
      evaluateAppUpdate(
        {
          enabled: true,
          latestVersion: '1.2.0',
          minVersion: '1.1.0',
          forceUpdate: false,
          title: 'New iOS Release',
          message: 'Update now',
          storeUrl: 'https://apps.apple.com/app/dicex',
        },
        'ios',
        '1.0',
      ),
    ).toEqual({
      platform: 'ios',
      title: 'New iOS Release',
      message: 'Update now',
      storeUrl: 'https://apps.apple.com/app/dicex',
      latestVersion: '1.2.0',
      minVersion: '1.1.0',
      currentVersion: '1.0',
      forceUpdate: true,
    });
  });

  test('trackDailyAppOpen logs daily_app_open once per calendar day when Firebase is ready', async () => {
    (getApps as jest.Mock).mockReturnValue([{}]);

    const first = await trackDailyAppOpen();
    expect(first.isNewDay).toBe(true);
    expect(first.date).toBe(getLocalDateString());
    expect(first.activeDays).toBe(1);
    expect(logAppOpen).toHaveBeenCalledTimes(1);
    expect(setUserProperties).toHaveBeenCalledWith(expect.anything(), {
      active_days: '1',
      last_active_date: first.date,
    });
    expect(logEvent).toHaveBeenCalledWith(
      expect.anything(),
      'daily_app_open',
      expect.objectContaining({
        date: first.date,
        active_days: 1,
      }),
    );

    const second = await trackDailyAppOpen();
    expect(second.isNewDay).toBe(false);
    expect(second.activeDays).toBe(1);
    expect(logEvent).toHaveBeenCalledTimes(1);
  });

  test('triggerTestCrash invokes native Crashlytics crash when ready', () => {
    (getApps as jest.Mock).mockReturnValue([]);
    triggerTestCrash();
    expect(crash).not.toHaveBeenCalled();

    (getApps as jest.Mock).mockReturnValue([{}]);
    triggerTestCrash();
    expect(crash).toHaveBeenCalledTimes(1);
  });
});
