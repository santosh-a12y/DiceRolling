import { NativeModules, Platform, Vibration } from 'react-native';

interface DiceFeedbackNativeModule {
  startShakeDetection?: () => void;
  stopShakeDetection?: () => void;
  playRollSound?: () => void;
  playSettleSound?: () => void;
  stopRollSound?: () => void;
  triggerImpact?: (style: 'light' | 'medium' | 'heavy') => void;
}

const nativeFeedback: DiceFeedbackNativeModule | undefined =
  NativeModules.DiceFeedbackModule;

export function playDiceRollSound(): void {
  nativeFeedback?.playRollSound?.();
}

export function playDiceSettleSound(): void {
  nativeFeedback?.playSettleSound?.();
}

export function stopDiceRollSound(): void {
  nativeFeedback?.stopRollSound?.();
}

export function triggerRollHaptic(): void {
  if (Platform.OS === 'ios' && nativeFeedback?.triggerImpact) {
    nativeFeedback.triggerImpact('medium');
    return;
  }
  Vibration.vibrate(25);
}

let lastFaceHapticMs = 0;

export function triggerFaceChangeHaptic(): void {
  const now = Date.now();
  if (now - lastFaceHapticMs < 55) {
    return;
  }
  lastFaceHapticMs = now;

  if (Platform.OS === 'ios' && nativeFeedback?.triggerImpact) {
    nativeFeedback.triggerImpact('medium');
    return;
  }
  Vibration.vibrate(18);
}

export function triggerSettleHaptic(): void {
  if (Platform.OS === 'ios' && nativeFeedback?.triggerImpact) {
    nativeFeedback.triggerImpact('light');
    return;
  }
  Vibration.vibrate(15);
}

