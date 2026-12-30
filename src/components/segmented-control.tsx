import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { hapticTick } from '@/lib/haptics';
import { colors } from '@/lib/theme';

type SegmentedControlProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Sélecteur dont la pastille glisse d'un choix à l'autre
export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const [width, setWidth] = useState(0);
  const segmentWidth = width / options.length;
  const position = options.findIndex((option) => option.value === value) * segmentWidth;
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(position, { duration: 350, dampingRatio: 0.85 }) }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.track} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && <Animated.View style={[styles.thumb, { width: segmentWidth }, thumbStyle]} />}
        {options.map((option) => (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: option.value === value }}
            style={styles.segment}
            onPress={() => {
              if (option.value === value) return;
              hapticTick();
              onChange(option.value);
            }}>
            <Text style={styles.label}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 3, borderRadius: 22, backgroundColor: colors.track },
  track: { flexDirection: 'row' },
  thumb: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 19,
    backgroundColor: colors.card,
  },
  segment: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
});
