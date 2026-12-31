import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig, ZoomIn } from 'react-native-reanimated';

import { AccountButton } from '@/components/account-button';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { GoalSheet } from '@/components/goal-sheet';
import { PressableScale } from '@/components/pressable-scale';
import { ProgressRing } from '@/components/progress-ring';
import { RecapCard } from '@/components/recap-card';
import { Screen } from '@/components/screen';
import { WeekStrip } from '@/components/week-strip';
import { WeightPill } from '@/components/weight-pill';
import { WeightSparkline } from '@/components/weight-sparkline';
import { WorkoutPicker } from '@/components/workout-picker';
import { useToday } from '@/hooks/use-today';
import { addDays, capitalize, formatDate, formatShortDate, formatWeekday, getWeek } from '@/lib/date';
import { hapticSuccess, hapticTick } from '@/lib/haptics';
import { getPreviousMonth } from '@/lib/recap';
import { getWeekStreak } from '@/lib/streak';
import { colors } from '@/lib/theme';
import { formatWeight, formatWeightChange, getRecentChange } from '@/lib/weight';
import { useSessions } from '@/stores/sessions';
import { useSettings } from '@/stores/settings';
import { useWeights } from '@/stores/weights';
import { useWorkouts } from '@/stores/workouts';

export default function HomeScreen() {
  const router = useRouter();
  const today = useToday();
  const week = getWeek(today);
  const [isGoalOpen, setIsGoalOpen] = useState(false);

  const sessions = useSessions((state) => state.sessions);
  const setSession = useSessions((state) => state.setSession);
  const removeSession = useSessions((state) => state.removeSession);
  const weeklyGoal = useSettings((state) => state.weeklyGoal);
  const goalHistory = useSettings((state) => state.goalHistory);
  const [celebration, setCelebration] = useState(0);

  const isDoneToday = sessions[today] === 'done';
  const doneCount = week.filter((date) => sessions[date] === 'done').length;
  const isGoalReached = doneCount >= weeklyGoal;
  const streak = getWeekStreak(sessions, goalHistory, weeklyGoal, today);

  function toggleToday() {
    if (isDoneToday) {
      hapticTick();
      removeSession(today);
    } else {
      hapticSuccess();
      setSession(today, 'done');
      if (doneCount + 1 === weeklyGoal) setCelebration(celebration + 1);
    }
  }

  return (
    <>
      <Screen subtitle={capitalize(formatDate(today))} title="Cette semaine" action={<AccountButton />}>
        {/* La première semaine du mois, le bilan du mois d'avant */}
        {Number(today.slice(8)) <= 7 && <RecapCard month={getPreviousMonth(today.slice(0, 7))} />}

        <Card style={styles.weekCard}>
          <PressableScale
            accessibilityLabel={`${doneCount} sur ${weeklyGoal} séances. Modifier l'objectif`}
            onPress={() => setIsGoalOpen(true)}>
            <ProgressRing progress={doneCount / weeklyGoal} pulse={celebration}>
              <LayoutAnimationConfig skipEntering>
                <Animated.Text
                  key={doneCount}
                  entering={ZoomIn.springify().damping(14)}
                  maxFontSizeMultiplier={1}
                  style={styles.count}>
                  {doneCount}
                </Animated.Text>
                <Animated.Text
                  key={isGoalReached ? 'reached' : 'goal'}
                  entering={FadeIn.delay(150)}
                  maxFontSizeMultiplier={1.2}
                  style={[styles.goal, isGoalReached && styles.goalReached]}>
                  {isGoalReached ? 'Objectif atteint' : `sur ${weeklyGoal} ${weeklyGoal > 1 ? 'séances' : 'séance'}`}
                </Animated.Text>
              </LayoutAnimationConfig>
            </ProgressRing>
          </PressableScale>

          {streak >= 2 && (
            <View style={styles.streak}>
              <Text style={styles.streakText}>{streak} semaines de suite</Text>
            </View>
          )}

          <WeekStrip week={week} today={today} />

          <Button
            title={isDoneToday ? 'Séance notée' : "J'y suis allé"}
            variant={isDoneToday ? 'soft' : 'primary'}
            hasCheck={isDoneToday}
            onPress={toggleToday}
          />

          {isDoneToday && <WorkoutPicker date={today} />}
        </Card>

        <View style={styles.row}>
          <NextSessionCard today={today} onPress={() => router.navigate('/calendar')} />
          <WeightCard onPress={() => router.navigate('/weight')} />
        </View>
      </Screen>

      <GoalSheet isOpen={isGoalOpen} onClose={() => setIsGoalOpen(false)} />
    </>
  );
}

function NextSessionCard({ today, onPress }: { today: string; onPress: () => void }) {
  const sessions = useSessions((state) => state.sessions);
  const workoutIds = useSessions((state) => state.workoutIds);
  const workouts = useWorkouts((state) => state.workouts);
  const nextDate = Object.keys(sessions)
    .sort()
    .find((date) => date >= today && sessions[date] === 'planned');

  if (!nextDate) {
    return <EmptyCard label="Prochaine séance" text="Rien de prévu" action="Prévoir" onPress={onPress} />;
  }

  const workout = workouts[workoutIds[nextDate]];
  const title =
    nextDate === today
      ? "Aujourd'hui"
      : nextDate === addDays(today, 1)
        ? 'Demain'
        : capitalize(formatWeekday(nextDate));

  return (
    <Card style={styles.smallCard} onPress={onPress}>
      <Text style={styles.label}>Prochaine séance</Text>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {title}
      </Text>
      <Text style={styles.detail} numberOfLines={1}>
        {workout ? `${workout.name} · ` : ''}
        {formatShortDate(nextDate)}
      </Text>
    </Card>
  );
}

function WeightCard({ onPress }: { onPress: () => void }) {
  const weights = useWeights((state) => state.weights);
  const dates = Object.keys(weights).sort();
  const lastDate = dates.at(-1);

  if (!lastDate) {
    return <EmptyCard label="Poids" text="Pas encore noté" action="Ajouter" onPress={onPress} />;
  }

  const recent = getRecentChange(weights);

  return (
    <Card style={styles.smallCard} onPress={onPress}>
      <View style={styles.weightHeader}>
        <Text style={styles.label}>Poids</Text>
        {recent && <WeightPill text={formatWeightChange(recent.change)} />}
      </View>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {formatWeight(weights[lastDate])}
        <Text style={styles.unit}> kg</Text>
      </Text>
      {dates.length > 1 ? (
        <WeightSparkline weights={weights} dates={dates.slice(-10)} />
      ) : (
        <Text style={styles.detail}>{formatShortDate(lastDate)}</Text>
      )}
    </Card>
  );
}

type EmptyCardProps = { label: string; text: string; action: string; onPress: () => void };

function EmptyCard({ label, text, action, onPress }: EmptyCardProps) {
  return (
    <Card style={styles.smallCard} onPress={onPress}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.emptyText}>{text}</Text>
      <Text style={styles.action}>{action}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  weekCard: { alignItems: 'center', gap: 18, paddingTop: 24, paddingHorizontal: 14, paddingBottom: 16 },
  count: { fontSize: 60, lineHeight: 66, fontWeight: '700', letterSpacing: -2, color: colors.text },
  goal: { fontSize: 15, lineHeight: 20, color: colors.textSecondary },
  goalReached: { fontWeight: '600', color: colors.accent },
  streak: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.accentSoft,
  },
  streakText: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accent },
  row: { flexDirection: 'row', gap: 14 },
  smallCard: { flex: 1, minHeight: 132, gap: 4 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500', color: colors.textSecondary },
  weightHeader: {
    height: 20,
    marginRight: -6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6, color: colors.text },
  unit: { fontSize: 16, fontWeight: '600', letterSpacing: 0 },
  detail: { marginTop: 'auto', fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  emptyText: { fontSize: 17, lineHeight: 23, fontWeight: '600', color: colors.text },
  action: { marginTop: 'auto', fontSize: 15, lineHeight: 20, fontWeight: '600', color: colors.accent },
});
