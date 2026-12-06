import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import {
  type LayoutChangeEvent,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiceBottomControls } from '../components/Dice/DiceBottomControls';
import { DiceGrid } from '../components/Dice/DiceGrid';
import { DiceSettingsModal } from '../components/Dice/DiceSettingsModal';
import { useDiceRoll } from '../hooks/useDiceRoll';
import { useShakeDetection } from '../hooks/useShakeDetection';
import type {
  DiceDisplayMode,
  DiceGridMode,
  DiceRollAnimationMode,
} from '../types/dice';

const GRID_MODE_STORAGE_KEY = '@dicex/dice_grid_mode';
const DISPLAY_MODE_STORAGE_KEY = '@dicex/dice_display_mode';
const ANIMATION_MODE_STORAGE_KEY = '@dicex/dice_animation_mode';
const SHAKE_TO_ROLL_STORAGE_KEY = '@dicex/dice_shake_to_roll';
// Reserve space only for the 4 bottom buttons; Total/Reset pills float over the dice area
const BUTTONS_RESERVED_HEIGHT = 90;

export function DiceRollerScreen() {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [layoutSize, setLayoutSize] = useState({
    width: window.width,
    height: window.height,
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [shakeToRoll, setShakeToRoll] = useState(true);
  const [gridMode, setGridMode] = useState<DiceGridMode>('auto');
  const [displayMode, setDisplayMode] = useState<DiceDisplayMode>('dots');
  const [animationMode, setAnimationMode] =
    useState<DiceRollAnimationMode>('full');
  const [settingsVisible, setSettingsVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      AsyncStorage.getItem(GRID_MODE_STORAGE_KEY),
      AsyncStorage.getItem(DISPLAY_MODE_STORAGE_KEY),
      AsyncStorage.getItem(ANIMATION_MODE_STORAGE_KEY),
      AsyncStorage.getItem(SHAKE_TO_ROLL_STORAGE_KEY),
    ])
      .then(([savedGrid, savedDisplay, savedAnimation, savedShake]) => {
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
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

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
    handleDieSettled,
  } = useDiceRoll(soundEnabled, animationMode);

  useShakeDetection({
    enabled: shakeToRoll,
    onShake: rollDice,
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayoutSize({ width, height });
    }
  };

  const allLocked = dice.every(item => item.isLocked);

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
        rollSessionId={rollSessionId}
        isAnyRolling={isAnyRolling}
        onDieSettled={handleDieSettled}
        onTapRoll={rollDice}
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
          onRoll={rollDice}
          onAddDice={addDice}
          onRemoveDice={removeDice}
          onResetDiceCount={resetDiceCount}
          onOpenSettings={() => setSettingsVisible(true)}
        />
      </View>

      <DiceSettingsModal
        visible={settingsVisible}
        gridMode={gridMode}
        displayMode={displayMode}
        animationMode={animationMode}
        soundEnabled={soundEnabled}
        shakeToRoll={shakeToRoll}
        onChangeGridMode={handleChangeGridMode}
        onChangeDisplayMode={handleChangeDisplayMode}
        onChangeAnimationMode={handleChangeAnimationMode}
        onToggleSound={() => setSoundEnabled(prev => !prev)}
        onToggleShakeToRoll={handleToggleShakeToRoll}
        onClose={() => setSettingsVisible(false)}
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
