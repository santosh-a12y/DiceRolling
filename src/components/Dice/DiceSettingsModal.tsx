import React, { useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DICE_VALUE_RANGE_OPTIONS } from '../../constants/diceConfig';
import {
  isFirebaseReady,
  recordAppError,
  triggerTestCrash,
} from '../../services/firebaseService';
import type {
  DiceDisplayMode,
  DiceGridMode,
  DiceRollAnimationMode,
  DiceValuePreset,
} from '../../types/dice';

interface DiceSettingsModalProps {
  visible: boolean;
  gridMode: DiceGridMode;
  displayMode: DiceDisplayMode;
  animationMode: DiceRollAnimationMode;
  valuePreset: DiceValuePreset;
  customValuesCount: number;
  soundEnabled: boolean;
  shakeToRoll: boolean;
  allowLock: boolean;
  onChangeGridMode: (mode: DiceGridMode) => void;
  onChangeDisplayMode: (mode: DiceDisplayMode) => void;
  onChangeAnimationMode: (mode: DiceRollAnimationMode) => void;
  onChangeValuePreset: (preset: DiceValuePreset) => void;
  onOpenCustomValues: () => void;
  onToggleSound: () => void;
  onToggleShakeToRoll: () => void;
  onToggleAllowLock: () => void;
  onClose: () => void;
}

const GRID_OPTIONS: Array<{
  mode: DiceGridMode;
  title: string;
  subtitle: string;
}> = [
  {
    mode: 'auto',
    title: 'Auto',
    subtitle: 'Adapts columns to dice count',
  },
  {
    mode: '5col',
    title: '5 × 8 Grid',
    subtitle: '5 columns (5 × 8 for 40 dice)',
  },
  {
    mode: '4col',
    title: '4 × 10 Grid',
    subtitle: '4 columns (4 × 10 for 40 dice)',
  },
];

const DISPLAY_OPTIONS: Array<{
  mode: DiceDisplayMode;
  title: string;
  subtitle: string;
}> = [
  {
    mode: 'dots',
    title: 'Dots',
    subtitle: '1–9 dots (0, 10+ numbers)',
  },
  {
    mode: 'numbers',
    title: 'Numbers',
    subtitle: 'Numeric faces',
  },
];

const ANIMATION_OPTIONS: Array<{
  mode: DiceRollAnimationMode;
  title: string;
  subtitle: string;
}> = [
  {
    mode: 'full',
    title: 'Full',
    subtitle: 'Slide & flip',
  },
  {
    mode: 'reduced',
    title: 'Reduced',
    subtitle: 'Face flip',
  },
  {
    mode: 'none',
    title: 'None',
    subtitle: '1s hold',
  },
];

export function DiceSettingsModal({
  visible,
  gridMode,
  displayMode,
  animationMode,
  valuePreset,
  customValuesCount,
  soundEnabled,
  shakeToRoll,
  allowLock,
  onChangeGridMode,
  onChangeDisplayMode,
  onChangeAnimationMode,
  onChangeValuePreset,
  onOpenCustomValues,
  onToggleSound,
  onToggleShakeToRoll,
  onToggleAllowLock,
  onClose,
}: DiceSettingsModalProps) {
  const insets = useSafeAreaInsets();
  const [devToolsUnlocked, setDevToolsUnlocked] = useState(__DEV__);
  const headerTapCountRef = useRef(0);

  const handleHeaderTap = () => {
    if (devToolsUnlocked) {
      return;
    }
    headerTapCountRef.current += 1;
    if (headerTapCountRef.current >= 7) {
      setDevToolsUnlocked(true);
    }
  };

  const handleTestNonFatal = () => {
    if (!isFirebaseReady()) {
      Alert.alert(
        'Firebase Not Ready',
        'Firebase is not initialized yet. Verify google-services.json / GoogleService-Info.plist and rebuild.',
      );
      return;
    }
    recordAppError(
      new Error('DiceX manual test non-fatal error'),
      'Settings.CrashlyticsTest',
    );
    Alert.alert(
      'Non-Fatal Error Sent',
      'Recorded a test non-fatal error to Firebase Crashlytics.',
    );
  };

  const handleTestFatalCrash = () => {
    if (!isFirebaseReady()) {
      Alert.alert(
        'Firebase Not Ready',
        'Firebase is not initialized yet. Verify google-services.json / GoogleService-Info.plist and rebuild.',
      );
      return;
    }
    Alert.alert(
      'Trigger Test Crash?',
      'The app will close now. Reopen the app once after it crashes so Crashlytics uploads the report.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Crash Now',
          style: 'destructive',
          onPress: () => triggerTestCrash(),
        },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 12, 24) },
          ]}
          onPress={() => {}}
        >
          <View style={styles.header}>
            <Pressable onPress={handleHeaderTap}>
              <Text style={styles.headerTitle}>Settings</Text>
            </Pressable>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close settings"
              style={styles.doneButton}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>

          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Grid Layout Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Grid Layout</Text>
              <View style={styles.optionList}>
                {GRID_OPTIONS.map(option => {
                  const active = gridMode === option.mode;
                  return (
                    <Pressable
                      key={option.mode}
                      onPress={() => onChangeGridMode(option.mode)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.optionRow,
                        active && styles.optionRowActive,
                      ]}
                    >
                      <View style={styles.optionTextBlock}>
                        <Text
                          style={[
                            styles.optionTitle,
                            active && styles.optionTitleActive,
                          ]}
                        >
                          {option.title}
                        </Text>
                        <Text style={styles.optionSubtitle}>
                          {option.subtitle}
                        </Text>
                      </View>
                      <View
                        style={[styles.radio, active && styles.radioActive]}
                      >
                        {active ? <View style={styles.radioDot} /> : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Dice Face Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Dice Face</Text>
              <View style={styles.segmentedRow}>
                {DISPLAY_OPTIONS.map(option => {
                  const active = displayMode === option.mode;
                  return (
                    <Pressable
                      key={option.mode}
                      onPress={() => onChangeDisplayMode(option.mode)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.segmentCard,
                        active && styles.optionRowActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionTitle,
                          active && styles.optionTitleActive,
                        ]}
                      >
                        {option.title}
                      </Text>
                      <Text style={styles.optionSubtitle}>
                        {option.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Animation Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Animation</Text>
              <View style={styles.segmentedRow}>
                {ANIMATION_OPTIONS.map(option => {
                  const active = animationMode === option.mode;
                  return (
                    <Pressable
                      key={option.mode}
                      onPress={() => onChangeAnimationMode(option.mode)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.segmentCard,
                        active && styles.optionRowActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionTitle,
                          active && styles.optionTitleActive,
                        ]}
                      >
                        {option.title}
                      </Text>
                      <Text style={styles.optionSubtitle}>
                        {option.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Dice Values Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Dice Values</Text>
                {valuePreset === 'custom' ? (
                  <Pressable
                    onPress={onOpenCustomValues}
                    accessibilityRole="button"
                    accessibilityLabel="Edit custom dice values"
                    style={styles.editCustomButton}
                  >
                    <Text style={styles.editCustomText}>
                      Edit ({customValuesCount})
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.chipWrap}>
                {DICE_VALUE_RANGE_OPTIONS.map(option => {
                  const active = valuePreset === option.preset;
                  return (
                    <Pressable
                      key={option.preset}
                      onPress={() => {
                        if (option.preset === 'custom') {
                          onOpenCustomValues();
                        } else {
                          onChangeValuePreset(option.preset);
                        }
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.valueChip,
                        active && styles.valueChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.valueChipText,
                          active && styles.valueChipTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Controls & Feedback Switches */}
            <View style={styles.section}>
              <View style={styles.soundRow}>
                <View style={styles.switchTextBlock}>
                  <Text style={styles.sectionTitle}>Lock Dice</Text>
                  <Text style={styles.optionSubtitle}>
                    Tap a die to lock (2+ dice, turns off tap-to-roll)
                  </Text>
                </View>
                <Switch
                  value={allowLock}
                  onValueChange={onToggleAllowLock}
                  trackColor={{ false: '#D1D5DB', true: '#111827' }}
                />
              </View>
              <View style={styles.soundRow}>
                <Text style={styles.sectionTitle}>Shake to Roll</Text>
                <Switch
                  value={shakeToRoll}
                  onValueChange={onToggleShakeToRoll}
                  trackColor={{ false: '#D1D5DB', true: '#111827' }}
                />
              </View>
              <View style={styles.soundRow}>
                <Text style={styles.sectionTitle}>Sound Effects</Text>
                <Switch
                  value={soundEnabled}
                  onValueChange={onToggleSound}
                  trackColor={{ false: '#D1D5DB', true: '#111827' }}
                />
              </View>
            </View>

            {devToolsUnlocked ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Crashlytics Test</Text>
                <View style={styles.segmentedRow}>
                  <Pressable
                    onPress={handleTestNonFatal}
                    accessibilityRole="button"
                    accessibilityLabel="Send test non-fatal error"
                    style={styles.devButtonSecondary}
                  >
                    <Text style={styles.devButtonSecondaryText}>
                      Test Non-Fatal
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleTestFatalCrash}
                    accessibilityRole="button"
                    accessibilityLabel="Trigger test fatal crash"
                    style={styles.devButtonDanger}
                  >
                    <Text style={styles.devButtonDangerText}>
                      Test Fatal Crash
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    maxHeight: '85%',
    gap: 18,
  },
  scrollContent: {
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  doneButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  doneText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  optionList: {
    gap: 8,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    gap: 2,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  optionRowActive: {
    borderColor: '#111827',
    backgroundColor: '#F3F4F6',
  },
  optionTextBlock: {
    gap: 2,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#374151',
  },
  optionTitleActive: {
    color: '#111827',
  },
  optionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: '#111827',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#111827',
  },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 12,
  },
  switchTextBlock: {
    flex: 1,
    gap: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editCustomButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#111827',
  },
  editCustomText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  valueChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  valueChipActive: {
    borderColor: '#111827',
    backgroundColor: '#111827',
  },
  valueChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  valueChipTextActive: {
    color: '#FFFFFF',
  },
  devButtonSecondary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
  },
  devButtonSecondaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  devButtonDanger: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  devButtonDangerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
  },
});

