import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { colors } from '@/lib/theme';

type CardProps = { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> };

export function Card({ children, onPress, style }: CardProps) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;

  return (
    <PressableScale onPress={onPress} style={[styles.card, style]}>
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 18, backgroundColor: colors.card },
});
