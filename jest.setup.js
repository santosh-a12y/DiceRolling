import 'react-native-gesture-handler/jestSetup';

jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@react-native-firebase/app', () => ({
  getApps: jest.fn(() => []),
}));

jest.mock('@react-native-firebase/crashlytics', () => ({
  getCrashlytics: jest.fn(() => ({})),
  crash: jest.fn(),
  log: jest.fn(),
  recordError: jest.fn(),
  setAttribute: jest.fn(() => Promise.resolve(null)),
  setCrashlyticsCollectionEnabled: jest.fn(() => Promise.resolve(null)),
  setUserId: jest.fn(() => Promise.resolve(null)),
}));

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: jest.fn(() => ({})),
  logAppOpen: jest.fn(() => Promise.resolve()),
  logEvent: jest.fn(() => Promise.resolve()),
  setAnalyticsCollectionEnabled: jest.fn(() => Promise.resolve()),
  setUserId: jest.fn(() => Promise.resolve()),
  setUserProperties: jest.fn(() => Promise.resolve()),
}));

jest.mock('@react-native-firebase/remote-config', () => ({
  getRemoteConfig: jest.fn(() => ({
    defaultConfig: {},
    settings: { minimumFetchIntervalMillis: 0, fetchTimeoutMillis: 10000 },
  })),
  fetchAndActivate: jest.fn(() => Promise.resolve(false)),
  getBoolean: jest.fn(() => false),
  getString: jest.fn(() => ''),
}));

jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn, ...args) => fn(...args),
  scheduleOnUI: (fn, ...args) => fn(...args),
  createSerializable: value => value,
  isSynchronizable: () => false,
  runOnJS: fn => fn,
  runOnUI: fn => fn,
}));

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View, Text, Image, ScrollView } = require('react-native');

  const createAnimatedComponent = Component =>
    React.forwardRef((props, ref) => React.createElement(Component, { ...props, ref }));

  const Animated = {
    View,
    Text,
    Image,
    ScrollView,
    createAnimatedComponent,
  };

  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Easing: {
      bezier: () => t => t,
      linear: t => t,
      ease: t => t,
      in: fn => fn,
      out: fn => fn,
      inOut: fn => fn,
    },
    useSharedValue: initial => ({ value: initial }),
    useDerivedValue: fn => ({ value: fn() }),
    useAnimatedStyle: fn => fn(),
    useAnimatedReaction: () => {},
    withTiming: toValue => toValue,
    withSpring: toValue => toValue,
    withDecay: () => 0,
    cancelAnimation: () => {},
    interpolate: (_value, _input, output) => output[0],
    interpolateColor: (_value, _input, output) => output[0],
  };
});
