import { useToday } from '@/hooks/use-today';
import { getMonthRecap } from '@/lib/recap';
import { useSessions } from '@/stores/sessions';
import { useSettings } from '@/stores/settings';
import { useWeights } from '@/stores/weights';

export function useMonthRecap(month: string) {
  const today = useToday();
  const sessions = useSessions((state) => state.sessions);
  const workoutIds = useSessions((state) => state.workoutIds);
  const weights = useWeights((state) => state.weights);
  const weeklyGoal = useSettings((state) => state.weeklyGoal);
  const goalHistory = useSettings((state) => state.goalHistory);

  return getMonthRecap(month, { sessions, workoutIds, weights, weeklyGoal, goalHistory, today });
}
