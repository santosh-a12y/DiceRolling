import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MAX_DICE_COUNT, MIN_DICE_COUNT } from '../constants/diceConfig';
import { getDiceFaceTheme } from '../constants/diceFaces';
import type { DiceItem, DiceRollAnimationMode } from '../types/dice';
import {
  playDiceSettleSound,
  stopDiceRollSound,
  triggerRollHaptic,
  triggerSettleHaptic,
} from '../utils/feedbackUtils';

function pickRandomAllowedValue(allowedValues: number[]): number {
  if (allowedValues.length === 0) {
    return 1;
  }
  const idx = Math.floor(Math.random() * allowedValues.length);
  return allowedValues[idx];
}

function createDiceItem(
  id: string,
  allowedValues: number[],
  initialValue?: number,
): DiceItem {
  const value = initialValue ?? pickRandomAllowedValue(allowedValues);
  return {
    id,
    value,
    backgroundColor: getDiceFaceTheme(value).backgroundColor,
    isRolling: false,
    isLocked: false,
  };
}

export function useDiceRoll(
  soundEnabled: boolean,
  animationMode: DiceRollAnimationMode = 'full',
  allowedValues: number[] = [1, 2, 3, 4, 5, 6],
) {
  const nextIdRef = useRef(2);
  const [dice, setDice] = useState<DiceItem[]>(() => [
    createDiceItem('die-1', allowedValues, allowedValues[0] ?? 1),
  ]);
  const [rollSessionId, setRollSessionId] = useState(0);

  const diceRef = useRef(dice);
  diceRef.current = dice;

  const activeRollingIdsRef = useRef<Set<string>>(new Set());
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const animationModeRef = useRef(animationMode);
  animationModeRef.current = animationMode;
  const allowedValuesRef = useRef(allowedValues);
  allowedValuesRef.current = allowedValues;

  // Normalize existing dice values if the allowed preset/custom range changes
  useEffect(() => {
    const allowedSet = new Set(allowedValues);
    setDice(prev => {
      let changed = false;
      const next = prev.map(item => {
        if (allowedSet.has(item.value)) {
          return item;
        }
        changed = true;
        const replacement = pickRandomAllowedValue(allowedValues);
        return {
          ...item,
          value: replacement,
          backgroundColor: getDiceFaceTheme(replacement).backgroundColor,
        };
      });
      return changed ? next : prev;
    });
  }, [allowedValues]);

  useEffect(() => {
    return () => {
      activeRollingIdsRef.current.clear();
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
      }
      if (noneTimerRef.current) {
        clearTimeout(noneTimerRef.current);
      }
      stopDiceRollSound();
    };
  }, []);

  const isAnyRolling = useMemo(
    () => dice.some(item => item.isRolling),
    [dice],
  );

  const total = useMemo(
    () => dice.reduce((sum, item) => sum + item.value, 0),
    [dice],
  );

  const rollDice = useCallback(() => {
    if (activeRollingIdsRef.current.size > 0) {
      return;
    }

    const unlockedIds = diceRef.current
      .filter(item => !item.isLocked)
      .map(item => item.id);

    if (unlockedIds.length === 0) {
      return;
    }

    activeRollingIdsRef.current = new Set(unlockedIds);

    // Play one consistent roll sound at start across all 3 animation modes
    if (soundEnabledRef.current) {
      playDiceSettleSound();
    }
    triggerRollHaptic();

    const pool = allowedValuesRef.current;
    setDice(prev =>
      prev.map(item => {
        if (item.isLocked) {
          return item;
        }
        const nextValue = pickRandomAllowedValue(pool);
        return {
          ...item,
          value: nextValue,
          backgroundColor: getDiceFaceTheme(nextValue).backgroundColor,
          isRolling: true,
        };
      }),
    );

    if (animationModeRef.current === 'none') {
      if (noneTimerRef.current) {
        clearTimeout(noneTimerRef.current);
      }
      noneTimerRef.current = setTimeout(() => {
        noneTimerRef.current = null;
        activeRollingIdsRef.current.clear();
        setDice(prev =>
          prev.map(item =>
            item.isRolling ? { ...item, isRolling: false } : item,
          ),
        );
        triggerSettleHaptic();
      }, 1000);
      return;
    }

    setRollSessionId(prev => prev + 1);

    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
    }
    safetyTimerRef.current = setTimeout(() => {
      if (activeRollingIdsRef.current.size > 0) {
        activeRollingIdsRef.current.clear();
        setDice(prev =>
          prev.map(item =>
            item.isRolling ? { ...item, isRolling: false } : item,
          ),
        );
      }
    }, 4500);
  }, []);

  const handleDieSettled = useCallback((id: string) => {
    activeRollingIdsRef.current.delete(id);

    if (activeRollingIdsRef.current.size === 0) {
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
      setDice(prev =>
        prev.map(item =>
          item.isRolling ? { ...item, isRolling: false } : item,
        ),
      );
      triggerSettleHaptic();
    }
  }, []);

  const addDice = useCallback(() => {
    if (activeRollingIdsRef.current.size > 0) {
      return;
    }
    setDice(prev => {
      if (prev.length >= MAX_DICE_COUNT) {
        return prev;
      }
      const id = `die-${nextIdRef.current}`;
      nextIdRef.current += 1;
      return [...prev, createDiceItem(id, allowedValuesRef.current)];
    });
  }, []);

  const removeDice = useCallback(() => {
    if (activeRollingIdsRef.current.size > 0) {
      return;
    }
    setDice(prev => {
      if (prev.length <= MIN_DICE_COUNT) {
        return prev;
      }
      const next = prev.slice(0, prev.length - 1);
      if (next.length <= 1) {
        return next.map(item =>
          item.isLocked ? { ...item, isLocked: false } : item,
        );
      }
      return next;
    });
  }, []);

  const toggleLock = useCallback((id: string) => {
    if (activeRollingIdsRef.current.size > 0) {
      return;
    }
    setDice(prev =>
      prev.map(item =>
        item.id === id ? { ...item, isLocked: !item.isLocked } : item,
      ),
    );
  }, []);

  const unlockAllDice = useCallback(() => {
    setDice(prev =>
      prev.some(item => item.isLocked)
        ? prev.map(item => (item.isLocked ? { ...item, isLocked: false } : item))
        : prev,
    );
  }, []);

  const resetDiceCount = useCallback(() => {
    if (activeRollingIdsRef.current.size > 0) {
      return;
    }
    nextIdRef.current = 2;
    setDice(prev => {
      const pool = allowedValuesRef.current;
      const firstVal = prev[0]?.value;
      const validFirst =
        firstVal !== undefined && pool.includes(firstVal)
          ? firstVal
          : pool[0] ?? 1;
      return [
        {
          ...createDiceItem('die-1', pool, validFirst),
          isLocked: false,
        },
      ];
    });
  }, []);

  return {
    dice,
    total,
    isAnyRolling,
    rollSessionId,
    rollDice,
    addDice,
    removeDice,
    resetDiceCount,
    toggleLock,
    unlockAllDice,
    handleDieSettled,
  };
}
