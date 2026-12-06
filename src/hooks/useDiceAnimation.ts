import { useEffect } from 'react';
import {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ANIMATION_SPEED_MS } from '../constants/diceConfig';
import type { DiceAnimationSpeed, DiceAnimationStyle } from '../types/dice';

interface UseDiceAnimationParams {
  rollTrigger: number;
  isLocked: boolean;
  index: number;
  animationStyle: DiceAnimationStyle;
  animationSpeed: DiceAnimationSpeed;
  maxScatter: number;
}

export function useDiceAnimation({
  rollTrigger,
  isLocked,
  index,
  animationStyle,
  animationSpeed,
  maxScatter,
}: UseDiceAnimationParams) {
  const progress = useSharedValue(1);
  const bounceScale = useSharedValue(1);
  const rotXTotal = useSharedValue(0);
  const rotYTotal = useSharedValue(0);
  const rotZTotal = useSharedValue(0);
  const scatterX = useSharedValue(0);
  const scatterY = useSharedValue(0);

  useEffect(() => {
    if (rollTrigger === 0 || isLocked || animationStyle === 'none') {
      progress.value = 1;
      bounceScale.value = 1;
      return;
    }

    const baseDuration = ANIMATION_SPEED_MS[animationSpeed];
    const perDieOffset = (index % 5) * 32;
    const duration = baseDuration + perDieOffset;
    const staggerDelay = Math.min((index % 6) * 14, 70);

    // Deterministic-feeling random direction per roll
    const dirX = Math.random() > 0.5 ? 1 : -1;
    const dirY = Math.random() > 0.5 ? 1 : -1;
    const dirZ = Math.random() > 0.5 ? 1 : -1;

    if (animationStyle === 'tumble') {
      rotXTotal.value = dirX * (360 + Math.floor(Math.random() * 2) * 360);
      rotYTotal.value = dirY * (360 + Math.floor(Math.random() * 2) * 360);
      rotZTotal.value = dirZ * (180 + Math.floor(Math.random() * 2) * 180);
      scatterX.value = (Math.random() * 2 - 1) * maxScatter;
      scatterY.value = (Math.random() * 2 - 1) * maxScatter;
    } else {
      // 'spin' style: crisp axial spin with lighter scatter
      rotXTotal.value = dirX * 360;
      rotYTotal.value = dirY * 360;
      rotZTotal.value = dirZ * 360;
      scatterX.value = (Math.random() * 2 - 1) * (maxScatter * 0.4);
      scatterY.value = (Math.random() * 2 - 1) * (maxScatter * 0.4);
    }

    progress.value = 0;
    progress.value = withDelay(
      staggerDelay,
      withTiming(1, {
        duration: Math.round(duration * 0.82),
        easing: Easing.out(Easing.cubic),
      }),
    );

    // Lift into the air, land with a natural bounce, and settle
    bounceScale.value = 1;
    bounceScale.value = withDelay(
      staggerDelay,
      withSequence(
        withTiming(1.2, {
          duration: Math.round(duration * 0.35),
          easing: Easing.out(Easing.quad),
        }),
        withTiming(0.93, {
          duration: Math.round(duration * 0.35),
          easing: Easing.in(Easing.quad),
        }),
        withTiming(1.04, {
          duration: Math.round(duration * 0.16),
          easing: Easing.out(Easing.quad),
        }),
        withTiming(1, {
          duration: Math.round(duration * 0.14),
          easing: Easing.inOut(Easing.quad),
        }),
      ),
    );
  }, [
    rollTrigger,
    isLocked,
    index,
    animationStyle,
    animationSpeed,
    maxScatter,
    progress,
    bounceScale,
    rotXTotal,
    rotYTotal,
    rotZTotal,
    scatterX,
    scatterY,
  ]);

  useEffect(() => {
    return () => {
      cancelAnimation(progress);
      cancelAnimation(bounceScale);
    };
  }, [progress, bounceScale]);

  const dieAnimatedStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const rx = interpolate(p, [0, 1], [0, rotXTotal.value]);
    const ry = interpolate(p, [0, 1], [0, rotYTotal.value]);
    const rz = interpolate(p, [0, 1], [0, rotZTotal.value]);

    // Parabolic scatter arc that returns cleanly to grid position at p=1
    const arc = Math.sin(p * Math.PI);
    const tx = scatterX.value * arc;
    const ty = scatterY.value * arc - arc * 12;

    return {
      transform: [
        { perspective: 800 },
        { translateX: tx },
        { translateY: ty },
        { scale: bounceScale.value },
        { rotateX: `${rx}deg` },
        { rotateY: `${ry}deg` },
        { rotateZ: `${rz}deg` },
      ],
    };
  });

  const shadowAnimatedStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const arc = Math.sin(p * Math.PI);
    const tx = scatterX.value * arc;
    const ty = scatterY.value * arc * 0.5;
    const shadowScale = interpolate(arc, [0, 1], [1, 1.18]);
    const shadowOpacity = interpolate(arc, [0, 1], [0.22, 0.1]);

    return {
      opacity: shadowOpacity,
      transform: [
        { translateX: tx },
        { translateY: ty },
        { scale: shadowScale },
      ],
    };
  });

  return { dieAnimatedStyle, shadowAnimatedStyle };
}
