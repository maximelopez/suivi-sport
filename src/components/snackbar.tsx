import { useEffect, useEffectEvent } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/components/tab-bar';
import { colors } from '@/lib/theme';

const DURATION = 5000;

type SnackbarProps = { message: string; action: string; onAction: () => void; onHide: () => void };

// Message temporaire au-dessus de la barre d'onglets, avec une action
export function Snackbar({ message, action, onAction, onHide }: SnackbarProps) {
  const insets = useSafeAreaInsets();
  const hide = useEffectEvent(onHide);

  useEffect(() => {
    const timer = setTimeout(() => hide(), DURATION);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View pointerEvents="box-none" style={[styles.container, { bottom: insets.bottom + TAB_BAR_SPACE - 10 }]}>
      <Animated.View
        entering={FadeInDown.duration(250)}
        exiting={FadeOutDown.duration(200)}
        accessibilityLiveRegion="polite"
        style={styles.bar}>
        <Text style={styles.message}>{message}</Text>
        <Pressable accessibilityRole="button" style={styles.button} onPress={onAction}>
          <Text style={styles.action}>{action}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  bar: {
    minHeight: 48,
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 4,
    borderRadius: 24,
    backgroundColor: colors.text,
  },
  message: { flexShrink: 1, fontSize: 15, color: colors.card },
  button: { minHeight: 48, paddingHorizontal: 16, justifyContent: 'center' },
  action: { fontSize: 15, fontWeight: '700', color: colors.accentOnDark },
});
