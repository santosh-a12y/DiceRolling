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
import type { DiceGridMode } from '../types/dice';

const GRID_MODE_STORAGE_KEY = '@awesomeproject/dice_grid_mode';
// Reserve space only for the 4 bottom buttons; Total/Reset pills float over the dice area
const BUTTONS_RESERVED_HEIGHT = 80;

export function DiceRollerScreen() {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [layoutSize, setLayoutSize] = useState({
    width: window.width,
    height: window.height,
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gridMode, setGridMode] = useState<DiceGridMode>('auto');
  const [settingsVisible, setSettingsVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(GRID_MODE_STORAGE_KEY)
      .then(saved => {
        if (
          mounted &&
          (saved === 'auto' || saved === '4col' || saved === '5col')
        ) {
          setGridMode(saved);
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
  } = useDiceRoll(soundEnabled);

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
        soundEnabled={soundEnabled}
        onChangeGridMode={handleChangeGridMode}
        onToggleSound={() => setSoundEnabled(prev => !prev)}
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
