import { requireOptionalNativeModule } from 'expo';
import { OrientationLock } from 'expo-screen-orientation/build/ScreenOrientation.types';

export function lockLandscape() {
  const native = requireOptionalNativeModule<{
    lockAsync(orientationLock: OrientationLock): Promise<void>;
  }>('ExpoScreenOrientation');
  if (!native) return;
  void native.lockAsync(OrientationLock.LANDSCAPE).catch(() => {});
}
