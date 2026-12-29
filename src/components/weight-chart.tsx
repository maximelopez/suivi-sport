import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { fromDateKey } from '@/lib/date';

const DAY_MS = 24 * 60 * 60 * 1000;
const Y_AXIS_WIDTH = 40;
const EDGE = 12;

function formatShort(dateKey: string) {
  return fromDateKey(dateKey).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
}

export function WeightChart({ weights }: { weights: Record<string, number> }) {
  const { width } = useWindowDimensions();
  const dates = Object.keys(weights).sort();

  if (dates.length < 2) {
    return <Text>Ajoute au moins deux pesées pour voir la courbe.</Text>;
  }

  // Largeur disponible : écran moins les marges (2 x 16) et l'axe vertical
  const plotWidth = width - 32 - Y_AXIS_WIDTH - EDGE * 2;

  // L'espace entre deux points dépend du nombre de jours qui les sépare
  const days = dates.map((date) => Math.round(fromDateKey(date).getTime() / DAY_MS));
  const totalDays = days[days.length - 1] - days[0];

  const data = dates.map((date, i) => ({
    value: weights[date],
    spacing: i < days.length - 1 ? ((days[i + 1] - days[i]) / totalDays) * plotWidth : 0,
  }));

  // L'axe vertical démarre juste sous le poids le plus bas
  const values = Object.values(weights);
  const min = Math.floor(Math.min(...values)) - 1;
  const range = Math.ceil((Math.max(...values) + 1 - min) / 4) * 4;

  return (
    <View>
      <LineChart
        data={data}
        width={plotWidth + EDGE * 2}
        height={200}
        initialSpacing={EDGE}
        endSpacing={EDGE}
        disableScroll
        yAxisOffset={min}
        maxValue={range}
        noOfSections={4}
        yAxisLabelWidth={Y_AXIS_WIDTH}
        yAxisThickness={0}
        xAxisColor="#d1d5db"
        rulesColor="#e5e7eb"
        color="#2563eb"
        thickness={2}
        dataPointsColor="#2563eb"
        dataPointsRadius={3}
      />
      <View style={styles.labels}>
        <Text style={styles.label}>{formatShort(dates[0])}</Text>
        <Text style={styles.label}>{formatShort(dates[dates.length - 1])}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: Y_AXIS_WIDTH },
  label: { fontSize: 12, color: '#6b7280' },
});