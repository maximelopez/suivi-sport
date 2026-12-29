import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { WeightChart } from '@/components/weight-chart';
import { formatDate, fromDateKey, toDateKey } from '@/lib/date';
import { useWeights } from '@/stores/weights';

export default function WeightScreen() {
  const [date, setDate] = useState(toDateKey());
  const [input, setInput] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  const weights = useWeights((state) => state.weights);
  const setWeight = useWeights((state) => state.setWeight);
  const removeWeight = useWeights((state) => state.removeWeight);

  // De la pesée la plus récente à la plus ancienne
  const dates = Object.keys(weights).sort().reverse();

  // Accepte "75,4" et "75.4"
  const kg = Number(input.replace(',', '.'));
  const isValid = kg >= 20 && kg <= 400;

  function save() {
    setWeight(date, Math.round(kg * 10) / 10);
    setInput('');
    Keyboard.dismiss();
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.panel}>
        <Text style={styles.title}>Ajouter un poids</Text>

        <Pressable style={styles.field} onPress={() => setShowPicker(!showPicker)}>
          <Text>{formatDate(date)}</Text>
        </Pressable>

        {showPicker && (
          <DateTimePicker
            value={fromDateKey(date)}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            locale="fr-FR"
            maximumDate={new Date()}
            onValueChange={(_event, newDate) => {
              setShowPicker(false);
              setDate(toDateKey(newDate));
            }}
            onDismiss={() => setShowPicker(false)}
          />
        )}

        <TextInput
          style={styles.field}
          value={input}
          onChangeText={setInput}
          placeholder="Poids en kg, ex. 75,4"
          placeholderTextColor="#6b7280"
          keyboardType="decimal-pad"
        />

        <Pressable
          style={[styles.button, !isValid && styles.disabled]}
          disabled={!isValid}
          onPress={save}>
          <Text style={styles.buttonText}>Enregistrer</Text>
        </Pressable>
      </View>

      <View style={styles.panel}>
        <Text style={styles.title}>Évolution</Text>
        <WeightChart weights={weights} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.title}>Historique</Text>
        {dates.length === 0 && <Text>Aucun poids enregistré</Text>}
        {dates.map((item) => (
          <View key={item} style={styles.row}>
            <Text style={styles.rowDate}>{formatDate(item)}</Text>
            <Text style={styles.rowWeight}>{weights[item].toLocaleString('fr-FR')} kg</Text>
            <Pressable hitSlop={12} onPress={() => removeWeight(item)}>
              <Text style={styles.removeText}>Supprimer</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 24 },
  panel: { gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  field: { padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#ffffff' },
  button: { padding: 14, borderRadius: 10, alignItems: 'center', backgroundColor: '#2563eb' },
  disabled: { opacity: 0.4 },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rowDate: { flex: 1 },
  rowWeight: { fontWeight: '600' },
  removeText: { color: '#dc2626' },
});