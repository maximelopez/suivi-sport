import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/lib/theme';

const HEIGHT = 64;
const PADDING = 6;
// Sur Android, la barre est plus près des boutons du téléphone pour laisser plus de place au contenu
const MARGIN = Platform.OS === 'android' ? 8 : 14;

// Place à laisser en bas des écrans pour que la barre ne cache rien
export const TAB_BAR_SPACE = HEIGHT + MARGIN + 24;

// Barre d'onglets flottante
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const tabWidth = width / state.routes.length;
  const position = state.index * tabWidth;

  // La pastille glisse d'un onglet à l'autre, comme celle de Mois / Année
  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(position, { duration: 350, dampingRatio: 0.85 }) }],
  }));

  return (
    <View pointerEvents="box-none" style={[styles.container, { bottom: insets.bottom + MARGIN }]}>
      <View
        style={styles.bar}
        accessibilityRole="tablist"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width - 2 * PADDING)}>
        {width > 0 && <Animated.View style={[styles.pill, { width: tabWidth }, pillStyle]} />}
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const color = isFocused ? colors.accent : colors.textSecondary;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={options.title}
              accessibilityState={{ selected: isFocused }}
              style={styles.tab}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!isFocused && !event.defaultPrevented) navigateToTab(route.key);
              }}>
              {options.tabBarIcon?.({ focused: isFocused, color, size: 24 })}
              <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.label, { color }]}>
                {options.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    width: '100%',
    maxWidth: 480,
    height: HEIGHT,
    padding: PADDING,
    borderRadius: HEIGHT / 2,
    flexDirection: 'row',
    backgroundColor: colors.card,
    boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  pill: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: 26,
    backgroundColor: colors.accentSoft,
  },
  label: { fontSize: 11, fontWeight: '600' },
});
