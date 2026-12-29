import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { formatDate, formatMonth, toDateKey } from '@/lib/date';
import { useSessions } from '@/stores/sessions';
import { useWeights } from '@/stores/weights';

export default function HomeScreen() {
  const router = useRouter();
  const today = toDateKey();
  const currentMonth = today.slice(0, 7);

  const sessions = useSessions((state) => state.sessions);
  const setSession = useSessions((state) => state.setSession);
  const weights = useWeights((state) => state.weights);

  const isDoneToday = sessions[today] === 'done';

  const sessionDates = Object.keys(sessions).sort();
  const nextDate = sessionDates.find((date) => date >= today && sessions[date] === 'planned');
  const monthCount = sessionDates.filter(
    (date) => date.startsWith(currentMonth) && sessions[date] === 'done'
  ).length;

  const lastWeightDate = Object.keys(weights).sort().at(-1);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.date}>{formatDate(today)}</Text>

      <Pressable
        style={[styles.button, isDoneToday && styles.buttonDone]}
        disabled={isDoneToday}
        onPress={() => setSession(today, 'done')}>
        <Text style={[styles.buttonText, isDoneToday && styles.buttonTextDone]}>
          {isDoneToday ? "Séance faite aujourd'hui" : "J'y suis allé aujourd'hui"}
        </Text>
      </Pressable>

      <Pressable style={styles.card} onPress={() => router.navigate('/gym')}>
        <Text style={styles.label}>Prochaine séance</Text>
        <Text style={styles.value}>
          {!nextDate ? 'Aucune séance prévue' : nextDate === today ? "Aujourd'hui" : formatDate(nextDate)}
        </Text>
      </Pressable>

      <Pressable style={styles.card} onPress={() => router.navigate('/gym')}>
        <Text style={styles.label}>Séances en {formatMonth(currentMonth)}</Text>
        <Text style={styles.value}>{monthCount}</Text>
      </Pressable>

      <Pressable style={styles.card} onPress={() => router.navigate('/weight')}>
        <Text style={styles.label}>Dernier poids</Text>
        <Text style={styles.value}>
          {lastWeightDate ? `${weights[lastWeightDate].toLocaleString('fr-FR')} kg` : 'Aucun poids enregistré'}
        </Text>
        {lastWeightDate && <Text style={styles.label}>{formatDate(lastWeightDate)}</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  date: { fontSize: 18, fontWeight: '600' },
  button: { padding: 18, borderRadius: 10, alignItems: 'center', backgroundColor: '#16a34a' },
  buttonDone: { backgroundColor: '#dcfce7' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#ffffff' },
  buttonTextDone: { color: '#166534' },
  card: { padding: 16, borderRadius: 10, gap: 4, backgroundColor: '#ffffff' },
  label: { color: '#6b7280' },
  value: { fontSize: 20, fontWeight: '600' },
});