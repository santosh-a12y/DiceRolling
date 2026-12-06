import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  DICE_COLOR_OPTIONS,
  DICE_PRESETS,
  MAX_DICE_COUNT,
  MIN_DICE_COUNT,
  TABLE_THEMES,
} from '../constants/diceConfig';
import type {
  DiceAnimationSpeed,
  DiceAnimationStyle,
  DiceDisplayMode,
  DicePresetType,
  DiceSettingsConfig,
  TableTheme,
  TableThemeId,
} from '../types/dice';

interface DiceSettingsProps {
  visible: boolean;
  settings: DiceSettingsConfig;
  theme: TableTheme;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<DiceSettingsConfig>) => void;
}

const QUICK_COUNTS = [1, 2, 3, 4, 6, 10, 20];
const ANIMATION_STYLES: Array<{ id: DiceAnimationStyle; label: string }> = [
  { id: 'tumble', label: '3D Tumble' },
  { id: 'spin', label: 'Spin' },
  { id: 'none', label: 'Off' },
];
const ANIMATION_SPEEDS: Array<{ id: DiceAnimationSpeed; label: string }> = [
  { id: 'slow', label: 'Slow' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Fast' },
];

export function DiceSettings({
  visible,
  settings,
  theme,
  onClose,
  onUpdateSettings,
}: DiceSettingsProps) {
  const insets = useSafeAreaInsets();
  const [minText, setMinText] = useState(String(settings.minValue));
  const [maxText, setMaxText] = useState(String(settings.maxValue));

  const handleSelectPreset = (
    type: DicePresetType,
    min: number,
    max: number,
  ) => {
    if (type === 'CUSTOM') {
      onUpdateSettings({ diceType: 'CUSTOM' });
      return;
    }
    setMinText(String(min));
    setMaxText(String(max));
    onUpdateSettings({
      diceType: type,
      minValue: min,
      maxValue: max,
    });
  };

  const applyCustomRange = (nextMinRaw: string, nextMaxRaw: string) => {
    const parsedMin = parseInt(nextMinRaw, 10);
    const parsedMax = parseInt(nextMaxRaw, 10);
    if (Number.isNaN(parsedMin) || Number.isNaN(parsedMax)) {
      return;
    }
    const clampedMin = Math.max(0, Math.min(999, parsedMin));
    const clampedMax = Math.max(clampedMin + 1, Math.min(1000, parsedMax));
    onUpdateSettings({
      diceType: 'CUSTOM',
      minValue: clampedMin,
      maxValue: clampedMax,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.background,
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}
        >
          <View
            style={[
              styles.header,
              { borderBottomColor: theme.surfaceBorder },
            ]}
          >
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              Dice Settings
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Done"
              style={[styles.doneButton, { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.doneText, { color: theme.accentText }]}>
                Done
              </Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Dice Count */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text
                  style={[styles.sectionTitle, { color: theme.textPrimary }]}
                >
                  Number of Dice
                </Text>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() =>
                      onUpdateSettings({
                        diceCount: Math.max(
                          MIN_DICE_COUNT,
                          settings.diceCount - 1,
                        ),
                      })
                    }
                    style={[
                      styles.stepBtn,
                      { borderColor: theme.surfaceBorder },
                    ]}
                  >
                    <Text
                      style={[styles.stepText, { color: theme.textPrimary }]}
                    >
                      −
                    </Text>
                  </Pressable>
                  <Text
                    style={[styles.countValue, { color: theme.textPrimary }]}
                  >
                    {settings.diceCount}
                  </Text>
                  <Pressable
                    onPress={() =>
                      onUpdateSettings({
                        diceCount: Math.min(
                          MAX_DICE_COUNT,
                          settings.diceCount + 1,
                        ),
                      })
                    }
                    style={[
                      styles.stepBtn,
                      { borderColor: theme.surfaceBorder },
                    ]}
                  >
                    <Text
                      style={[styles.stepText, { color: theme.textPrimary }]}
                    >
                      +
                    </Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.chipWrap}>
                {QUICK_COUNTS.map(count => {
                  const active = settings.diceCount === count;
                  return (
                    <Pressable
                      key={count}
                      onPress={() => onUpdateSettings({ diceCount: count })}
                      style={[
                        styles.optionChip,
                        {
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          backgroundColor: active
                            ? theme.accent
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          {
                            color: active
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {count}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Dice Type & Range */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Dice Type & Range
              </Text>
              <View style={styles.chipWrap}>
                {DICE_PRESETS.map(preset => {
                  const active = settings.diceType === preset.type;
                  return (
                    <Pressable
                      key={preset.type}
                      onPress={() =>
                        handleSelectPreset(preset.type, preset.min, preset.max)
                      }
                      style={[
                        styles.optionChip,
                        {
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          backgroundColor: active
                            ? theme.accent
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          {
                            color: active
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {settings.diceType === 'CUSTOM' ? (
                <View style={styles.customRangeRow}>
                  <View style={styles.rangeField}>
                    <Text
                      style={[styles.rangeLabel, { color: theme.textSecondary }]}
                    >
                      Min
                    </Text>
                    <TextInput
                      value={minText}
                      onChangeText={val => {
                        setMinText(val);
                        applyCustomRange(val, maxText);
                      }}
                      keyboardType="number-pad"
                      style={[
                        styles.rangeInput,
                        {
                          color: theme.textPrimary,
                          borderColor: theme.surfaceBorder,
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.rangeField}>
                    <Text
                      style={[styles.rangeLabel, { color: theme.textSecondary }]}
                    >
                      Max
                    </Text>
                    <TextInput
                      value={maxText}
                      onChangeText={val => {
                        setMaxText(val);
                        applyCustomRange(minText, val);
                      }}
                      keyboardType="number-pad"
                      style={[
                        styles.rangeInput,
                        {
                          color: theme.textPrimary,
                          borderColor: theme.surfaceBorder,
                        },
                      ]}
                    />
                  </View>
                </View>
              ) : null}
            </View>

            {/* Display Mode & Colors */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Appearance
              </Text>
              <View style={styles.chipWrap}>
                {(['dots', 'numbers'] as DiceDisplayMode[]).map(mode => {
                  const active = settings.displayMode === mode;
                  return (
                    <Pressable
                      key={mode}
                      onPress={() => onUpdateSettings({ displayMode: mode })}
                      style={[
                        styles.optionChip,
                        {
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          backgroundColor: active
                            ? theme.accent
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          {
                            color: active
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {mode === 'dots' ? 'Traditional Dots' : 'Numbers'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
                Dice Color
              </Text>
              <View style={styles.swatchRow}>
                {DICE_COLOR_OPTIONS.map(option => {
                  const active = settings.diceColor === option.diceColor;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() =>
                        onUpdateSettings({
                          diceColor: option.diceColor,
                          pipColor: option.pipColor,
                        })
                      }
                      accessibilityLabel={`${option.name} dice color`}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: option.diceColor,
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          borderWidth: active ? 3 : 1.5,
                        },
                      ]}
                    />
                  );
                })}
              </View>

              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
                Table Theme
              </Text>
              <View style={styles.chipWrap}>
                {(Object.keys(TABLE_THEMES) as TableThemeId[]).map(themeId => {
                  const item = TABLE_THEMES[themeId];
                  const active = settings.tableTheme === themeId;
                  return (
                    <Pressable
                      key={themeId}
                      onPress={() => onUpdateSettings({ tableTheme: themeId })}
                      style={[
                        styles.optionChip,
                        {
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          backgroundColor: active
                            ? theme.accent
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          {
                            color: active
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {item.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Animation Style & Speed */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Rolling Animation
              </Text>
              <View style={styles.chipWrap}>
                {ANIMATION_STYLES.map(item => {
                  const active = settings.animationStyle === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() =>
                        onUpdateSettings({ animationStyle: item.id })
                      }
                      style={[
                        styles.optionChip,
                        {
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          backgroundColor: active
                            ? theme.accent
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          {
                            color: active
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
                Speed
              </Text>
              <View style={styles.chipWrap}>
                {ANIMATION_SPEEDS.map(item => {
                  const active = settings.animationSpeed === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() =>
                        onUpdateSettings({ animationSpeed: item.id })
                      }
                      style={[
                        styles.optionChip,
                        {
                          borderColor: active
                            ? theme.accent
                            : theme.surfaceBorder,
                          backgroundColor: active
                            ? theme.accent
                            : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          {
                            color: active
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Feedback & Triggers */}
            <View
              style={[
                styles.section,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Controls & Feedback
              </Text>
              <SettingToggleRow
                label="Sound Effects"
                value={settings.soundEnabled}
                onValueChange={val => onUpdateSettings({ soundEnabled: val })}
                theme={theme}
              />
              <SettingToggleRow
                label="Haptic Feedback"
                value={settings.hapticsEnabled}
                onValueChange={val =>
                  onUpdateSettings({ hapticsEnabled: val })
                }
                theme={theme}
              />
              <SettingToggleRow
                label="Tap Area to Roll"
                value={settings.tapToRoll}
                onValueChange={val => onUpdateSettings({ tapToRoll: val })}
                theme={theme}
              />
              <SettingToggleRow
                label="Shake Device to Roll"
                value={settings.shakeToRoll}
                onValueChange={val => onUpdateSettings({ shakeToRoll: val })}
                theme={theme}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function SettingToggleRow({
  label,
  value,
  onValueChange,
  theme,
}: {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  theme: TableTheme;
}) {
  return (
    <View style={styles.toggleRow}>
      <Text style={[styles.toggleLabel, { color: theme.textPrimary }]}>
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.surfaceBorder, true: theme.accent }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  doneButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
  },
  doneText: {
    fontSize: 15,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  section: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 18,
    fontWeight: '700',
  },
  countValue: {
    fontSize: 18,
    fontWeight: '800',
    minWidth: 26,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  optionChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  customRangeRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  rangeField: {
    flex: 1,
    gap: 4,
  },
  rangeLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  rangeInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    fontWeight: '700',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});

