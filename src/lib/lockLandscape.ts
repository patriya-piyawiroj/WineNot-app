import * as ScreenOrientation from 'expo-screen-orientation';

export function lockLandscape() {
  void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
}
