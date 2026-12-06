import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import type { DiceFaceValue } from '../../constants/diceFaces';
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

function pickDifferentFace(exclude: DiceFaceValue): DiceFaceValue {
  const candidates: DiceFaceValue[] = [1, 2, 3, 4, 5, 6].filter(
    face => face !== exclude,
  ) as DiceFaceValue[];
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
  activeStep: SharedRollStep | null;
  sharedProgress: SharedValue<number>;
  sharedActiveSlot: SharedValue<0 | 1>;
  showLockControl: boolean;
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
  activeStep,
  sharedProgress,
  sharedActiveSlot,
  showLockControl: _showLockControl,
  onTapRoll,
  onToggleLock: _onToggleLock,
}: DicePanelProps) {
  // Initialize with current rollSessionId so newly added dice do not animate on mount
  const lastSessionRef = useRef(rollSessionId);
  const displayedRestingFaceRef = useRef<DiceFaceValue>(die.value);
  const rollStartFaceRef = useRef<DiceFaceValue>(die.value);
  const sequenceRef = useRef<DiceFaceValue[]>([]);
  const participatingSessionRef = useRef<number | null>(null);
  const animationModeRef = useRef(animationMode);
  animationModeRef.current = animationMode;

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

    const stepCount = ROLL_STEP_DURATIONS_BY_MODE[mode].length;
    participatingSessionRef.current = rollSessionId;
    const startFace = displayedRestingFaceRef.current;
    rollStartFaceRef.current = startFace;

    const steps: DiceFaceValue[] = [];
    let prevFace = startFace;

    if (mode === 'reduced') {
      // Face-only mode: cycle intermediate faces, then settle onto die.value at the end
      for (let i = 0; i < stepCount; i += 1) {
        const nextFace = pickDifferentFace(prevFace);
        steps.push(nextFace);
        prevFace = nextFace;
      }
      if (steps[steps.length - 1] === die.value) {
        steps[steps.length - 1] = pickDifferentFace(die.value);
      }
    } else {
      for (let i = 0; i < stepCount - 1; i += 1) {
        const nextFace = pickDifferentFace(prevFace);
        steps.push(nextFace);
        prevFace = nextFace;
      }

      if (prevFace === die.value && steps.length > 0) {
        steps[steps.length - 1] = pickDifferentFace(die.value);
      }

      steps.push(die.value);
    }

    sequenceRef.current = steps;
    displayedRestingFaceRef.current = die.value;
  }, [rollSessionId, die.isLocked, die.value]);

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
        isAnimatingDie={isSlidingThisDie}
        sharedProgress={sharedProgress}
        sharedActiveSlot={sharedActiveSlot}
        onTapRoll={onTapRoll}
      />

      {/* Lock button commented out for now
      {showLockControl ? (
        <Pressable
          onPress={() => onToggleLock(die.id)}
          disabled={isAnyRolling}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={die.isLocked ? 'Unlock die' : 'Lock die'}
          style={[
            styles.lockButton,
            die.isLocked && styles.lockButtonActive,
          ]}
        >
          <Text style={styles.lockGlyph}>{die.isLocked ? '🔒' : '🔓'}</Text>
        </Pressable>
      ) : null}
      */}
    </View>
  );
}

export const DicePanel = React.memo(DicePanelInner);

const styles = StyleSheet.create({
  panel: {
    position: 'relative',
    overflow: 'hidden',
  },
  lockButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  lockButtonActive: {
    backgroundColor: 'rgba(254, 243, 199, 0.92)',
  },
  lockGlyph: {
    fontSize: 14,
  },
});

