import { useCallback, useEffect, useRef, useState } from 'react';
import type { DiceFaceValue } from '../components/Dice/DiceFace';
import type { RollStepRequest } from '../components/Dice/DiceFaceCarousel';
import { rollDieValue } from '../utils/diceUtils';
import {
  playDiceRollSound,
  playDiceSettleSound,
  stopDiceRollSound,
  triggerRollHaptic,
  triggerSettleHaptic,
} from '../utils/feedbackUtils';

const STEP_DURATIONS_MS = [220, 270, 330, 410, 510, 640, 820];

function pickDifferentFace(exclude: DiceFaceValue): DiceFaceValue {
  const candidates: DiceFaceValue[] = [1, 2, 3, 4, 5, 6].filter(
    face => face !== exclude,
  ) as DiceFaceValue[];
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

export function useSingleDiceRoll(soundEnabled: boolean) {
  const [currentValue, setCurrentValue] = useState<DiceFaceValue>(1);
  const [isRolling, setIsRolling] = useState(false);
  const [rollStep, setRollStep] = useState<RollStepRequest | null>(null);

  const isRollingRef = useRef(false);
  const queueRef = useRef<Array<{ face: DiceFaceValue; durationMs: number }>>(
    [],
  );
  const finalResultRef = useRef<DiceFaceValue>(1);
  const stepCounterRef = useRef(0);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    return () => {
      queueRef.current = [];
      isRollingRef.current = false;
      stopDiceRollSound();
    };
  }, []);

  const advanceNextStep = useCallback(() => {
    const next = queueRef.current.shift();
    if (!next) {
      isRollingRef.current = false;
      setIsRolling(false);
      setCurrentValue(finalResultRef.current);
      setRollStep(null);
      if (soundEnabledRef.current) {
        playDiceSettleSound();
      }
      triggerSettleHaptic();
      return;
    }

    stepCounterRef.current += 1;
    setRollStep({
      id: stepCounterRef.current,
      targetFace: next.face,
      durationMs: next.durationMs,
      isFinalStep: queueRef.current.length === 0,
    });
  }, []);

  const roll = useCallback(() => {
    if (isRollingRef.current) {
      return;
    }

    const finalResult = rollDieValue(1, 6) as DiceFaceValue;
    finalResultRef.current = finalResult;

    const steps: Array<{ face: DiceFaceValue; durationMs: number }> = [];
    let prevFace = currentValue;

    for (let i = 0; i < STEP_DURATIONS_MS.length - 1; i += 1) {
      const nextFace = pickDifferentFace(prevFace);
      steps.push({ face: nextFace, durationMs: STEP_DURATIONS_MS[i] });
      prevFace = nextFace;
    }

    // Ensure the final step slides smoothly into the generated result
    if (prevFace === finalResult) {
      const bridgeFace = pickDifferentFace(finalResult);
      steps[steps.length - 1] = {
        face: bridgeFace,
        durationMs: STEP_DURATIONS_MS[STEP_DURATIONS_MS.length - 2],
      };
    }

    steps.push({
      face: finalResult,
      durationMs: STEP_DURATIONS_MS[STEP_DURATIONS_MS.length - 1],
    });

    queueRef.current = steps;
    isRollingRef.current = true;
    setIsRolling(true);

    if (soundEnabledRef.current) {
      playDiceRollSound();
    }
    triggerRollHaptic();

    advanceNextStep();
  }, [currentValue, advanceNextStep]);

  return {
    currentValue,
    isRolling,
    rollStep,
    roll,
    handleStepComplete: advanceNextStep,
  };
}

