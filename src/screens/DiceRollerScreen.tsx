import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type LayoutChangeEvent,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomDiceValuesModal } from '../components/Dice/CustomDiceValuesModal';
import { DiceBottomControls } from '../components/Dice/DiceBottomControls';
import { DiceGrid } from '../components/Dice/DiceGrid';
import { DiceSettingsModal } from '../components/Dice/DiceSettingsModal';
import {
  DEFAULT_CUSTOM_VALUES,
  getAllowedValuesForPreset,
} from '../constants/diceConfig';
import { useDiceRoll } from '../hooks/useDiceRoll';
import { useShakeDetection } from '../hooks/useShakeDetection';
import {
  logCrashBreadcrumb,
  trackAnalyticsEvent,
} from '../services/firebaseService';
import type {
  DiceDisplayMode,
  DiceGridMode,
  DiceRollAnimationMode,
  DiceValuePreset,
} from '../types/dice';
import { getMultiPanelGridShape } from '../utils/diceUtils';

const GRID_MODE_STORAGE_KEY = '@dicex/dice_grid_mode';
const DISPLAY_MODE_STORAGE_KEY = '@dicex/dice_display_mode';
const ANIMATION_MODE_STORAGE_KEY = '@dicex/dice_animation_mode';
const SHAKE_TO_ROLL_STORAGE_KEY = '@dicex/dice_shake_to_roll';
const ALLOW_LOCK_STORAGE_KEY = '@dicex/dice_allow_lock';
const VALUE_PRESET_STORAGE_KEY = '@dicex/dice_value_preset';
const CUSTOM_VALUES_STORAGE_KEY = '@dicex/dice_custom_values';
// Reserve space only for the 4 bottom buttons; Total/Reset pills float over the dice area
const BUTTONS_RESERVED_HEIGHT = 90;

const VALID_PRESETS: DiceValuePreset[] = [
  '1-4',
  '1-6',
  '1-8',
  '1-10',
  '1-12',
  '1-20',
  '1-100',
  'custom',
];

export function DiceRollerScreen() {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [layoutSize, setLayoutSize] = useState({
    width: window.width,
    height: window.height,
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [shakeToRoll, setShakeToRoll] = useState(true);
  const [allowLock, setAllowLock] = useState(false);
  const [gridMode, setGridMode] = useState<DiceGridMode>('auto');
  const [displayMode, setDisplayMode] = useState<DiceDisplayMode>('dots');
  const [animationMode, setAnimationMode] =
    useState<DiceRollAnimationMode>('full');
  const [valuePreset, setValuePreset] = useState<DiceValuePreset>('1-6');
  const [customValues, setCustomValues] = useState<number[]>(
    DEFAULT_CUSTOM_VALUES,
  );
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [customEditorVisible, setCustomEditorVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      AsyncStorage.getItem(GRID_MODE_STORAGE_KEY),
      AsyncStorage.getItem(DISPLAY_MODE_STORAGE_KEY),
      AsyncStorage.getItem(ANIMATION_MODE_STORAGE_KEY),
      AsyncStorage.getItem(SHAKE_TO_ROLL_STORAGE_KEY),
      AsyncStorage.getItem(ALLOW_LOCK_STORAGE_KEY),
      AsyncStorage.getItem(VALUE_PRESET_STORAGE_KEY),
      AsyncStorage.getItem(CUSTOM_VALUES_STORAGE_KEY),
    ])
      .then(
        ([
          savedGrid,
          savedDisplay,
          savedAnimation,
          savedShake,
          savedAllowLock,
          savedPreset,
          savedCustom,
        ]) => {
          if (!mounted) {
            return;
          }
          if (
            savedGrid === 'auto' ||
            savedGrid === '4col' ||
            savedGrid === '5col'
          ) {
            setGridMode(savedGrid);
          }
          if (savedDisplay === 'dots' || savedDisplay === 'numbers') {
            setDisplayMode(savedDisplay);
          }
          if (
            savedAnimation === 'full' ||
            savedAnimation === 'reduced' ||
            savedAnimation === 'none'
          ) {
            setAnimationMode(savedAnimation);
          }
          if (savedShake === 'true' || savedShake === 'false') {
            setShakeToRoll(savedShake === 'true');
          }
          if (savedAllowLock === 'true' || savedAllowLock === 'false') {
            setAllowLock(savedAllowLock === 'true');
          }
          if (
            savedPreset &&
            VALID_PRESETS.includes(savedPreset as DiceValuePreset)
          ) {
            setValuePreset(savedPreset as DiceValuePreset);
          }
          if (savedCustom) {
            try {
              const parsed = JSON.parse(savedCustom);
              if (Array.isArray(parsed)) {
                const valid = parsed.filter(
                  (v): v is number =>
                    typeof v === 'number' &&
                    Number.isInteger(v) &&
                    v >= 0 &&
                    v <= 100,
                );
                if (valid.length > 0) {
                  setCustomValues(valid);
                }
              }
            } catch {
              // Ignore invalid persisted custom values
            }
          }
        },
      )
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const allowedValues = useMemo(
    () => getAllowedValuesForPreset(valuePreset, customValues),
    [valuePreset, customValues],
  );

  const handleChangeGridMode = useCallback((mode: DiceGridMode) => {
    setGridMode(mode);
    AsyncStorage.setItem(GRID_MODE_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const handleChangeDisplayMode = useCallback((mode: DiceDisplayMode) => {
    setDisplayMode(mode);
    AsyncStorage.setItem(DISPLAY_MODE_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const handleChangeAnimationMode = useCallback(
    (mode: DiceRollAnimationMode) => {
      setAnimationMode(mode);
      AsyncStorage.setItem(ANIMATION_MODE_STORAGE_KEY, mode).catch(() => {});
    },
    [],
  );

  const handleChangeValuePreset = useCallback((preset: DiceValuePreset) => {
    setValuePreset(preset);
    AsyncStorage.setItem(VALUE_PRESET_STORAGE_KEY, preset).catch(() => {});
  }, []);

  const handleSaveCustomValues = useCallback((values: number[]) => {
    setCustomValues(values);
    setValuePreset('custom');
    setCustomEditorVisible(false);
    AsyncStorage.setItem(CUSTOM_VALUES_STORAGE_KEY, JSON.stringify(values)).catch(
      () => {},
    );
    AsyncStorage.setItem(VALUE_PRESET_STORAGE_KEY, 'custom').catch(() => {});
  }, []);

  const handleToggleShakeToRoll = useCallback(() => {
    setShakeToRoll(prev => {
      const next = !prev;
      AsyncStorage.setItem(SHAKE_TO_ROLL_STORAGE_KEY, String(next)).catch(
        () => {},
      );
      return next;
    });
  }, []);

  const {
    dice,
    total,
    isAnyRolling,
    rollSessionId,
    rollDice,
    addDice,
    removeDice,
    resetDiceCount,
    toggleLock,
    unlockAllDice,
    handleDieSettled,
  } = useDiceRoll(soundEnabled, animationMode, allowedValues);

  const handleToggleAllowLock = useCallback(() => {
    setAllowLock(prev => {
      const next = !prev;
      if (!next) {
        unlockAllDice();
      }
      AsyncStorage.setItem(ALLOW_LOCK_STORAGE_KEY, String(next)).catch(
        () => {},
      );
      return next;
    });
  }, [unlockAllDice]);

  const allLocked = dice.every(item => item.isLocked);

  const handleRoll = useCallback(() => {
    if (isAnyRolling || allLocked) {
      return;
    }
    logCrashBreadcrumb(
      `Roll dice count=${dice.length} mode=${animationMode} preset=${valuePreset}`,
    );
    trackAnalyticsEvent('dice_rolled', {
      dice_count: dice.length,
      animation_mode: animationMode,
      value_preset: valuePreset,
    });
    rollDice();
  }, [isAnyRolling, allLocked, dice.length, animationMode, valuePreset, rollDice]);

  const handleUnlockBehindRoll = useCallback(() => {
    if (isAnyRolling || !allLocked) {
      return;
    }
    const { cols, rows } = getMultiPanelGridShape(
      dice.length,
      layoutSize.width,
      layoutSize.height,
      gridMode,
    );
    const targetDie = dice[(rows - 1) * cols];
    if (targetDie) {
      toggleLock(targetDie.id);
    }
  }, [
    isAnyRolling,
    allLocked,
    dice,
    layoutSize.width,
    layoutSize.height,
    gridMode,
    toggleLock,
  ]);

  useShakeDetection({
    enabled: shakeToRoll,
    onShake: handleRoll,
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayoutSize({ width, height });
    }
  };

  return (
    <View style={styles.root} onLayout={handleLayout}>
      <StatusBar barStyle="dark-content" />

      <DiceGrid
        dice={dice}
        width={layoutSize.width}
        height={layoutSize.height}
        topInset={insets.top}
        bottomInset={insets.bottom + BUTTONS_RESERVED_HEIGHT}
        gridMode={gridMode}
        displayMode={displayMode}
        animationMode={animationMode}
        allowedValues={allowedValues}
        allowLock={allowLock}
        rollSessionId={rollSessionId}
        isAnyRolling={isAnyRolling}
        onDieSettled={handleDieSettled}
        onTapRoll={handleRoll}
        onToggleLock={toggleLock}
      />

      <View
        pointerEvents="box-none"
        style={[styles.controlsWrapper, { bottom: insets.bottom }]}
      >
        <DiceBottomControls
          total={total}
          diceCount={dice.length}
          isRolling={isAnyRolling}
          showRollingText={animationMode === 'none'}
          allLocked={allLocked}
          onRoll={handleRoll}
          onUnlockBehindRoll={handleUnlockBehindRoll}
          onAddDice={addDice}
          onRemoveDice={removeDice}
          onResetDiceCount={resetDiceCount}
          onOpenSettings={() => setSettingsVisible(true)}
        />
      </View>

      <DiceSettingsModal
        visible={settingsVisible && !customEditorVisible}
        gridMode={gridMode}
        displayMode={displayMode}
        animationMode={animationMode}
        valuePreset={valuePreset}
        customValuesCount={customValues.length}
        soundEnabled={soundEnabled}
        shakeToRoll={shakeToRoll}
        allowLock={allowLock}
        onChangeGridMode={handleChangeGridMode}
        onChangeDisplayMode={handleChangeDisplayMode}
        onChangeAnimationMode={handleChangeAnimationMode}
        onChangeValuePreset={handleChangeValuePreset}
        onOpenCustomValues={() => setCustomEditorVisible(true)}
        onToggleSound={() => setSoundEnabled(prev => !prev)}
        onToggleShakeToRoll={handleToggleShakeToRoll}
        onToggleAllowLock={handleToggleAllowLock}
        onClose={() => setSettingsVisible(false)}
      />

      <CustomDiceValuesModal
        visible={customEditorVisible}
        selectedValues={customValues}
        onSave={handleSaveCustomValues}
        onClose={() => setCustomEditorVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  controlsWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
