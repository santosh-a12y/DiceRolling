module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?@?react-native|@react-native-community|react-native-reanimated|react-native-reanimated-carousel|react-native-gesture-handler|react-native-worklets|react-native-svg|react-native-safe-area-context)/',
  ],
};
