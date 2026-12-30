import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { createThemedStyles } from '@/lib/theme';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'primary', disabled, style }: ButtonProps) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    button: { minHeight: 48, paddingHorizontal: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    primary: { backgroundColor: colors.accent },
    outline: { borderWidth: 2, borderColor: colors.accent },
    danger: {},
    disabled: { opacity: 0.4 },
    pressed: { opacity: 0.7 },
    text: { fontSize: 15, fontWeight: '600' },
    primaryText: { color: colors.onAccent },
    outlineText: { color: colors.accent },
    dangerText: { color: colors.danger },
  })
);
