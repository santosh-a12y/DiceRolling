/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ONBOARDING_STORAGE_KEY } from './src/constants/diceConfig';
import { DiceRollerScreen } from './src/screens/DiceRollerScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';

function App() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<
    boolean | null
  >(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(ONBOARDING_STORAGE_KEY)
      .then(value => {
        if (mounted) {
          setHasCompletedOnboarding(value === 'true');
        }
      })
      .catch(() => {
        if (mounted) {
          setHasCompletedOnboarding(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleOnboardingComplete = useCallback(() => {
    setHasCompletedOnboarding(true);
    AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true').catch(() => {
      // Ignore persistence write failures
    });
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        {hasCompletedOnboarding === null ? (
          <View style={styles.bootContainer} />
        ) : hasCompletedOnboarding ? (
          <DiceRollerScreen />
        ) : (
          <OnboardingScreen onComplete={handleOnboardingComplete} />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bootContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
});

export default App;
