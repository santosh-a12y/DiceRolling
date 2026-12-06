import 'react-native-gesture-handler/jestSetup';

jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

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
