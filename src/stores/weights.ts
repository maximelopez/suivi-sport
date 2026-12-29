import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type WeightsState = {
  weights: Record<string, number>;
  setWeight: (date: string, kg: number) => void;
  removeWeight: (date: string) => void;
};

export const useWeights = create<WeightsState>()(
  persist(
    (set) => ({
      weights: {},
      setWeight: (date, kg) =>
        set((state) => ({
          weights: { ...state.weights, [date]: kg },
        })),
      removeWeight: (date) =>
        set((state) => {
          const weights = { ...state.weights };
          delete weights[date];
          return { weights };
        }),
    }),
    {
      name: 'weights',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);