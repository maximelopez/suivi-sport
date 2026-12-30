import DateTimePicker from '@react-native-community/datetimepicker';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { WeightChart } from '@/components/weight-chart';
import { capitalize, formatDate, formatShortDate, fromDateKey, toDateKey } from '@/lib/date';
import { createThemedStyles, useColors } from '@/lib/theme';
import { useWeights } from '@/stores/weights';

export default function WeightScreen() {
  const styles = useStyles();
  const colors = useColors();
  const [date, setDate] = useState(toDateKey());
  const [input, setInput] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  const weights = useWeights((state) => state.weights);
  const setWeight = useWeights((state) => state.setWeight);
  const removeWeight = useWeights((state) => state.removeWeight);

  // De la pesée la plus récente à la plus ancienne
  const dates = Object.keys(weights).sort().reverse();
  const lastDate = dates.at(0);

  // Accepte "75,4" et "75.4"
  const kg = Number(input.replace(',', '.'));
  const isValid = kg >= 20 && kg <= 400;

  function save() {
    setWeight(date, Math.round(kg * 10) / 10);
    setInput('');
    Keyboard.dismiss();
  }

  return (
    <Screen title="Poids">
      <Card style={styles.panel}>
        {lastDate && (
          <View style={styles.summary}>
            <Text style={styles.number}>
              {weights[lastDate].toLocaleString('fr-FR')}
              <Text style={styles.unit}> kg</Text>
            </Text>
            <Text style={styles.detail}>{formatDate(lastDate)}</Text>
          </View>
        )}
        <WeightChart weights={weights} />
      </Card>

      <Card style={styles.panel}>
        <Text style={styles.title}>Ajouter un poids</Text>

        <View style={styles.fields}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Date : ${formatDate(date)}`}
            style={styles.field}
            onPress={() => setShowPicker(!showPicker)}>
            <Text style={styles.fieldText}>{capitalize(formatShortDate(date))}</Text>
          </Pressable>

          <TextInput
            accessibilityLabel="Poids en kg"
            style={[styles.field, styles.fieldText]}
            value={input}
            onChangeText={setInput}
            placeholder="Poids en kg"
            placeholderTextColor={colors.textSecondary}
            keyboardType="decimal-pad"
          />
        </View>

        {showPicker && (
          <DateTimePicker
            value={fromDateKey(date)}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            accentColor={colors.accent}
            locale="fr-FR"
            maximumDate={new Date()}
            onValueChange={(_event, newDate) => {
              setShowPicker(false);
              setDate(toDateKey(newDate));
            }}
            onDismiss={() => setShowPicker(false)}
          />
        )}

        <Button title="Enregistrer" disabled={!isValid} onPress={save} />
      </Card>

      <Text style={[styles.title, styles.historyTitle]}>Historique</Text>

      <Card style={styles.list}>
        {dates.length === 0 && <Text style={styles.empty}>Aucun poids enregistré</Text>}
        {dates.map((item, i) => (
          <View key={item} style={[styles.row, i > 0 && styles.separator]}>
            <Text style={styles.rowDate}>{capitalize(formatDate(item))}</Text>
            <Text style={styles.rowWeight}>{weights[item].toLocaleString('fr-FR')} kg</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Supprimer la pesée du ${formatDate(item)}`}
              style={styles.remove}
              onPress={() => removeWeight(item)}>
              <SymbolView
                name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                size={20}
                tintColor={colors.danger}
              />
            </Pressable>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    panel: { gap: 14 },
    title: { fontSize: 17, fontWeight: '600', color: colors.text },
    summary: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
    number: { fontSize: 40, fontWeight: '700', letterSpacing: -1, color: colors.text },
    unit: { fontSize: 18, fontWeight: '600', letterSpacing: 0 },
    detail: { flexShrink: 1, fontSize: 14, color: colors.textSecondary },
    fields: { flexDirection: 'row', gap: 12 },
    field: {
      flex: 1,
      minWidth: 0,
      minHeight: 48,
      paddingHorizontal: 14,
      borderRadius: 12,
      justifyContent: 'center',
      backgroundColor: colors.background,
    },
    fieldText: { fontSize: 15, color: colors.text },
    historyTitle: { marginHorizontal: 4, marginBottom: -6 },
    list: { paddingVertical: 0, paddingRight: 4 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
    separator: { borderTopWidth: 1, borderTopColor: colors.border },
    rowDate: { flex: 1, fontSize: 15, color: colors.text },
    rowWeight: { fontSize: 15, fontWeight: '600', color: colors.text },
    remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    empty: { fontSize: 15, paddingVertical: 14, color: colors.textSecondary },
  })
);
