import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line } from 'react-native-svg';
import { DEFAULT_CUSTOM_VALUES } from '../../constants/diceConfig';

interface CustomDiceValuesModalProps {
  visible: boolean;
  selectedValues: number[];
  onSave: (values: number[]) => void;
  onClose: () => void;
}

const ALL_NUMBERS = Array.from({ length: 101 }, (_, i) => i);
const COLUMNS = 10;
const GRID_GAP = 4;

const NUMBER_ROWS = (() => {
  const rows: Array<Array<number | null>> = [];
  for (let i = 0; i < ALL_NUMBERS.length; i += COLUMNS) {
    const slice: Array<number | null> = ALL_NUMBERS.slice(i, i + COLUMNS);
    while (slice.length < COLUMNS) {
      slice.push(null);
    }
    rows.push(slice);
  }
  return rows;
})();

export function CustomDiceValuesModal({
  visible,
  selectedValues,
  onSave,
  onClose,
}: CustomDiceValuesModalProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [draftSet, setDraftSet] = useState<Set<number>>(
    () => new Set(selectedValues),
  );

  useEffect(() => {
    if (visible) {
      setDraftSet(
        new Set(
          selectedValues.length > 0 ? selectedValues : DEFAULT_CUSTOM_VALUES,
        ),
      );
    }
  }, [visible, selectedValues]);

  const selectedCount = draftSet.size;
  const canSave = selectedCount > 0;

  const sortedSelected = useMemo(
    () => Array.from(draftSet).sort((a, b) => a - b),
    [draftSet],
  );

  const bottomPad = Math.max(insets.bottom + 8, 16);
  const cellWidth = (width - 28 - GRID_GAP * (COLUMNS - 1)) / COLUMNS;
  const maxSheetHeight = height * 0.92;
  const availableGridHeight = Math.max(
    260,
    maxSheetHeight - (116 + bottomPad),
  );
  const maxRowHeight = Math.floor(
    (availableGridHeight - GRID_GAP * (NUMBER_ROWS.length - 1)) /
      NUMBER_ROWS.length,
  );
  const cellHeight = Math.max(
    24,
    Math.min(Math.floor(cellWidth * 1.1), maxRowHeight),
  );
  const cellFontSize = cellHeight < 30 ? 11 : 12.5;

  const toggleNumber = (num: number) => {
    setDraftSet(prev => {
      const next = new Set(prev);
      if (next.has(num)) {
        next.delete(num);
      } else {
        next.add(num);
      }
      return next;
    });
  };

  const handleSave = () => {
    if (!canSave) {
      return;
    }
    onSave(sortedSelected);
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
            { maxHeight: maxSheetHeight, paddingBottom: bottomPad },
          ]}
          onPress={() => {}}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Custom Values (0–100)</Text>
              <Text
                style={[styles.countText, !canSave && styles.countTextWarning]}
              >
                {canSave
                  ? `${selectedCount} ${selectedCount === 1 ? 'number' : 'numbers'} selected`
                  : 'Select at least 1 number'}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Cancel custom values"
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={!canSave}
                accessibilityRole="button"
                accessibilityLabel="Save custom values"
                style={[
                  styles.saveButton,
                  !canSave && styles.saveButtonDisabled,
                ]}
              >
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>

          {/* Quick Selection Helpers + Compact Legend */}
          <View style={styles.toolbarRow}>
            <View style={styles.quickRow}>
              <Pressable
                onPress={() => setDraftSet(new Set(ALL_NUMBERS))}
                style={styles.quickChip}
              >
                <Text style={styles.quickChipText}>All</Text>
              </Pressable>
              <Pressable
                onPress={() => setDraftSet(new Set(DEFAULT_CUSTOM_VALUES))}
                style={styles.quickChip}
              >
                <Text style={styles.quickChipText}>1–6</Text>
              </Pressable>
              <Pressable
                onPress={() => setDraftSet(new Set())}
                style={styles.quickChip}
              >
                <Text style={styles.quickChipText}>Clear</Text>
              </Pressable>
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.legendGreen]} />
                <Text style={styles.legendLabel}>On</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.legendRed]} />
                <Text style={styles.legendLabel}>Off</Text>
              </View>
            </View>
          </View>

          {/* Compact 10-column 0..100 Grid (fits on one screen) */}
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContent}
          >
            {NUMBER_ROWS.map((row, rowIndex) => (
              <View key={`row-${rowIndex}`} style={styles.gridRow}>
                {row.map((num, colIndex) => {
                  if (num === null) {
                    return (
                      <View
                        key={`empty-${rowIndex}-${colIndex}`}
                        style={[styles.cellSpacer, { height: cellHeight }]}
                      />
                    );
                  }
                  const checked = draftSet.has(num);
                  return (
                    <Pressable
                      key={num}
                      onPress={() => toggleNumber(num)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                      accessibilityLabel={`Number ${num}, ${checked ? 'included' : 'excluded'}`}
                      style={({ pressed }) => [
                        styles.numberBox,
                        { height: cellHeight },
                        checked
                          ? styles.numberBoxChecked
                          : styles.numberBoxUnchecked,
                        pressed && styles.numberBoxPressed,
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={[
                          styles.numberText,
                          { fontSize: cellFontSize },
                          checked
                            ? styles.numberTextChecked
                            : styles.numberTextUnchecked,
                        ]}
                      >
                        {num}
                      </Text>

                      {!checked ? (
                        <View
                          pointerEvents="none"
                          style={styles.crossOverlay}
                        >
                          <Svg width="100%" height="100%" viewBox="0 0 40 40">
                            <Line
                              x1="6"
                              y1="6"
                              x2="34"
                              y2="34"
                              stroke="#DC2626"
                              strokeWidth="2.8"
                              strokeLinecap="round"
                              opacity={0.72}
                            />
                            <Line
                              x1="34"
                              y1="6"
                              x2="6"
                              y2="34"
                              stroke="#DC2626"
                              strokeWidth="2.8"
                              strokeLinecap="round"
                              opacity={0.72}
                            />
                          </Svg>
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 14,
    paddingTop: 14,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803D',
    marginTop: 1,
  },
  countTextWarning: {
    color: '#DC2626',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  cancelText: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 6,
  },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 11,
    height: 11,
    borderRadius: 3,
    borderWidth: 1.5,
  },
  legendGreen: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  legendRed: {
    backgroundColor: '#FEE2E2',
    borderColor: '#DC2626',
  },
  legendLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  gridContent: {
    gap: GRID_GAP,
    paddingBottom: 4,
  },
  gridRow: {
    flexDirection: 'row',
    gap: GRID_GAP,
  },
  cellSpacer: {
    flex: 1,
  },
  numberBox: {
    flex: 1,
    borderRadius: 7,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: 1,
  },
  numberBoxChecked: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  numberBoxUnchecked: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  numberBoxPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.95 }],
  },
  numberText: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  numberTextChecked: {
    color: '#14532D',
  },
  numberTextUnchecked: {
    color: '#991B1B',
  },
  crossOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
