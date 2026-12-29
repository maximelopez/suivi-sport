import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';

import '@/lib/calendar-locale';
import { formatDate, formatMonth, toDateKey } from '@/lib/date';
import { useSessions, type SessionStatus } from '@/stores/sessions';

const COLORS = { done: '#16a34a', planned: '#2563eb', missed: '#dc2626' };

function getColor(date: string, status: SessionStatus, today: string) {
  if (status === 'done') return COLORS.done;
  return date < today ? COLORS.missed : COLORS.planned;
}

export default function GymScreen() {
  const today = toDateKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleMonth, setVisibleMonth] = useState(today.slice(0, 7));

  const sessions = useSessions((state) => state.sessions);
  const setSession = useSessions((state) => state.setSession);
  const removeSession = useSessions((state) => state.removeSession);

  const selectedStatus = sessions[selectedDate];

  // Séances faites du mois affiché, de la plus récente à la plus ancienne
  const doneDates = Object.keys(sessions)
    .filter((date) => sessions[date] === 'done' && date.startsWith(visibleMonth))
    .sort()
    .reverse();

  const markedDates: Record<string, object> = {};
  for (const [date, status] of Object.entries(sessions)) {
    markedDates[date] = {
      customStyles: {
        container: { backgroundColor: getColor(date, status, today) },
        text: { color: '#ffffff' },
      },
    };
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Calendar
        firstDay={1}
        markingType="custom"
        markedDates={markedDates}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        onMonthChange={(month) => setVisibleMonth(month.dateString.slice(0, 7))}
      />

      <View style={styles.panel}>
        <Text style={styles.title}>{formatDate(selectedDate)}</Text>

        {selectedDate <= today && selectedStatus !== 'done' && (
          <Pressable
            style={[styles.button, { backgroundColor: COLORS.done }]}
            onPress={() => setSession(selectedDate, 'done')}>
            <Text style={styles.buttonText}>J'y suis allé</Text>
          </Pressable>
        )}

        {selectedDate >= today && !selectedStatus && (
          <Pressable
            style={[styles.button, { backgroundColor: COLORS.planned }]}
            onPress={() => setSession(selectedDate, 'planned')}>
            <Text style={styles.buttonText}>Prévoir une séance</Text>
          </Pressable>
        )}

        {selectedStatus && (
          <Pressable style={styles.button} onPress={() => removeSession(selectedDate)}>
            <Text style={styles.removeText}>Supprimer la séance</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.panel}>
        <Text style={styles.title}>Historique : {formatMonth(visibleMonth)}</Text>
        <Text>
          {doneDates.length} {doneDates.length > 1 ? 'séances faites' : 'séance faite'}
        </Text>
        {doneDates.map((date) => (
          <Text key={date} style={styles.historyRow}>
            {formatDate(date)}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  panel: { gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  button: { padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  historyRow: { paddingVertical: 8 },
  removeText: { color: COLORS.missed, fontWeight: '600' },
});