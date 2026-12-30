import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { fromDateKey } from '@/lib/date';
import { createThemedStyles, useColors } from '@/lib/theme';

const DAY_MS = 24 * 60 * 60 * 1000;
const Y_AXIS_WIDTH = 32;
const EDGE = 12;

function formatShort(dateKey: string) {
  return fromDateKey(dateKey).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
}

export function WeightChart({ weights }: { weights: Record<string, number> }) {
  const styles = useStyles();
  const colors = useColors();
  const { width } = useWindowDimensions();
  const dates = Object.keys(weights).sort();

  if (dates.length < 2) {
    return <Text style={styles.empty}>Ajoute au moins deux pesées pour voir la courbe.</Text>;
  }

  // Largeur disponible : écran moins les marges de l'écran et de la carte (4 x 16) et l'axe vertical
  const plotWidth = width - 64 - Y_AXIS_WIDTH - EDGE * 2;

  // L'espace entre deux points dépend du nombre de jours qui les sépare
  const days = dates.map((date) => Math.round(fromDateKey(date).getTime() / DAY_MS));
  const totalDays = days[days.length - 1] - days[0];

  const data = dates.map((date, i) => ({
    value: weights[date],
    spacing: i < days.length - 1 ? ((days[i + 1] - days[i]) / totalDays) * plotWidth : 0,
  }));

  // L'axe vertical démarre au kilo juste en dessous du poids le plus bas
  const values = Object.values(weights);
  const min = Math.floor(Math.min(...values));
  const range = Math.max(4, Math.ceil((Math.max(...values) - min) / 4) * 4);

  return (
    <View>
      <LineChart
        data={data}
        width={plotWidth + EDGE * 2}
        height={200}
        initialSpacing={EDGE}
        endSpacing={EDGE}
        disableScroll
        rulesLength={plotWidth + EDGE * 2}
        xAxisLength={plotWidth + EDGE * 2}
        yAxisOffset={min}
        maxValue={range}
        noOfSections={4}
        yAxisLabelWidth={Y_AXIS_WIDTH}
        yAxisThickness={0}
        yAxisTextStyle={styles.label}
        xAxisColor={colors.border}
        rulesColor={colors.border}
        color={colors.accent}
        thickness={2}
        dataPointsColor={colors.accent}
        dataPointsRadius={3}
      />
      <View style={styles.labels}>
        <Text style={styles.label}>{formatShort(dates[0])}</Text>
        <Text style={styles.label}>{formatShort(dates[dates.length - 1])}</Text>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    labels: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: Y_AXIS_WIDTH },
    label: { fontSize: 12, color: colors.textSecondary },
    empty: { fontSize: 15, color: colors.textSecondary },
  })
);
