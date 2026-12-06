import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { DiceGridMode } from '../../types/dice';

interface DiceSettingsModalProps {
  visible: boolean;
  gridMode: DiceGridMode;
  soundEnabled: boolean;
  onChangeGridMode: (mode: DiceGridMode) => void;
  onToggleSound: () => void;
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

export function DiceSettingsModal({
  visible,
  gridMode,
  soundEnabled,
  onChangeGridMode,
  onToggleSound,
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

          {/* Sound Section */}
          <View style={styles.section}>
            <View style={styles.soundRow}>
              <Text style={styles.sectionTitle}>Sound Effects</Text>
              <Switch
                value={soundEnabled}
                onValueChange={onToggleSound}
                trackColor={{ false: '#D1D5DB', true: '#111827' }}
              />
            </View>
          </View>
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

