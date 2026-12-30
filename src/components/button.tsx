import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text } from 'react-native';
import Animated, { LayoutAnimationConfig, ZoomIn } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';
import { colors } from '@/lib/theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'soft';
  hasCheck?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, variant = 'primary', hasCheck, disabled }: ButtonProps) {
  const color = variant === 'primary' ? colors.onAccent : hasCheck ? colors.text : colors.accent;

  return (
    <PressableScale
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={[styles.button, styles[variant], disabled && styles.disabled]}>
      <LayoutAnimationConfig skipEntering>
        {hasCheck && (
          <Animated.View entering={ZoomIn.springify().damping(14)}>
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={22}
              tintColor={color}
            />
          </Animated.View>
        )}
      </LayoutAnimationConfig>
      <Text style={[styles.text, { color }]}>{title}</Text>
    </PressableScale>
  );
}

type TextButtonProps = { title: string; onPress: () => void; color?: string };

export function TextButton({ title, onPress, color = colors.textSecondary }: TextButtonProps) {
  return (
    <PressableScale onPress={onPress} style={styles.textButton}>
      <Text style={[styles.textButtonLabel, { color }]}>{title}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    minHeight: 56,
    paddingHorizontal: 20,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primary: { backgroundColor: colors.accent },
  soft: { backgroundColor: colors.accentSoft },
  disabled: { opacity: 0.4 },
  text: { fontSize: 17, fontWeight: '600' },
  textButton: { minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  textButtonLabel: { fontSize: 16, fontWeight: '600' },
});
