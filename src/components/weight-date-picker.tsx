import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MonthCalendar, type CalendarDayProps } from '@/components/month-calendar';
import { formatDate, toDateKey } from '@/lib/date';
import { hapticTick } from '@/lib/haptics';
import { colors } from '@/lib/theme';
import { formatWeight } from '@/lib/weight';
import { useWeights } from '@/stores/weights';

type WeightDatePickerProps = { date: string; onSelectDate: (date: string) => void };

// Choix du jour d'une pesée. Un point corail marque les jours déjà notés.
export function WeightDatePicker({ date, onSelectDate }: WeightDatePickerProps) {
  const [visibleMonth, setVisibleMonth] = useState(date.slice(0, 7));

  return (
    <View style={styles.container}>
      <MonthCalendar
        selectedDate={date}
        visibleMonth={visibleMonth}
        lastMonth={toDateKey().slice(0, 7)}
        dayComponent={WeightDay}
        onChangeMonth={setVisibleMonth}
        onSelectDate={(newDate) => {
          hapticTick();
          onSelectDate(newDate);
        }}
      />
    </View>
  );
}

function WeightDay({ date, marking, onPress }: CalendarDayProps) {
  const key = date?.dateString ?? '';
  const kg = useWeights((state) => state.weights[key]);
  if (!date) return null;

  const today = toDateKey();
  const isFuture = key > today;
  const isSelected = !!marking?.selected;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={kg === undefined ? formatDate(key) : `${formatDate(key)}, ${formatWeight(kg)} kg`}
      accessibilityState={{ selected: isSelected, disabled: isFuture }}
      disabled={isFuture}
      style={styles.day}
      onPress={() => onPress?.(date)}>
      <View style={[styles.circle, isSelected && styles.selectedCircle]}>
        <Text
          maxFontSizeMultiplier={1.2}
          style={[
            styles.number,
            key === today && styles.today,
            isFuture && styles.future,
            isSelected && styles.selectedNumber,
          ]}>
          {date.day}
        </Text>
      </View>
      {kg !== undefined && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Place pour six semaines : le panneau ne change pas de taille d'un mois à l'autre
  container: { alignSelf: 'stretch', minHeight: 364, marginHorizontal: -12 },
  day: { width: 44, height: 44, alignItems: 'center' },
  circle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  selectedCircle: { backgroundColor: colors.accent },
  number: { fontSize: 16, fontWeight: '500', color: colors.text },
  today: { fontWeight: '700', color: colors.accent },
  future: { color: colors.muted },
  selectedNumber: { fontWeight: '700', color: colors.onAccent },
  dot: { width: 5, height: 5, marginTop: 1, borderRadius: 3, backgroundColor: colors.weight },
});
