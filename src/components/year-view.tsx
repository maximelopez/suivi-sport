import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Card } from '@/components/card';
import { PressableScale } from '@/components/pressable-scale';
import { capitalize, fromDateKey } from '@/lib/date';
import { hapticTick } from '@/lib/haptics';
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
          <Stat
            label="Meilleur mois"
            value={capitalize(getMonthName(best.key))}
            detail={`${best.count} ${best.count > 1 ? 'séances' : 'séance'}`}
          />
          <Stat
            label="En moyenne"
            value={average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}
            detail="par semaine"
          />
        </View>
      )}
    </>
  );
}

function getMonthName(monthKey: string) {
  return fromDateKey(`${monthKey}-01`).toLocaleDateString('fr-FR', { month: 'long' });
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

const STEP = 14;
const GRID_WIDTH = 97;
const GRID_HEIGHT = 82;

// Un point, dessiné comme un cercle dans un seul tracé par mois
function dot(index: number, radius: number) {
  const x = 6.5 + (index % 7) * STEP;
  const y = 6 + Math.floor(index / 7) * STEP;
  return `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
}

type MiniMonthProps = { month: YearMonth; isCurrent: boolean; onPress: () => void };

function MiniMonth({ month, isCurrent, onPress }: MiniMonthProps) {
  const name = capitalize(getMonthName(month.key));
  let done = '';
  let empty = '';
  month.days.forEach((isDone, i) => {
    if (isDone) done += dot(month.offset + i, 5.25);
    else empty += dot(month.offset + i, 2.5);
  });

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
      <Svg viewBox={`0 0 ${GRID_WIDTH} ${GRID_HEIGHT}`} style={styles.grid}>
        <Path d={empty} fill={colors.emptyDay} />
        {done !== '' && <Path d={done} fill={colors.accent} />}
      </Svg>
    </PressableScale>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <Card style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{detail}</Text>
    </Card>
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
  grid: { width: '100%', aspectRatio: GRID_WIDTH / GRID_HEIGHT },
  stats: { flexDirection: 'row', gap: 14 },
  stat: { flex: 1, gap: 2 },
  statLabel: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  statValue: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5, color: colors.text },
});
