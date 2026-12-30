import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { formatShortDate } from '@/lib/date';
import { colors } from '@/lib/theme';
import { getPathLength, getWeightPoints, toPath } from '@/lib/weight';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const HEIGHT = 190;
const TOP = 12;
const BOTTOM = 162;
const LABELS_WIDTH = 38;

// Échelle en kilos entiers, avec 4 lignes : elle part juste en dessous du poids le plus bas
function getScale(values: number[]) {
  const min = Math.floor(Math.min(...values));
  const step = Math.max(1, Math.ceil((Math.max(...values) - min) / 3));
  return { min, max: min + step * 3, ticks: [0, 1, 2, 3].map((i) => min + i * step) };
}

export function WeightChart({ weights, dates }: { weights: Record<string, number>; dates: string[] }) {
  const [width, setWidth] = useState(0);

  return (
    <View style={styles.container} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && <Chart weights={weights} dates={dates} width={width} />}
    </View>
  );
}

type ChartProps = { weights: Record<string, number>; dates: string[]; width: number };

function Chart({ weights, dates, width }: ChartProps) {
  const scale = getScale(dates.map((date) => weights[date]));
  const plotWidth = width - LABELS_WIDTH;
  // On garde un peu de place à droite pour le dernier point
  const points = getWeightPoints(weights, dates, { width: plotWidth - 8, top: TOP, bottom: BOTTOM }, scale);
  const last = points[points.length - 1];
  const path = toPath(points);
  const length = getPathLength(points);

  // La courbe se dessine à l'ouverture et à chaque changement
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(0);
    progress.set(withDelay(100, withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.cubic) })));
  }, [path, progress]);

  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - progress.get()) }));
  const areaProps = useAnimatedProps(() => ({ fillOpacity: 0.6 * progress.get() }));
  const pointProps = useAnimatedProps(() => ({ opacity: progress.get() > 0.95 ? 1 : 0 }));

  return (
    <Svg
      width={width}
      height={HEIGHT}
      accessibilityRole="image"
      accessibilityLabel={`Courbe du poids, du ${formatShortDate(dates[0])} au ${formatShortDate(dates[dates.length - 1])}`}>
      {scale.ticks.map((tick) => {
        const y = BOTTOM - ((tick - scale.min) / (scale.max - scale.min)) * (BOTTOM - TOP);
        return <Line key={tick} x1={0} x2={plotWidth} y1={y} y2={y} stroke={colors.separator} />;
      })}
      {scale.ticks.map((tick) => {
        const y = BOTTOM - ((tick - scale.min) / (scale.max - scale.min)) * (BOTTOM - TOP);
        return (
          <SvgText key={tick} x={width} y={y + 4} textAnchor="end" fontSize={12} fill={colors.textSecondary}>
            {tick}
          </SvgText>
        );
      })}
      <AnimatedPath
        d={`${path}L${last.x} ${BOTTOM}L0 ${BOTTOM}Z`}
        fill={colors.weightSoft}
        animatedProps={areaProps}
      />
      <AnimatedPath
        d={path}
        fill="none"
        stroke={colors.weight}
        strokeWidth={3.5}
        strokeLinejoin="round"
        strokeDasharray={length}
        animatedProps={lineProps}
      />
      <AnimatedCircle
        cx={last.x}
        cy={last.y}
        r={6}
        fill={colors.weight}
        stroke={colors.card}
        strokeWidth={3}
        animatedProps={pointProps}
      />
      <SvgText x={0} y={HEIGHT - 4} fontSize={12} fill={colors.textSecondary}>
        {formatShortDate(dates[0])}
      </SvgText>
      <SvgText x={plotWidth} y={HEIGHT - 4} textAnchor="end" fontSize={12} fill={colors.textSecondary}>
        {formatShortDate(dates[dates.length - 1])}
      </SvgText>
    </Svg>
  );
}

const styles = StyleSheet.create({ container: { height: HEIGHT } });
