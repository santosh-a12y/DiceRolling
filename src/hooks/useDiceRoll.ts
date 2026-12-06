import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MAX_DICE_COUNT, MIN_DICE_COUNT } from '../constants/diceConfig';
import { DICE_FACE_THEMES, type DiceFaceValue } from '../constants/diceFaces';
import type { DiceItem, DiceRollAnimationMode } from '../types/dice';
import { rollDieValue } from '../utils/diceUtils';
import {
  playDiceSettleSound,
  stopDiceRollSound,
  triggerRollHaptic,
  triggerSettleHaptic,
} from '../utils/feedbackUtils';

function createDiceItem(id: string, initialValue?: DiceFaceValue): DiceItem {
  const value = initialValue ?? (rollDieValue(1, 6) as DiceFaceValue);
  return {
    id,
    value,
    backgroundColor: DICE_FACE_THEMES[value].backgroundColor,
    isRolling: false,
    isLocked: false,
  };
}

export function useDiceRoll(
  soundEnabled: boolean,
  animationMode: DiceRollAnimationMode = 'full',
) {
  const nextIdRef = useRef(2);
  const [dice, setDice] = useState<DiceItem[]>(() => [
    createDiceItem('die-1', 1),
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

    setDice(prev =>
      prev.map(item => {
        if (item.isLocked) {
          return item;
        }
        const nextValue = rollDieValue(1, 6) as DiceFaceValue;
        return {
          ...item,
          value: nextValue,
          backgroundColor: DICE_FACE_THEMES[nextValue].backgroundColor,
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
      return [...prev, createDiceItem(id)];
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
      return prev.slice(0, prev.length - 1);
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

  const resetDiceCount = useCallback(() => {
    if (activeRollingIdsRef.current.size > 0) {
      return;
    }
    nextIdRef.current = 2;
    setDice(prev => [
      {
        ...createDiceItem('die-1', prev[0]?.value ?? 1),
        isLocked: false,
      },
    ]);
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
    handleDieSettled,
  };
}
