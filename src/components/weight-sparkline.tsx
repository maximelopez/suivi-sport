import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/lib/theme';
import { getWeightPoints, toPath } from '@/lib/weight';

const HEIGHT = 34;

// Petite courbe des dernières pesées, pour l'accueil
export function WeightSparkline({ weights, dates }: { weights: Record<string, number>; dates: string[] }) {
  const [width, setWidth] = useState(0);
  const values = dates.map((date) => weights[date]);
  const scale = { min: Math.min(...values), max: Math.max(...values) };

  return (
    <View style={styles.container} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <Svg width={width} height={HEIGHT} viewBox={`-2 0 ${width} ${HEIGHT}`}>
          <Path
            d={toPath(getWeightPoints(weights, dates, { width: width - 4, top: 5, bottom: HEIGHT - 5 }, scale))}
            fill="none"
            stroke={colors.weight}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ container: { height: HEIGHT } });
