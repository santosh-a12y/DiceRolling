/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, type AppStateStatus, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppErrorBoundary } from './src/components/AppErrorBoundary';
import { AppUpdateModal } from './src/components/AppUpdateModal';
import { ONBOARDING_STORAGE_KEY } from './src/constants/diceConfig';
import { DiceRollerScreen } from './src/screens/DiceRollerScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import {
  type AppUpdateInfo,
  checkForAppUpdate,
  initializeFirebaseServices,
  trackAnalyticsEvent,
  trackDailyAppOpen,
} from './src/services/firebaseService';

function App() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<
    boolean | null
  >(null);
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);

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

  useEffect(() => {
    let mounted = true;

    const runStartupChecks = async () => {
      await initializeFirebaseServices();
      await trackDailyAppOpen();
      const info = await checkForAppUpdate();
      if (mounted && info) {
        setUpdateInfo(info);
        trackAnalyticsEvent('app_update_dialog_shown', {
          platform: info.platform,
          latest_version: info.latestVersion,
          force_update: info.forceUpdate,
        });
      }
    };

    void runStartupChecks();

    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          void trackDailyAppOpen();
          void checkForAppUpdate().then(info => {
            if (mounted && info) {
              setUpdateInfo(info);
            }
          });
        }
      },
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const handleOnboardingComplete = useCallback(() => {
    setHasCompletedOnboarding(true);
    trackAnalyticsEvent('onboarding_completed');
    AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true').catch(() => {
      // Ignore persistence write failures
    });
  }, []);

  return (
    <AppErrorBoundary>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          {hasCompletedOnboarding === null ? (
            <View style={styles.bootContainer} />
          ) : hasCompletedOnboarding ? (
            <DiceRollerScreen />
          ) : (
            <OnboardingScreen onComplete={handleOnboardingComplete} />
          )}
          <AppUpdateModal
            updateInfo={updateInfo}
            onDismiss={() => setUpdateInfo(null)}
          />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </AppErrorBoundary>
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
