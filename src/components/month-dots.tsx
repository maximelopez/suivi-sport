import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/lib/theme';
import type { YearMonth } from '@/lib/year';

const STEP = 14;
const GRID_WIDTH = 97;
const GRID_HEIGHT = 82;

// Un point, dessiné comme un cercle dans un seul tracé par mois
function dot(index: number, radius: number) {
  const x = 6.5 + (index % 7) * STEP;
  const y = 6 + Math.floor(index / 7) * STEP;
  return `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
}

type MonthDotsProps = { month: YearMonth; emptyColor?: string; style?: StyleProp<ViewStyle> };

// Un mois en petits points : les gros sont les séances faites
export function MonthDots({ month, emptyColor = colors.emptyDay, style }: MonthDotsProps) {
  let done = '';
  let empty = '';
  month.days.forEach((isDone, i) => {
    if (isDone) done += dot(month.offset + i, 5.25);
    else empty += dot(month.offset + i, 2.5);
  });

  return (
    <Svg viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`} style={[styles.grid, style]}>
      <Path d={empty} fill={emptyColor} />
      {done !== '' && <Path d={done} fill={colors.accent} />}
    </Svg>
  );
}

const styles = StyleSheet.create({
  grid: { width: '100%', aspectRatio: GRID_WIDTH / GRID_HEIGHT },
});
