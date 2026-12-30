import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { hapticTick } from '@/lib/haptics';
import { colors } from '@/lib/theme';

type StepperProps = {
  children: ReactNode;
  onChange: (direction: 1 | -1) => void;
  decreaseLabel: string;
  increaseLabel: string;
};

// Une valeur entourée des boutons − et +
export function Stepper({ children, onChange, decreaseLabel, increaseLabel }: StepperProps) {
  function change(direction: 1 | -1) {
    hapticTick();
    onChange(direction);
  }

  return (
    <View style={styles.row}>
      <PressableScale accessibilityLabel={decreaseLabel} onPress={() => change(-1)} style={styles.button}>
        <SymbolView
          name={{ ios: 'minus', android: 'remove', web: 'remove' }}
          size={26}
          tintColor={colors.accent}
        />
      </PressableScale>
      {children}
      <PressableScale accessibilityLabel={increaseLabel} onPress={() => change(1)} style={styles.button}>
        <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={26} tintColor={colors.accent} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
});
