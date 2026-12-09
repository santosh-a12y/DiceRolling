import React, { useCallback, useEffect, useRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';

const LOCK_ICON = require('../../assets/icons/lock.png');
const UNLOCK_ICON = require('../../assets/icons/unlock.png');
import type { SharedValue } from 'react-native-reanimated';
import type {
  DiceDisplayMode,
  DiceItem,
  DiceRollAnimationMode,
} from '../../types/dice';
import { DiceFaceCarousel } from './DiceFaceCarousel';

// Full uses 7 sliding steps; Reduced uses 4 in-place face flips before landing on the result
export const ROLL_STEP_DURATIONS_BY_MODE: Record<
  Exclude<DiceRollAnimationMode, 'none'>,
  number[]
> = {
  full: [220, 270, 330, 410, 510, 640, 820],
  reduced: [110, 130, 160, 200],
};

export interface SharedRollStep {
  sessionId: number;
  stepIndex: number;
  activeSlot: 0 | 1;
  stepCount: number;
  isSliding: boolean;
}

function pickDifferentFace(exclude: number, allowedValues: number[]): number {
  const candidates = allowedValues.filter(value => value !== exclude);
  if (candidates.length === 0) {
    return allowedValues[0] ?? 1;
  }
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

interface DicePanelProps {
  die: DiceItem;
  width: number;
  height: number;
  topSafePadding?: number;
  bottomSafePadding?: number;
  rollSessionId: number;
  isAnyRolling: boolean;
  displayMode: DiceDisplayMode;
  animationMode: DiceRollAnimationMode;
  allowedValues: number[];
  allowLock: boolean;
  activeStep: SharedRollStep | null;
  sharedProgress: SharedValue<number>;
  sharedActiveSlot: SharedValue<0 | 1>;
  onTapRoll: () => void;
  onToggleLock: (id: string) => void;
}

function DicePanelInner({
  die,
  width,
  height,
  topSafePadding = 0,
  bottomSafePadding = 0,
  rollSessionId,
  isAnyRolling,
  displayMode,
  animationMode,
  allowedValues,
  allowLock,
  activeStep,
  sharedProgress,
  sharedActiveSlot,
  onTapRoll,
  onToggleLock,
}: DicePanelProps) {
  // Initialize with current rollSessionId so newly added dice do not animate on mount
  const lastSessionRef = useRef(rollSessionId);
  const displayedRestingFaceRef = useRef<number>(die.value);
  const rollStartFaceRef = useRef<number>(die.value);
  const sequenceRef = useRef<number[]>([]);
  const participatingSessionRef = useRef<number | null>(null);
  const animationModeRef = useRef(animationMode);
  animationModeRef.current = animationMode;
  const allowedValuesRef = useRef(allowedValues);
  allowedValuesRef.current = allowedValues;

  if (
    activeStep === null &&
    rollSessionId === lastSessionRef.current &&
    !(isAnyRolling && animationMode === 'none')
  ) {
    displayedRestingFaceRef.current = die.value;
  }

  // Pre-compute this die's face sequence when a new roll session starts
  useEffect(() => {
    if (rollSessionId === 0 || rollSessionId === lastSessionRef.current) {
      return;
    }
    lastSessionRef.current = rollSessionId;

    const mode = animationModeRef.current;
    if (die.isLocked || mode === 'none') {
      participatingSessionRef.current = null;
      return;
    }

    const pool = allowedValuesRef.current;
    const stepCount = ROLL_STEP_DURATIONS_BY_MODE[mode].length;
    participatingSessionRef.current = rollSessionId;
    const startFace = displayedRestingFaceRef.current;
    rollStartFaceRef.current = startFace;

    const steps: number[] = [];
    let prevFace = startFace;

    if (mode === 'reduced') {
      // Face-only mode: cycle intermediate faces, then settle onto die.value at the end
      for (let i = 0; i < stepCount; i += 1) {
        const nextFace = pickDifferentFace(prevFace, pool);
        steps.push(nextFace);
        prevFace = nextFace;
      }
      if (steps[steps.length - 1] === die.value) {
        steps[steps.length - 1] = pickDifferentFace(die.value, pool);
      }
    } else {
      for (let i = 0; i < stepCount - 1; i += 1) {
        const nextFace = pickDifferentFace(prevFace, pool);
        steps.push(nextFace);
        prevFace = nextFace;
      }

      if (prevFace === die.value && steps.length > 0) {
        steps[steps.length - 1] = pickDifferentFace(die.value, pool);
      }

      steps.push(die.value);
    }

    sequenceRef.current = steps;
    displayedRestingFaceRef.current = die.value;
  }, [rollSessionId, die.isLocked, die.value]);

  const handleToggleLock = useCallback(() => {
    onToggleLock(die.id);
  }, [die.id, onToggleLock]);

  const isRollingThisDie =
    activeStep !== null &&
    !die.isLocked &&
    participatingSessionRef.current === activeStep.sessionId &&
    sequenceRef.current.length === activeStep.stepCount;

  const isSlidingThisDie = Boolean(isRollingThisDie && activeStep?.isSliding);

  let slotAFace = displayedRestingFaceRef.current;
  let slotBFace = displayedRestingFaceRef.current;

  if (isRollingThisDie && activeStep) {
    const { stepIndex, activeSlot, isSliding } = activeStep;
    if (isSliding) {
      const outgoingFace =
        stepIndex === 0
          ? rollStartFaceRef.current
          : sequenceRef.current[stepIndex - 1];
      const incomingFace = sequenceRef.current[stepIndex];

      if (activeSlot === 0) {
        slotAFace = outgoingFace;
        slotBFace = incomingFace;
      } else {
        slotAFace = incomingFace;
        slotBFace = outgoingFace;
      }
    } else {
      // Reduced animation: swap the face in place without horizontal sliding
      const currentStepFace = sequenceRef.current[stepIndex];
      slotAFace = currentStepFace;
      slotBFace = currentStepFace;
    }
  }

  const badgeSize = width < 110 ? 24 : 32;
  const iconSize = width < 110 ? 15 : 20;

  return (
    <View style={[styles.panel, { width, height }]}>
      <DiceFaceCarousel
        width={width}
        height={height}
        topSafePadding={topSafePadding}
        bottomSafePadding={bottomSafePadding}
        slotAFace={slotAFace}
        slotBFace={slotBFace}
        displayMode={displayMode}
        isRolling={isAnyRolling}
        allowLock={allowLock}
        isAnimatingDie={isSlidingThisDie}
        sharedProgress={sharedProgress}
        sharedActiveSlot={sharedActiveSlot}
        onTapRoll={onTapRoll}
        onToggleLock={handleToggleLock}
      />

      {allowLock && die.isLocked ? (
        <View pointerEvents="none" style={styles.lockedFrame} />
      ) : null}

      {allowLock ? (
        <View
          pointerEvents="none"
          style={[
            styles.lockButton,
            {
              top: topSafePadding + 8,
              width: badgeSize,
              height: badgeSize,
            },
          ]}
        >
          <Image
            source={die.isLocked ? LOCK_ICON : UNLOCK_ICON}
            style={{
              width: iconSize,
              height: iconSize,
              opacity: die.isLocked ? 1 : 0.75,
            }}
            resizeMode="contain"
          />
        </View>
      ) : null}
    </View>
  );
}

export const DicePanel = React.memo(DicePanelInner);

const styles = StyleSheet.create({
  panel: {
    position: 'relative',
    overflow: 'hidden',
  },
  lockedFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderColor: 'rgba(254, 243, 199, 0.9)',
    zIndex: 8,
  },
  lockButton: {
    position: 'absolute',
    right: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});

