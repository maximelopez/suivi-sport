import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/lib/theme';

const HEIGHT = 64;
// Sur Android, la barre est plus près des boutons du téléphone pour laisser plus de place au contenu
const MARGIN = Platform.OS === 'android' ? 8 : 14;

// Place à laisser en bas des écrans pour que la barre ne cache rien
export const TAB_BAR_SPACE = HEIGHT + MARGIN + 24;

// Barre d'onglets flottante
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.container, { bottom: insets.bottom + MARGIN }]}>
      <View style={styles.bar} accessibilityRole="tablist">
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
              {isFocused && <View style={styles.focused} />}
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
    padding: 6,
    borderRadius: HEIGHT / 2,
    flexDirection: 'row',
    backgroundColor: colors.card,
    boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  focused: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 26,
    backgroundColor: colors.accentSoft,
  },
  label: { fontSize: 11, fontWeight: '600' },
});
