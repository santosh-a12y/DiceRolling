import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { DiceState, TableTheme } from '../types/dice';

interface DiceResultProps {
  dice: DiceState[];
  total: number;
  isRolling: boolean;
  theme: TableTheme;
}

export function DiceResult({ dice, total, isRolling, theme }: DiceResultProps) {
  const showBreakdown = dice.length > 1;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.totalCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.surfaceBorder,
          },
        ]}
      >
        <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>
          TOTAL
        </Text>
        <Text style={[styles.totalValue, { color: theme.textPrimary }]}>
          {isRolling ? '—' : total}
        </Text>
      </View>

      {showBreakdown ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.breakdownRow}
          style={styles.breakdownScroll}
        >
          {dice.map((die, idx) => (
            <View
              key={die.id}
              style={[
                styles.chip,
                {
                  backgroundColor: theme.surface,
                  borderColor: die.isLocked ? '#F59E0B' : theme.surfaceBorder,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: theme.textPrimary }]}>
                #{idx + 1}: {isRolling && !die.isLocked ? '?' : die.value}
              </Text>
            </View>
          ))}
        </ScrollView>
      ) : null}

      <Text style={[styles.hint, { color: theme.textSecondary }]}>
        {isRolling
          ? 'Rolling...'
          : 'Tap a die to lock • Tap arena or Roll to roll'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 8,
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  totalValue: {
    fontSize: 30,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  breakdownScroll: {
    maxHeight: 34,
    width: '100%',
  },
  breakdownRow: {
    paddingHorizontal: 8,
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  hint: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.85,
  },
});

