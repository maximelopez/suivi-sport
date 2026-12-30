import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { Snackbar } from '@/components/snackbar';
import { WeightChart } from '@/components/weight-chart';
import { WeightSheet } from '@/components/weight-sheet';
import { capitalize, formatDate } from '@/lib/date';
import { colors } from '@/lib/theme';
import { formatWeight } from '@/lib/weight';
import { useWeights } from '@/stores/weights';

export default function WeightScreen() {
  const weights = useWeights((state) => state.weights);
  const setWeight = useWeights((state) => state.setWeight);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editedDate, setEditedDate] = useState<string>();
  const [deleted, setDeleted] = useState<{ date: string; kg: number }>();

  const dates = Object.keys(weights).sort();
  const lastDate = dates.at(-1);

  function openSheet(date?: string) {
    setDeleted(undefined);
    setEditedDate(date);
    setIsSheetOpen(true);
  }

  return (
    <>
      <Screen
        title="Poids"
        action={
          lastDate && (
            <PressableScale accessibilityLabel="Ajouter un poids" style={styles.add} onPress={() => openSheet()}>
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={26}
                tintColor={colors.onAccent}
              />
            </PressableScale>
          )
        }>
        {lastDate ? (
          <>
            <Card style={styles.summary}>
              <Text style={styles.date}>{capitalize(formatDate(lastDate))}</Text>
              <Text style={styles.number}>
                {formatWeight(weights[lastDate])}
                <Text style={styles.unit}> kg</Text>
              </Text>
              {dates.length > 1 ? (
                <View style={styles.chart}>
                  <WeightChart weights={weights} dates={dates} />
                </View>
              ) : (
                <Text style={styles.hint}>Ta courbe apparaîtra ici dès ta deuxième pesée.</Text>
              )}
            </Card>

            <Text style={styles.title} accessibilityRole="header">
              Historique
            </Text>
            <Card style={styles.list}>
              {[...dates].reverse().map((date, i) => (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityHint="Modifier ou supprimer cette pesée"
                  style={[styles.row, i > 0 && styles.separator]}
                  onPress={() => openSheet(date)}>
                  <Text style={styles.rowDate}>{capitalize(formatDate(date))}</Text>
                  <Text style={styles.rowWeight}>{formatWeight(weights[date])} kg</Text>
                  <SymbolView
                    name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                    size={20}
                    tintColor={colors.muted}
                  />
                </Pressable>
              ))}
            </Card>
          </>
        ) : (
          <EmptyWeight onAdd={() => openSheet()} />
        )}
      </Screen>

      {deleted && (
        <Snackbar
          message="Pesée supprimée"
          action="Annuler"
          onAction={() => {
            setWeight(deleted.date, deleted.kg);
            setDeleted(undefined);
          }}
          onHide={() => setDeleted(undefined)}
        />
      )}

      <WeightSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onDeleted={(date, kg) => setDeleted({ date, kg })}
        editedDate={editedDate}
      />
    </>
  );
}

function EmptyWeight({ onAdd }: { onAdd: () => void }) {
  return (
    <Card style={styles.emptyCard}>
      <Svg width={200} height={84}>
        <Path
          d="M10 22L48 34L82 30L118 50L152 54L190 68"
          fill="none"
          stroke={colors.weightSoft}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={190} cy={68} r={8} fill={colors.weight} />
      </Svg>
      <Text style={styles.emptyTitle}>Note ton premier poids</Text>
      <Text style={styles.emptyText}>Ta courbe apparaîtra ici dès ta deuxième pesée.</Text>
      <Button title="Ajouter un poids" onPress={onAdd} />
    </Card>
  );
}

const styles = StyleSheet.create({
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  summary: { padding: 20 },
  date: { fontSize: 15, lineHeight: 20, fontWeight: '500', color: colors.textSecondary },
  number: { fontSize: 56, lineHeight: 66, fontWeight: '700', letterSpacing: -2, color: colors.text },
  unit: { fontSize: 22, fontWeight: '600', letterSpacing: 0 },
  chart: { marginTop: 14 },
  hint: { marginTop: 8, fontSize: 15, lineHeight: 21, color: colors.textSecondary },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.text,
    paddingHorizontal: 6,
    paddingTop: 8,
  },
  list: { paddingVertical: 0, paddingLeft: 20, paddingRight: 14 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8 },
  separator: { borderTopWidth: 1, borderTopColor: colors.separator },
  rowDate: { flex: 1, fontSize: 16, color: colors.text },
  rowWeight: { fontSize: 16, fontWeight: '600', color: colors.text },
  emptyCard: { alignItems: 'center', paddingTop: 36, paddingHorizontal: 24, paddingBottom: 24 },
  emptyTitle: { marginTop: 24, fontSize: 22, fontWeight: '700', letterSpacing: -0.3, color: colors.text },
  emptyText: {
    marginTop: 8,
    marginBottom: 24,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    color: colors.textSecondary,
  },
});
