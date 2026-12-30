import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 196;
const STROKE = 20;
const RADIUS = (SIZE - STROKE - 4) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

type ProgressRingProps = { progress: number; children: ReactNode };

// Anneau qui se remplit en douceur, de 0 (vide) à 1 (complet)
export function ProgressRing({ progress, children }: ProgressRingProps) {
  const target = Math.min(1, Math.max(0, progress));
  const animated = useSharedValue(0);

  useEffect(() => {
    animated.set(withTiming(target, { duration: 900, easing: Easing.bezier(0.22, 1, 0.36, 1) }));
  }, [animated, target]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: LENGTH * (1 - animated.get()),
    // À zéro, le bout arrondi laisserait un point visible
    strokeOpacity: animated.get() < 0.005 ? 0 : 1,
  }));

  const circle = { cx: SIZE / 2, cy: SIZE / 2, r: RADIUS, strokeWidth: STROKE, fill: 'none' };

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE} style={styles.svg}>
        <Circle {...circle} stroke={colors.accentSoft} />
        <AnimatedCircle
          {...circle}
          stroke={colors.accentBright}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          animatedProps={animatedProps}
        />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  svg: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
});
