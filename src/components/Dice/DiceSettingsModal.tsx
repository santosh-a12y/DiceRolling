import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type {
  DiceDisplayMode,
  DiceGridMode,
  DiceRollAnimationMode,
} from '../../types/dice';

interface DiceSettingsModalProps {
  visible: boolean;
  gridMode: DiceGridMode;
  displayMode: DiceDisplayMode;
  animationMode: DiceRollAnimationMode;
  soundEnabled: boolean;
  shakeToRoll: boolean;
  onChangeGridMode: (mode: DiceGridMode) => void;
  onChangeDisplayMode: (mode: DiceDisplayMode) => void;
  onChangeAnimationMode: (mode: DiceRollAnimationMode) => void;
  onToggleSound: () => void;
  onToggleShakeToRoll: () => void;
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
    subtitle: 'Classic pips',
  },
  {
    mode: 'numbers',
    title: 'Numbers',
    subtitle: '1 – 6 digits',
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
  soundEnabled,
  shakeToRoll,
  onChangeGridMode,
  onChangeDisplayMode,
  onChangeAnimationMode,
  onToggleSound,
  onToggleShakeToRoll,
  onClose,
}: DiceSettingsModalProps) {
  const insets = useSafeAreaInsets();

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
            <Text style={styles.headerTitle}>Settings</Text>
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

            {/* Controls & Feedback Switches */}
            <View style={styles.section}>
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
  },
});

