import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/lib/theme';
import { getWeightPoints, toPath } from '@/lib/weight';

const MARGIN = 6;

type WeightSparklineProps = {
  weights: Record<string, number>;
  dates: string[];
  height?: number;
  // Couleur derrière la courbe, pour détacher le dernier point
  background?: string;
  hasArea?: boolean;
};

// Petite courbe des pesées, sans échelle
export function WeightSparkline({
  weights,
  dates,
  height = 34,
  background = colors.card,
  hasArea = true,
}: WeightSparklineProps) {
  const [width, setWidth] = useState(0);
  const values = dates.map((date) => weights[date]);
  const scale = { min: Math.min(...values), max: Math.max(...values) };
  const frame = { width: width - 2 * MARGIN, top: MARGIN, bottom: height - MARGIN };
  const points = getWeightPoints(weights, dates, frame, scale);
  const last = points[points.length - 1];
  const path = toPath(points);

  return (
    <View style={[styles.container, { height }]} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <Svg width={width} height={height} viewBox={`${-MARGIN} 0 ${width} ${height}`}>
          {hasArea && <Path d={`${path}L${last.x} ${height}L0 ${height}Z`} fill={colors.weightSoft} />}
          <Path
            d={path}
            fill="none"
            stroke={colors.weight}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={last.x} cy={last.y} r={4.5} fill={colors.weight} stroke={background} strokeWidth={2} />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { alignSelf: 'stretch' } });
