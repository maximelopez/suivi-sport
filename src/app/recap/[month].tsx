import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { MonthDots } from '@/components/month-dots';
import { StatCard } from '@/components/stat-card';
import { WeightSparkline } from '@/components/weight-sparkline';
import { useMonthRecap } from '@/hooks/use-month-recap';
import { useToday } from '@/hooks/use-today';
import { capitalize, formatMonth } from '@/lib/date';
import { getMonthName, getPreviousMonth, type MonthRecap } from '@/lib/recap';
import { colors } from '@/lib/theme';
import { formatWeight, formatWeightChange } from '@/lib/weight';
import { getYearMonths } from '@/lib/year';
import { useSessions } from '@/stores/sessions';
import { useWeights } from '@/stores/weights';
import { useWorkouts } from '@/stores/workouts';

export default function RecapScreen() {
  const params = useLocalSearchParams<{ month: string }>();
  const today = useToday();
  const insets = useSafeAreaInsets();
  const currentMonth = today.slice(0, 7);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month) ? params.month : currentMonth;

  const sessions = useSessions((state) => state.sessions);
  const weights = useWeights((state) => state.weights);
  const { count, difference, weeks, average, workouts, otherCount, weight } = useMonthRecap(month);

  const dots = getYearMonths(sessions, Number(month.slice(0, 4)))[Number(month.slice(5)) - 1];
  // L'année n'est utile que pour les mois lointains
  const isRecent = month > `${Number(currentMonth.slice(0, 4)) - 1}${currentMonth.slice(4)}`;

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Ton bilan</Text>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
          {capitalize(isRecent ? getMonthName(month) : formatMonth(month))}
        </Text>
      </View>

      <Card style={[styles.hero, styles.sessions]}>
        <View style={styles.heroTexts}>
          <Text style={styles.count} maxFontSizeMultiplier={1.2}>
            {count}
          </Text>
          <Text style={styles.countLabel}>{count > 1 ? 'séances' : 'séance'}</Text>
          {month === currentMonth ? (
            <Text style={styles.heroDetail}>Mois en cours</Text>
          ) : (
            difference !== undefined && (
              <Text style={styles.heroDetail}>{describeDifference(difference, getPreviousMonth(month))}</Text>
            )
          )}
        </View>
        <MonthDots month={dots} emptyColor={colors.accentMuted} style={styles.dots} />
      </Card>

      {weight && (
        <Card style={[styles.hero, styles.weight]}>
          <View style={styles.heroTexts}>
            <Text style={styles.change} maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit>
              {formatWeightChange(weight.change)}
            </Text>
            <Text style={styles.heroDetail}>
              de {formatWeight(weight.from)} à {formatWeight(weight.to)} kg
            </Text>
          </View>
          <View style={styles.curve}>
            <WeightSparkline
              weights={weights}
              dates={weight.dates}
              height={56}
              background={colors.weightSoft}
              hasArea={false}
            />
          </View>
        </Card>
      )}

      {count > 0 && (
        <View style={styles.row}>
          {weeks.total > 0 && (
            <StatCard
              label="Objectif atteint"
              value={`${weeks.successful} sur ${weeks.total}`}
              detail={weeks.total > 1 ? 'semaines' : 'semaine'}
            />
          )}
          <StatCard
            label="En moyenne"
            value={average.toLocaleString('fr-FR', { maximumFractionDigits: 1 })}
            detail="par semaine"
          />
        </View>
      )}

      {workouts.length > 0 && <WorkoutCounts workouts={workouts} otherCount={otherCount} />}
    </ScrollView>
  );
}

function describeDifference(difference: number, previousMonth: string) {
  const name = getMonthName(previousMonth);
  if (difference === 0) return `Autant qu'en ${name}`;
  return `${Math.abs(difference)} de ${difference > 0 ? 'plus' : 'moins'} qu'en ${name}`;
}

// Combien de fois chaque séance personnalisée a été faite
function WorkoutCounts({ workouts, otherCount }: Pick<MonthRecap, 'workouts' | 'otherCount'>) {
  const saved = useWorkouts((state) => state.workouts);
  const rows = workouts
    .filter(({ id }) => saved[id])
    .map(({ id, count }) => ({ key: id, name: saved[id].name, content: saved[id].content.split('\n').join(', '), count }));
  if (otherCount > 0) rows.push({ key: 'other', name: 'Sans précision', content: '', count: otherCount });
  const max = Math.max(...rows.map((row) => row.count));

  return (
    <Card style={styles.workouts}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Tes séances
      </Text>
      {rows.map(({ key, name, content, count }) => (
        <View key={key} style={styles.workout}>
          <View style={styles.workoutTexts}>
            <Text style={styles.workoutName} numberOfLines={1}>
              {name}
              {content !== '' && <Text style={styles.workoutContent}> {content}</Text>}
            </Text>
            <Text style={styles.workoutCount}>{count}</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(count / max) * 100}%` }]} />
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 14 },
  header: { paddingHorizontal: 6, paddingBottom: 4 },
  subtitle: { fontSize: 15, lineHeight: 20, fontWeight: '500', color: colors.textSecondary },
  title: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: -0.8, color: colors.text },
  hero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 20 },
  sessions: { backgroundColor: colors.accentSoft },
  weight: { backgroundColor: colors.weightSoft },
  heroTexts: { flex: 1 },
  count: { fontSize: 64, lineHeight: 70, fontWeight: '700', letterSpacing: -2.5, color: colors.accent },
  countLabel: { fontSize: 17, lineHeight: 23, fontWeight: '600', color: colors.text },
  heroDetail: { marginTop: 6, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  dots: { width: '38%', maxWidth: 130 },
  change: { fontSize: 38, lineHeight: 46, fontWeight: '700', letterSpacing: -1.5, color: colors.weightText },
  curve: { width: '36%', maxWidth: 130 },
  row: { flexDirection: 'row', gap: 14 },
  workouts: { gap: 16, padding: 20 },
  sectionTitle: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3, color: colors.text },
  workout: { gap: 6 },
  workoutTexts: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  workoutName: { flexShrink: 1, fontSize: 16, lineHeight: 21, fontWeight: '600', color: colors.text },
  workoutContent: { fontSize: 14, fontWeight: '400', color: colors.textSecondary },
  workoutCount: { fontSize: 16, lineHeight: 21, fontWeight: '700', color: colors.text },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.accentSoft },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.accentBright },
});
