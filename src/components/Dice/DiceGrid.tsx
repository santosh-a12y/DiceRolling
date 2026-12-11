import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Easing,
  cancelAnimation,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type {
  DiceDisplayMode,
  DiceGridMode,
  DiceItem,
  DiceRollAnimationMode,
} from '../../types/dice';
import {
  getMultiPanelDimensions,
  getMultiPanelGridShape,
} from '../../utils/diceUtils';
import { triggerFaceChangeHaptic } from '../../utils/feedbackUtils';
import {
  DicePanel,
  ROLL_STEP_DURATIONS_BY_MODE,
  type SharedRollStep,
} from './DicePanel';

interface DiceGridProps {
  dice: DiceItem[];
  width: number;
  height: number;
  topInset: number;
  bottomInset: number;
  gridMode: DiceGridMode;
  displayMode: DiceDisplayMode;
  animationMode: DiceRollAnimationMode;
  allowedValues: number[];
  allowLock: boolean;
  rollSessionId: number;
  isAnyRolling: boolean;
  onDieSettled: (id: string) => void;
  onTapRoll: () => void;
  onToggleLock: (id: string) => void;
}

export function DiceGrid({
  dice,
  width,
  height,
  topInset,
  bottomInset,
  gridMode,
  displayMode,
  animationMode,
  allowedValues,
  allowLock,
  rollSessionId,
  isAnyRolling,
  onDieSettled,
  onTapRoll,
  onToggleLock,
}: DiceGridProps) {
  const showLockControl = allowLock && dice.length > 1;
  const { cols, rows } = getMultiPanelGridShape(
    dice.length,
    width,
    height,
    gridMode,
  );

  const sharedProgress = useSharedValue(0);
  const sharedActiveSlot = useSharedValue<0 | 1>(0);
  const [activeStep, setActiveStep] = useState<SharedRollStep | null>(null);

  const lastSessionRef = useRef(rollSessionId);
  const jsActiveSlotRef = useRef<0 | 1>(0);
  const activeSessionRef = useRef<number | null>(null);
  const participatingIdsRef = useRef<string[]>([]);
  const sessionDurationsRef = useRef<number[]>(ROLL_STEP_DURATIONS_BY_MODE.full);
  const reducedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationModeRef = useRef(animationMode);
  animationModeRef.current = animationMode;
  const diceRef = useRef(dice);
  diceRef.current = dice;
  const onDieSettledRef = useRef(onDieSettled);
  onDieSettledRef.current = onDieSettled;

  useEffect(() => {
    return () => {
      activeSessionRef.current = null;
      if (reducedTimerRef.current) {
        clearTimeout(reducedTimerRef.current);
      }
      cancelAnimation(sharedProgress);
    };
  }, [sharedProgress]);

  useEffect(() => {
    if (rollSessionId === 0 || rollSessionId === lastSessionRef.current) {
      return;
    }
    lastSessionRef.current = rollSessionId;

    const unlockedIds = diceRef.current
      .filter(item => !item.isLocked)
      .map(item => item.id);

    if (unlockedIds.length === 0) {
      return;
    }

    const mode = animationModeRef.current;
    if (mode === 'none') {
      unlockedIds.forEach(id => onDieSettledRef.current(id));
      return;
    }

    const durations = ROLL_STEP_DURATIONS_BY_MODE[mode];
    const isSliding = mode === 'full';
    sessionDurationsRef.current = durations;
    participatingIdsRef.current = unlockedIds;
    activeSessionRef.current = rollSessionId;
    triggerFaceChangeHaptic();
    setActiveStep({
      sessionId: rollSessionId,
      stepIndex: 0,
      activeSlot: jsActiveSlotRef.current,
      stepCount: durations.length,
      isSliding,
    });
  }, [rollSessionId]);

  const advanceStep = useCallback(
    (sessionId: number, completedStepIndex: number, wasSliding: boolean) => {
      if (activeSessionRef.current !== sessionId) {
        return;
      }

      if (wasSliding) {
        jsActiveSlotRef.current = jsActiveSlotRef.current === 0 ? 1 : 0;
      }

      const durations = sessionDurationsRef.current;
      const nextStepIndex = completedStepIndex + 1;
      if (nextStepIndex >= durations.length) {
        activeSessionRef.current = null;
        setActiveStep(null);
        const settledIds = participatingIdsRef.current;
        participatingIdsRef.current = [];
        settledIds.forEach(id => onDieSettledRef.current(id));
        return;
      }

      triggerFaceChangeHaptic();
      setActiveStep({
        sessionId,
        stepIndex: nextStepIndex,
        activeSlot: jsActiveSlotRef.current,
        stepCount: durations.length,
        isSliding: wasSliding,
      });
    },
    [],
  );

  // Single UI-thread slide (Full) or synchronized face-flip timer (Reduced)
  useEffect(() => {
    if (!activeStep) {
      return;
    }

    const { sessionId, stepIndex, isSliding } = activeStep;
    const durations = sessionDurationsRef.current;
    const durationMs = durations[stepIndex];

    if (!isSliding) {
      if (reducedTimerRef.current) {
        clearTimeout(reducedTimerRef.current);
      }
      reducedTimerRef.current = setTimeout(() => {
        reducedTimerRef.current = null;
        advanceStep(sessionId, stepIndex, false);
      }, durationMs);
      return () => {
        if (reducedTimerRef.current) {
          clearTimeout(reducedTimerRef.current);
          reducedTimerRef.current = null;
        }
      };
    }

    const isFinalStep = stepIndex === durations.length - 1;

    sharedProgress.value = 0;
    sharedProgress.value = withTiming(
      1,
      {
        duration: durationMs,
        easing: isFinalStep ? Easing.out(Easing.cubic) : Easing.linear,
      },
      finished => {
        if (finished) {
          sharedActiveSlot.value = sharedActiveSlot.value === 0 ? 1 : 0;
          sharedProgress.value = 0;
          scheduleOnRN(advanceStep, sessionId, stepIndex, true);
        }
      },
    );
  }, [activeStep, sharedProgress, sharedActiveSlot, advanceStep]);

  useEffect(() => {
    if (!isAnyRolling && activeStep !== null) {
      activeSessionRef.current = null;
      if (reducedTimerRef.current) {
        clearTimeout(reducedTimerRef.current);
        reducedTimerRef.current = null;
      }
      cancelAnimation(sharedProgress);
      sharedProgress.value = 0;
      setActiveStep(null);
      participatingIdsRef.current = [];
    }
  }, [isAnyRolling, activeStep, sharedProgress]);

  return (
    <View style={[styles.grid, { width, height }]}>
      {Array.from({ length: rows }, (_, rowIndex) => {
        const startIndex = rowIndex * cols;
        const rowDice = dice.slice(startIndex, startIndex + cols);
        const isTopRow = rowIndex === 0;
        const isBottomRow = rowIndex === rows - 1;
        const rowHeight = getMultiPanelDimensions(
          dice.length,
          startIndex,
          width,
          height,
          topInset,
          bottomInset,
          gridMode,
        ).height;

        return (
          <View
            key={`row-${rowIndex}`}
            style={[styles.row, { width, height: rowHeight }]}
          >
            {rowDice.map((die, colIndex) => {
              const index = startIndex + colIndex;
              const panelSize = getMultiPanelDimensions(
                dice.length,
                index,
                width,
                height,
                topInset,
                bottomInset,
                gridMode,
              );

              return (
                <DicePanel
                  key={die.id}
                  die={die}
                  width={panelSize.width}
                  height={panelSize.height}
                  topSafePadding={isTopRow ? topInset : 0}
                  bottomSafePadding={isBottomRow ? bottomInset : 0}
                  rollSessionId={rollSessionId}
                  isAnyRolling={isAnyRolling}
                  displayMode={displayMode}
                  animationMode={animationMode}
                  allowedValues={allowedValues}
                  allowLock={showLockControl}
                  activeStep={activeStep}
                  sharedProgress={sharedProgress}
                  sharedActiveSlot={sharedActiveSlot}
                  onTapRoll={onTapRoll}
                  onToggleLock={onToggleLock}
                />
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'column',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
});
