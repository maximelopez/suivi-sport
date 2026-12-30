import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { WorkoutSheet } from '@/components/workout-sheet';
import { useToday } from '@/hooks/use-today';
import { formatDate } from '@/lib/date';
import { colors } from '@/lib/theme';
import { getActiveIds } from '@/lib/workouts';
import { useSessions } from '@/stores/sessions';
import { useWorkouts } from '@/stores/workouts';

export default function WorkoutsScreen() {
  const insets = useSafeAreaInsets();
  const today = useToday();
  const workouts = useWorkouts((state) => state.workouts);
  const sessions = useSessions((state) => state.sessions);
  const workoutIds = useSessions((state) => state.workoutIds);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editedId, setEditedId] = useState<string>();

  const ids = getActiveIds(workouts);
  const doneDates = Object.keys(workoutIds)
    .filter((date) => sessions[date] === 'done')
    .sort();

  function getLastTime(id: string) {
    const date = doneDates.findLast((doneDate) => workoutIds[doneDate] === id);
    if (!date) return 'Pas encore faite';
    const year = date.slice(0, 4);
    return `Dernière fois : ${formatDate(date)}${today.startsWith(year) ? '' : ` ${year}`}`;
  }

  function openSheet(id?: string) {
    setEditedId(id);
    setIsSheetOpen(true);
  }

  return (
    <>
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}>
        {ids.length === 0 && (
          <Card style={styles.empty}>
            <Text style={styles.name}>Crée tes séances</Text>
            <Text style={styles.emptyText}>
              Par exemple « Séance 1 : pecs, triceps ». Tu pourras ensuite la choisir quand tu notes ou prévois un jour.
            </Text>
          </Card>
        )}

        {ids.map((id) => (
          <Card key={id} style={styles.card} onPress={() => openSheet(id)}>
            <View style={styles.texts}>
              <Text style={styles.name}>{workouts[id].name}</Text>
              {workouts[id].content !== '' && <Text style={styles.content}>{workouts[id].content}</Text>}
              <Text style={styles.last}>{getLastTime(id)}</Text>
            </View>
            <SymbolView
              name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={22}
              tintColor={colors.muted}
            />
          </Card>
        ))}

        <Button title="Nouvelle séance" onPress={() => openSheet()} />
      </ScrollView>

      <WorkoutSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} editedId={editedId} />
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 14 },
  empty: { padding: 20, gap: 6 },
  emptyText: { fontSize: 16, lineHeight: 23, color: colors.textSecondary },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 20 },
  texts: { flex: 1 },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3, color: colors.text },
  content: { marginTop: 2, fontSize: 16, lineHeight: 22, color: colors.text },
  last: { marginTop: 10, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
});
