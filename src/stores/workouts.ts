import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Workout = {
  // "Séance 1"
  name: string;
  // "Pecs, triceps", ou la liste des exercices
  content: string;
  // Une séance supprimée n'est plus proposée, mais l'historique garde son nom
  isDeleted: boolean;
  updatedAt: string;
};

export type Workouts = Record<string, Workout>;

type WorkoutsState = {
  workouts: Workouts;
  // Sans identifiant, crée une nouvelle séance
  saveWorkout: (id: string | undefined, name: string, content: string) => void;
  deleteWorkout: (id: string) => void;
  // Utilisé par la synchronisation
  replace: (workouts: Workouts) => void;
  clear: () => void;
};

// Commence par l'heure de création : trier les identifiants donne l'ordre de création
function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const useWorkouts = create<WorkoutsState>()(
  persist(
    (set) => ({
      workouts: {},
      saveWorkout: (id = createId(), name, content) =>
        set((state) => ({
          workouts: {
            ...state.workouts,
            [id]: { name, content, isDeleted: false, updatedAt: new Date().toISOString() },
          },
        })),
      deleteWorkout: (id) =>
        set((state) => ({
          workouts: {
            ...state.workouts,
            [id]: { ...state.workouts[id], isDeleted: true, updatedAt: new Date().toISOString() },
          },
        })),
      replace: (workouts) => set({ workouts }),
      clear: () => set({ workouts: {} }),
    }),
    {
      name: 'workouts',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
