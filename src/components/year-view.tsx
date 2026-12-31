import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { MonthDots } from '@/components/month-dots';
import { PressableScale } from '@/components/pressable-scale';
import { StatCard } from '@/components/stat-card';
import { capitalize } from '@/lib/date';
import { hapticTick } from '@/lib/haptics';
import { getMonthName } from '@/lib/recap';
import { colors } from '@/lib/theme';
import { getWeeklyAverage, getYearMonths, type YearMonth } from '@/lib/year';
import { useSessions } from '@/stores/sessions';

type YearViewProps = { today: string; onOpenMonth: (month: string) => void };

export function YearView({ today, onOpenMonth }: YearViewProps) {
  const currentYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const sessions = useSessions((state) => state.sessions);

  const months = getYearMonths(sessions, year);
  const total = months.reduce((sum, month) => sum + month.count, 0);
  const best = months.reduce((a, b) => (b.count > a.count ? b : a));
  const average = getWeeklyAverage(sessions, year, today);

  // On peut remonter un an avant la première séance, pour en noter d'anciennes
  const firstDate = Object.keys(sessions).sort()[0] ?? today;
  const firstYear = Math.min(Number(firstDate.slice(0, 4)), currentYear) - 1;

  function changeYear(direction: 1 | -1) {
    hapticTick();
    setYear(year + direction);
  }

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Arrow direction="left" label="Année précédente" disabled={year <= firstYear} onPress={() => changeYear(-1)} />
          <Text style={styles.year}>{year}</Text>
          <Arrow direction="right" label="Année suivante" disabled={year >= currentYear} onPress={() => changeYear(1)} />
        </View>

        <Text style={styles.total}>{total}</Text>
        <Text style={styles.totalLabel}>
          {total > 1 ? 'séances' : 'séance'} {year === currentYear ? 'cette année' : `en ${year}`}
        </Text>

        <View style={styles.months}>
          {months.map((month) => (
            <MiniMonth
              key={month.key}
              month={month}
              isCurrent={today.startsWith(month.key)}
              onPress={() => onOpenMonth(month.key)}
            />
          ))}
        </View>
      </Card>

      {total > 0 && (
        <View style={styles.stats}>
          <StatCard
            label="Meilleur mois"
            value={capitalize(getMonthName(best.key))}
            detail={`${best.count} ${best.count > 1 ? 'séances' : 'séance'}`}
          />
          <StatCard
            label="En moyenne"
            value={average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}
            detail="par semaine"
          />
        </View>
      )}
    </>
  );
}

type ArrowProps = { direction: 'left' | 'right'; label: string; disabled: boolean; onPress: () => void };

function Arrow({ direction, label, disabled, onPress }: ArrowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={styles.arrow}
      onPress={onPress}>
      <SymbolView
        name={
          direction === 'left'
            ? { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }
            : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
        }
        size={24}
        tintColor={disabled ? colors.muted : colors.accent}
      />
    </Pressable>
  );
}

type MiniMonthProps = { month: YearMonth; isCurrent: boolean; onPress: () => void };

function MiniMonth({ month, isCurrent, onPress }: MiniMonthProps) {
  const name = capitalize(getMonthName(month.key));

  return (
    <PressableScale
      accessibilityLabel={`${name}, ${month.count} ${month.count > 1 ? 'séances' : 'séance'}`}
      style={styles.month}
      onPress={onPress}>
      <View style={styles.monthHeader}>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.monthName, isCurrent && styles.currentMonth]}>
          {name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.monthCount}>
          {month.count}
        </Text>
      </View>
      <MonthDots month={month} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { paddingTop: 8, paddingBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: -8 },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  year: { fontSize: 17, fontWeight: '600', color: colors.text },
  total: {
    fontSize: 56,
    lineHeight: 64,
    fontWeight: '700',
    letterSpacing: -2,
    textAlign: 'center',
    color: colors.text,
  },
  totalLabel: { fontSize: 15, lineHeight: 20, textAlign: 'center', color: colors.textSecondary },
  months: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 20, marginHorizontal: -8, rowGap: 18 },
  month: { width: '33.33%', paddingHorizontal: 8 },
  monthHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 4, marginBottom: 6 },
  monthName: { flexShrink: 1, fontSize: 13, lineHeight: 18, fontWeight: '600', color: colors.text },
  currentMonth: { color: colors.accent },
  monthCount: { fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.textSecondary },
  stats: { flexDirection: 'row', gap: 14 },
});
