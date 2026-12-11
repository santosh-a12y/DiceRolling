import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { MAX_DICE_COUNT, MIN_DICE_COUNT } from '../../constants/diceConfig';

interface DiceBottomControlsProps {
  total: number;
  diceCount: number;
  isRolling: boolean;
  showRollingText?: boolean;
  allLocked: boolean;
  onRoll: () => void;
  onUnlockBehindRoll?: () => void;
  onAddDice: () => void;
  onRemoveDice: () => void;
  onResetDiceCount: () => void;
  onOpenSettings: () => void;
}

export function DiceBottomControls({
  total,
  diceCount,
  isRolling,
  showRollingText = false,
  allLocked,
  onRoll,
  onUnlockBehindRoll,
  onAddDice,
  onRemoveDice,
  onResetDiceCount,
  onOpenSettings,
}: DiceBottomControlsProps) {
  const canRemove = diceCount > MIN_DICE_COUNT && !isRolling;
  const canAdd = diceCount < MAX_DICE_COUNT && !isRolling;
  const canReset = diceCount > MIN_DICE_COUNT && !isRolling;
  const canPressRollButton = !isRolling && (!allLocked || Boolean(onUnlockBehindRoll));
  const handlePressRollButton =
    allLocked && onUnlockBehindRoll ? onUnlockBehindRoll : onRoll;
  const hideStatusRow = isRolling && !showRollingText;

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      {/* Result / Total pill + Reset-to-1 button (or Rolling... in None animation mode) */}
      <View style={[styles.totalRow, hideStatusRow && styles.hidden]}>
        <View pointerEvents="none" style={styles.totalPill}>
          <Text style={styles.totalText}>
            {showRollingText && isRolling ? 'Rolling...' : `Total: ${total}`}
          </Text>
        </View>

        {diceCount > MIN_DICE_COUNT && !isRolling ? (
          <Pressable
            onPress={onResetDiceCount}
            disabled={!canReset}
            accessibilityRole="button"
            accessibilityLabel="Reset dice count to 1"
            style={({ pressed }) => [
              styles.resetPill,
              !canReset && styles.disabledButton,
              pressed && canReset && styles.pressed,
            ]}
          >
            <Text style={styles.resetText}>↺ 1</Text>
          </Pressable>
        ) : null}
      </View>

      {/* 4 Circular Bottom Controls aligned to 4 grid columns */}
      <View style={styles.buttonRow}>
        {/* Roll Button */}
        <View style={styles.buttonSlot}>
          <Pressable
            onPress={handlePressRollButton}
            disabled={!canPressRollButton}
            accessibilityRole="button"
            accessibilityLabel={
              allLocked ? 'Unlock die behind roll button' : 'Roll dice'
            }
            style={({ pressed }) => [
              styles.circleButton,
              !canPressRollButton && styles.disabledButton,
              pressed && canPressRollButton && styles.pressed,
            ]}
          >
            <DiceIcon />
          </Pressable>
        </View>

        {/* Minus Button */}
        <View style={styles.buttonSlot}>
          <Pressable
            onPress={onRemoveDice}
            disabled={!canRemove}
            accessibilityRole="button"
            accessibilityLabel="Remove one die"
            style={({ pressed }) => [
              styles.circleButton,
              !canRemove && styles.disabledButton,
              pressed && canRemove && styles.pressed,
            ]}
          >
            <Text
              style={[styles.symbolText, !canRemove && styles.disabledSymbol]}
            >
              −
            </Text>
          </Pressable>
        </View>

        {/* Plus Button */}
        <View style={styles.buttonSlot}>
          <Pressable
            onPress={onAddDice}
            disabled={!canAdd}
            accessibilityRole="button"
            accessibilityLabel="Add one die"
            style={({ pressed }) => [
              styles.circleButton,
              !canAdd && styles.disabledButton,
              pressed && canAdd && styles.pressed,
            ]}
          >
            <Text style={[styles.symbolText, !canAdd && styles.disabledSymbol]}>
              +
            </Text>
          </Pressable>
        </View>

        {/* Settings Button */}
        <View style={styles.buttonSlot}>
          <Pressable
            onPress={onOpenSettings}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            style={({ pressed }) => [
              styles.circleButton,
              pressed && styles.pressed,
            ]}
          >
            <GearIcon />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function DiceIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4"
        stroke="#111827"
        strokeWidth="2"
      />
      <Circle cx="8.5" cy="8.5" r="1.5" fill="#111827" />
      <Circle cx="15.5" cy="8.5" r="1.5" fill="#111827" />
      <Circle cx="12" cy="12" r="1.5" fill="#111827" />
      <Circle cx="8.5" cy="15.5" r="1.5" fill="#111827" />
      <Circle cx="15.5" cy="15.5" r="1.5" fill="#111827" />
    </Svg>
  );
}

function GearIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        stroke="#111827"
        strokeWidth="2"
      />
      <Path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke="#111827"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingBottom: 20,
    alignItems: 'center',
    gap: 28,
    backgroundColor: 'transparent',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  totalPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.48)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 12,
  },
  resetPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.56)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  resetText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  hidden: {
    opacity: 0,
  },
  totalText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    fontVariant: ['tabular-nums'],
  },
  buttonRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(255, 255, 255, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  symbolText: {
    fontSize: 32,
    fontWeight: '400',
    color: '#111827',
    lineHeight: 34,
  },
  disabledSymbol: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.94 }],
  },
});
