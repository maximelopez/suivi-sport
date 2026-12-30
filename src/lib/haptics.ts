import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

function ignoreErrors(promise: Promise<void>) {
  promise.catch(() => {});
}

// Vibration de réussite : une séance ou un poids vient d'être enregistré
export function hapticSuccess() {
  ignoreErrors(
    Platform.OS === 'android'
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm)
      : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  );
}

// Petit cran : choix d'un jour, boutons + et −
export function hapticTick() {
  ignoreErrors(
    Platform.OS === 'android'
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Segment_Tick)
      : Haptics.selectionAsync()
  );
}
