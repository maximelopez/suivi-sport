import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { colors } from '@/lib/theme';

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
// Au-delà de cette distance ou de cette vitesse, relâcher le panneau le ferme
const CLOSE_DISTANCE = 90;
const CLOSE_VELOCITY = 700;

type SheetProps = { isOpen: boolean; onClose: () => void; children: ReactNode };

// Panneau qui monte du bas de l'écran. On le ferme en touchant à côté ou en le tirant vers le bas.
export function Sheet({ isOpen, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const progress = useSharedValue(0);
  const drag = useSharedValue(0);
  // Suit la hauteur du contenu en douceur quand il change. 0 : pas encore mesurée.
  const contentHeight = useSharedValue(0);
  const isKeyboardOpen = useIsKeyboardOpen();

  // Reste affiché le temps de l'animation de fermeture
  const [isMounted, setIsMounted] = useState(isOpen);
  if (isOpen && !isMounted) setIsMounted(true);

  useEffect(() => {
    if (!isMounted) return;
    if (isOpen) {
      drag.set(0);
      progress.set(withTiming(1, { duration: 420, easing: EASE_OUT }));
    } else {
      progress.set(
        withTiming(0, { duration: 220, easing: Easing.in(Easing.quad) }, (finished) => {
          if (!finished) return;
          contentHeight.set(0);
          scheduleOnRN(setIsMounted, false);
        })
      );
    }
  }, [contentHeight, drag, isMounted, isOpen, progress]);

  const pan = usePanGesture({
    activeOffsetY: 6,
    onUpdate: (event) => {
      'worklet';
      drag.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      'worklet';
      if (event.translationY > CLOSE_DISTANCE || event.velocityY > CLOSE_VELOCITY) {
        scheduleOnRN(onClose);
      } else {
        drag.set(withSpring(0, { duration: 350, dampingRatio: 0.85 }));
      }
    },
  });

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.get() * (1 - Math.min(1, drag.get() / height)),
  }));
  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.get()) * height * 0.6 + drag.get() }],
  }));
  const contentStyle = useAnimatedStyle(() => ({ height: contentHeight.get() }));

  return (
    <Modal visible={isMounted} transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      {/* Sur Android, une fenêtre a besoin de son propre conteneur pour les gestes */}
      <GestureHandlerRootView style={styles.fill}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
          <Pressable accessibilityLabel="Fermer" style={styles.fill} onPress={onClose} />
        </Animated.View>
        <KeyboardAvoidingView
          behavior="padding"
          pointerEvents="box-none"
          style={[styles.container, { marginTop: insets.top + 8 }]}>
          <Animated.View
            style={[styles.panel, { paddingBottom: isKeyboardOpen ? 12 : insets.bottom + 20 }, panelStyle]}>
            <View style={styles.handle} />
            <Animated.View style={[styles.clip, contentStyle]}>
              {/* Défile seulement s'il manque de place, avec le clavier ouvert par exemple */}
              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.content}
                onContentSizeChange={(_width, newHeight) => {
                  const isFirst = contentHeight.get() === 0;
                  contentHeight.set(isFirst ? newHeight : withTiming(newHeight, { duration: 320, easing: EASE_OUT }));
                }}>
                {children}
              </ScrollView>
            </Animated.View>
            {/* Zone à tirer : la poignée et le titre. Le reste garde ses propres gestes. */}
            <GestureDetector gesture={pan}>
              <View style={styles.dragArea} />
            </GestureDetector>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

function useIsKeyboardOpen() {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', () => setIsOpen(true)),
      Keyboard.addListener('keyboardDidHide', () => setIsOpen(false)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);
  return isOpen;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  container: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    flexShrink: 1,
    alignItems: 'center',
    gap: 18,
    paddingTop: 12,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: colors.card,
  },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.muted },
  clip: { flexShrink: 1, alignSelf: 'stretch', overflow: 'hidden' },
  content: { alignItems: 'center', gap: 18, paddingHorizontal: 24 },
  dragArea: { position: 'absolute', top: 0, left: 0, right: 0, height: 64 },
});
