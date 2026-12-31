import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';
import { hapticTick } from '@/lib/haptics';
import { colors } from '@/lib/theme';
import { getActiveIds } from '@/lib/workouts';
import { useSessions } from '@/stores/sessions';
import { useWorkouts } from '@/stores/workouts';

// Choix de la séance faite ou prévue à cette date. Toucher la séance choisie annule le choix.
export function WorkoutPicker({ date }: { date: string }) {
  const workouts = useWorkouts((state) => state.workouts);
  const selectedId = useSessions((state) => state.workoutIds[date]);
  const setWorkout = useSessions((state) => state.setWorkout);
  const selected = selectedId ? workouts[selectedId] : undefined;

  // Une séance supprimée reste visible sur les dates où elle a été choisie
  const ids = getActiveIds(workouts);
  if (selected?.isDeleted) ids.push(selectedId);
  if (ids.length === 0) return null;

  return (
    <Animated.View entering={FadeIn.duration(250)} style={styles.container}>
      <View style={styles.chips}>
        {ids.map((id) => {
          const isSelected = id === selectedId;
          return (
            <PressableScale
              key={id}
              accessibilityState={{ selected: isSelected }}
              style={[styles.chip, isSelected && styles.selectedChip]}
              onPress={() => {
                hapticTick();
                setWorkout(date, isSelected ? null : id);
              }}>
              <Text style={[styles.chipText, isSelected && styles.selectedChipText]}>{workouts[id].name}</Text>
            </PressableScale>
          );
        })}
      </View>
      {selected?.content !== '' && (
        <Text style={styles.content}>{selected ? selected.content : "Quelle séance ? C'est facultatif."}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  selectedChip: { backgroundColor: colors.accent },
  chipText: { fontSize: 15, fontWeight: '600', color: colors.accent },
  selectedChipText: { color: colors.onAccent },
  content: { paddingHorizontal: 4, fontSize: 15, lineHeight: 21, color: colors.textSecondary },
});
