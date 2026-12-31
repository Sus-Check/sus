import { useSyncExternalStore } from 'react';
import { editionSetting, motionSetting } from './settings';

export function useEdition() {
  return useSyncExternalStore(
    editionSetting.subscribe,
    editionSetting.get,
    () => editionSetting.initial,
  );
}

export function useMotion() {
  return useSyncExternalStore(
    motionSetting.subscribe,
    motionSetting.get,
    () => motionSetting.initial,
  );
}
