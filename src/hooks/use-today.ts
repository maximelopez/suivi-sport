import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toDateKey } from '@/lib/date';

// La date du jour, remise à jour quand on revient dans l'app (elle peut rester ouverte plusieurs jours)
export function useToday(): string {
  const [today, setToday] = useState(() => toDateKey());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(toDateKey());
    });
    return () => subscription.remove();
  }, []);

  return today;
}
