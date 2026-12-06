import { useEffect, useRef } from 'react';
import { NativeEventEmitter, NativeModules } from 'react-native';

interface UseShakeDetectionParams {
  enabled: boolean;
  onShake: () => void;
}

export function useShakeDetection({
  enabled,
  onShake,
}: UseShakeDetectionParams) {
  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  useEffect(() => {
    const module = NativeModules.DiceFeedbackModule;
    if (!enabled || !module) {
      return;
    }

    const emitter = new NativeEventEmitter(module);
    const subscription = emitter.addListener('onDiceShake', () => {
      onShakeRef.current();
    });

    module.startShakeDetection?.();

    return () => {
      subscription.remove();
      module.stopShakeDetection?.();
    };
  }, [enabled]);
}

