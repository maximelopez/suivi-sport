import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getWeek, toDateKey } from '@/lib/date';

// Clé qui vaut pour toutes les semaines avant le premier changement d'objectif
const BEFORE_FIRST_CHANGE = '0000-01-01';

type SettingsState = {
  weeklyGoal: number;
  // Objectif choisi à partir de chaque semaine (clé : le lundi), pour ne pas rejuger les semaines passées
  goalHistory: Record<string, number>;
  setWeeklyGoal: (goal: number) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      weeklyGoal: 3,
      goalHistory: {},
      setWeeklyGoal: (goal) =>
        set((state) => {
          const weeklyGoal = Math.min(7, Math.max(1, goal));
          const monday = getWeek(toDateKey())[0];
          return {
            weeklyGoal,
            goalHistory: {
              [BEFORE_FIRST_CHANGE]: state.weeklyGoal,
              ...state.goalHistory,
              [monday]: weeklyGoal,
            },
          };
        }),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
