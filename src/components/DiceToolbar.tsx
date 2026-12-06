import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DiceSettingsConfig, TableTheme } from '../types/dice';

interface DiceToolbarProps {
  settings: DiceSettingsConfig;
  theme: TableTheme;
  lockedCount: number;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onClearLocks: () => void;
  onOpenSettings: () => void;
}

export function DiceToolbar({
  settings,
  theme,
  lockedCount,
  onToggleSound,
  onToggleHaptics,
  onClearLocks,
  onOpenSettings,
}: DiceToolbarProps) {
  const rangeLabel =
    settings.diceType === 'CUSTOM'
      ? `${settings.minValue}–${settings.maxValue}`
      : settings.diceType;
  const countLabel = `${settings.diceCount} ${
    settings.diceCount === 1 ? 'Die' : 'Dice'
  }`;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onOpenSettings}
        accessibilityRole="button"
        accessibilityLabel="Open dice configuration"
        style={({ pressed }) => [
          styles.modePill,
          {
            backgroundColor: theme.surface,
            borderColor: theme.surfaceBorder,
          },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.modeTitle, { color: theme.textPrimary }]}>
          {rangeLabel}
        </Text>
        <View
          style={[styles.dotSeparator, { backgroundColor: theme.textSecondary }]}
        />
        <Text style={[styles.modeSubtitle, { color: theme.textSecondary }]}>
          {countLabel}
        </Text>
      </Pressable>

      <View style={styles.actions}>
        {lockedCount > 0 ? (
          <Pressable
            onPress={onClearLocks}
            accessibilityRole="button"
            accessibilityLabel="Unlock all dice"
            style={({ pressed }) => [
              styles.iconButton,
              styles.unlockButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.unlockText}>🔓 {lockedCount}</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onToggleSound}
          accessibilityRole="button"
          accessibilityLabel={
            settings.soundEnabled ? 'Mute sound' : 'Enable sound'
          }
          style={({ pressed }) => [
            styles.iconButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.surfaceBorder,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.iconGlyph}>
            {settings.soundEnabled ? '🔊' : '🔇'}
          </Text>
        </Pressable>

        <Pressable
          onPress={onToggleHaptics}
          accessibilityRole="button"
          accessibilityLabel={
            settings.hapticsEnabled ? 'Disable haptics' : 'Enable haptics'
          }
          style={({ pressed }) => [
            styles.iconButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.surfaceBorder,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.iconGlyph,
              !settings.hapticsEnabled && styles.mutedGlyph,
            ]}
          >
            📳
          </Text>
        </Pressable>

        <Pressable
          onPress={onOpenSettings}
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          style={({ pressed }) => [
            styles.iconButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.surfaceBorder,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.iconGlyph}>⚙️</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    gap: 8,
  },
  modeTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    opacity: 0.6,
  },
  modeSubtitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    minWidth: 40,
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockButton: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  unlockText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  iconGlyph: {
    fontSize: 16,
  },
  mutedGlyph: {
    opacity: 0.38,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
});

