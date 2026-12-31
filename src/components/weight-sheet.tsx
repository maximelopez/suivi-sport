import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig } from 'react-native-reanimated';

import { Button, TextButton } from '@/components/button';
import { Sheet } from '@/components/sheet';
import { Stepper } from '@/components/stepper';
import { TextField } from '@/components/text-field';
import { WeightDatePicker } from '@/components/weight-date-picker';
import { capitalize, formatDate, toDateKey } from '@/lib/date';
import { hapticSuccess } from '@/lib/haptics';
import { colors } from '@/lib/theme';
import { formatWeight } from '@/lib/weight';
import { useWeights } from '@/stores/weights';

const DEFAULT_WEIGHT = 70;
const MIN = 20;
const MAX = 400;

type WeightSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  // La pesée à modifier, ou rien pour en ajouter une
  editedDate?: string;
};

export function WeightSheet({ isOpen, onClose, editedDate }: WeightSheetProps) {
  return (
    <Sheet isOpen={isOpen} onClose={onClose}>
      <WeightForm editedDate={editedDate} onClose={onClose} />
    </Sheet>
  );
}

// Largeur du champ selon son contenu, pour que le nombre reste centré
function getInputWidth(text: string) {
  return Array.from(text).reduce((width, char) => width + (/\d/.test(char) ? 35 : 18), 6);
}

function WeightForm({ editedDate, onClose }: Omit<WeightSheetProps, 'isOpen'>) {
  const weights = useWeights((state) => state.weights);
  const setWeight = useWeights((state) => state.setWeight);
  const removeWeight = useWeights((state) => state.removeWeight);

  const [date, setDate] = useState(editedDate ?? toDateKey());
  const [showPicker, setShowPicker] = useState(false);
  // On part de la pesée modifiée, ou du dernier poids connu
  const [input, setInput] = useState(() => {
    const startDate = editedDate ?? Object.keys(weights).sort().at(-1);
    return startDate ? formatWeight(weights[startDate]) : '';
  });

  // Accepte "75,4" et "75.4"
  const kg = Number(input.replace(',', '.'));
  const isValid = kg >= MIN && kg <= MAX;
  const replacedWeight = date !== editedDate ? weights[date] : undefined;

  function step(direction: 1 | -1) {
    const next = kg > 0 ? Math.round(kg * 10 + direction) / 10 : DEFAULT_WEIGHT;
    setInput(formatWeight(Math.min(MAX, Math.max(MIN, next))));
  }

  function save() {
    if (editedDate && editedDate !== date) removeWeight(editedDate);
    setWeight(date, Math.round(kg * 10) / 10);
    hapticSuccess();
    onClose();
  }

  // Le calendrier prend la place du formulaire, le temps de choisir
  return (
    <LayoutAnimationConfig skipEntering>
      {showPicker ? (
        <Animated.View key="picker" entering={FadeIn.duration(250)} style={styles.step}>
          <Text style={styles.title} accessibilityRole="header">
            Choisir le jour
          </Text>
          <WeightDatePicker
            date={date}
            onSelectDate={(newDate) => {
              setDate(newDate);
              setShowPicker(false);
            }}
          />
          <View style={styles.actions}>
            <TextButton title="Retour" onPress={() => setShowPicker(false)} />
          </View>
        </Animated.View>
      ) : (
        <Animated.View key="form" entering={FadeIn.duration(250)} style={styles.step}>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {editedDate ? 'Modifier le poids' : 'Nouveau poids'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Changer la date, ${formatDate(date)}`}
              style={styles.date}
              onPress={() => setShowPicker(true)}>
              <Text style={styles.dateText}>{capitalize(formatDate(date))}</Text>
            </Pressable>
          </View>

          <Stepper decreaseLabel="100 grammes de moins" increaseLabel="100 grammes de plus" onChange={step}>
            <View style={styles.value}>
              <TextField
                accessibilityLabel="Poids en kilos"
                style={[styles.input, { width: getInputWidth(input || formatWeight(DEFAULT_WEIGHT)) }]}
                value={input}
                onChangeText={setInput}
                placeholder={formatWeight(DEFAULT_WEIGHT)}
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                selectTextOnFocus
                maxLength={5}
                maxFontSizeMultiplier={1}
              />
              <Text style={styles.unit}>kg</Text>
            </View>
          </Stepper>

          {replacedWeight !== undefined && (
            <Text style={styles.hint}>Remplacera les {formatWeight(replacedWeight)} kg déjà notés ce jour-là.</Text>
          )}

          <Button title="Enregistrer" disabled={!isValid} onPress={save} />

          <View style={styles.actions}>
            {editedDate && (
              <TextButton
                title="Supprimer"
                color={colors.danger}
                onPress={() => {
                  removeWeight(editedDate);
                  onClose();
                }}
              />
            )}
            <TextButton title="Annuler" onPress={onClose} />
          </View>
        </Animated.View>
      )}
    </LayoutAnimationConfig>
  );
}

const styles = StyleSheet.create({
  step: { alignSelf: 'stretch', alignItems: 'center', gap: 18 },
  header: { alignItems: 'center', gap: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  date: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  dateText: { fontSize: 15, fontWeight: '600', color: colors.text },
  value: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  input: {
    padding: 0,
    textAlign: 'right',
    fontSize: 54,
    fontWeight: '700',
    letterSpacing: -2,
    color: colors.text,
  },
  unit: { fontSize: 22, fontWeight: '600', color: colors.text, marginTop: 18 },
  hint: { fontSize: 14, textAlign: 'center', color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: 8, marginTop: -8 },
});
