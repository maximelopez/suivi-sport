import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { colors } from '@/lib/theme';

type SheetProps = { isOpen: boolean; onClose: () => void; children: ReactNode };

// Panneau qui monte du bas de l'écran
export function Sheet({ isOpen, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const progress = useSharedValue(0);

  // Reste affiché le temps de l'animation de fermeture
  const [isMounted, setIsMounted] = useState(isOpen);
  if (isOpen && !isMounted) setIsMounted(true);

  useEffect(() => {
    if (!isMounted) return;
    if (isOpen) {
      progress.set(withTiming(1, { duration: 420, easing: Easing.bezier(0.22, 1, 0.36, 1) }));
    } else {
      progress.set(
        withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) scheduleOnRN(setIsMounted, false);
        })
      );
    }
  }, [isMounted, isOpen, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height * 0.6 }],
  }));

  return (
    <Modal visible={isMounted} transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable accessibilityLabel="Fermer" style={styles.fill} onPress={onClose} />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={styles.container}>
        <Animated.View style={[styles.panel, { paddingBottom: insets.bottom + 20 }, panelStyle]}>
          <View style={styles.handle} />
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  container: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    alignItems: 'center',
    gap: 18,
    paddingTop: 12,
    paddingHorizontal: 24,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: colors.card,
  },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.muted },
});
