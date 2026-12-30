import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { createThemedStyles } from '@/lib/theme';

type CardProps = { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> };

export function Card({ children, onPress, style }: CardProps) {
  const styles = useStyles();

  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}
      onPress={onPress}>
      {children}
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: { padding: 16, borderRadius: 16, backgroundColor: colors.card },
    pressed: { opacity: 0.7 },
  })
);
