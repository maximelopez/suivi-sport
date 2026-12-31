import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, TextButton } from '@/components/button';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { hapticSuccess } from '@/lib/haptics';
import { colors } from '@/lib/theme';
import { getNextName } from '@/lib/workouts';
import { useWorkouts } from '@/stores/workouts';

type WorkoutSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  // La séance à modifier, ou rien pour en créer une
  editedId?: string;
};

export function WorkoutSheet({ isOpen, onClose, editedId }: WorkoutSheetProps) {
  return (
    <Sheet isOpen={isOpen} onClose={onClose}>
      <WorkoutForm editedId={editedId} onClose={onClose} />
    </Sheet>
  );
}

function WorkoutForm({ editedId, onClose }: Omit<WorkoutSheetProps, 'isOpen'>) {
  const workouts = useWorkouts((state) => state.workouts);
  const saveWorkout = useWorkouts((state) => state.saveWorkout);
  const deleteWorkout = useWorkouts((state) => state.deleteWorkout);

  const [name, setName] = useState(() => (editedId ? workouts[editedId].name : getNextName(workouts)));
  const [content, setContent] = useState(() => (editedId ? workouts[editedId].content : ''));

  return (
    <>
      <Text style={styles.title} accessibilityRole="header">
        {editedId ? 'Modifier la séance' : 'Nouvelle séance'}
      </Text>

      <View style={styles.field}>
        <Text style={styles.label}>Nom</Text>
        <TextField
          accessibilityLabel="Nom"
          style={styles.input}
          value={name}
          onChangeText={setName}
          maxLength={30}
          selectTextOnFocus
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Au programme</Text>
        <TextField
          accessibilityLabel="Au programme"
          style={[styles.input, styles.content]}
          value={content}
          onChangeText={setContent}
          placeholder="Pecs, triceps, ou tes exercices"
          placeholderTextColor={colors.textSecondary}
          maxLength={500}
          multiline
        />
      </View>

      <Button
        title="Enregistrer"
        disabled={name.trim() === ''}
        onPress={() => {
          saveWorkout(editedId, name.trim(), content.trim());
          hapticSuccess();
          onClose();
        }}
      />

      <View style={styles.actions}>
        {editedId && (
          <TextButton
            title="Supprimer"
            color={colors.danger}
            onPress={() => {
              deleteWorkout(editedId);
              onClose();
            }}
          />
        )}
        <TextButton title="Annuler" onPress={onClose} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  field: { alignSelf: 'stretch', gap: 6 },
  label: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 18,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.background,
  },
  content: { height: 120, paddingTop: 14, paddingBottom: 14, lineHeight: 24, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', gap: 8, marginTop: -8 },
});
