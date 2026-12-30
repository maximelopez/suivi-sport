import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SessionCalendar } from '@/components/session-calendar';
import { capitalize, formatDate, toDateKey } from '@/lib/date';
import { createThemedStyles } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';

export default function GymScreen() {
  const styles = useStyles();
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

  return (
    <Screen title="Salle">
      <SessionCalendar
        selectedDate={selectedDate}
        visibleMonth={visibleMonth}
        onSelectDate={setSelectedDate}
        onChangeMonth={setVisibleMonth}
      />

      <Card style={styles.panel}>
        <Text style={styles.title}>{capitalize(formatDate(selectedDate))}</Text>
        <View style={styles.actions}>
          {selectedDate <= today && selectedStatus !== 'done' && (
            <Button title="J'y suis allé" style={styles.action} onPress={() => setSession(selectedDate, 'done')} />
          )}
          {selectedDate >= today && !selectedStatus && (
            <Button
              title="Prévoir"
              variant="outline"
              style={styles.action}
              onPress={() => setSession(selectedDate, 'planned')}
            />
          )}
          {selectedStatus && (
            <Button
              title="Supprimer"
              variant="danger"
              style={styles.action}
              onPress={() => removeSession(selectedDate)}
            />
          )}
        </View>
      </Card>

      <View style={styles.historyHeader}>
        <Text style={styles.title}>Historique</Text>
        <Text style={styles.count}>
          {doneDates.length} {doneDates.length > 1 ? 'séances faites' : 'séance faite'}
        </Text>
      </View>

      <Card style={styles.list}>
        {doneDates.length === 0 && <Text style={styles.empty}>Aucune séance faite ce mois-ci</Text>}
        {doneDates.map((date, i) => (
          <Text key={date} style={[styles.item, i > 0 && styles.separator]}>
            {capitalize(formatDate(date))}
          </Text>
        ))}
      </Card>
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    panel: { gap: 14 },
    title: { fontSize: 17, fontWeight: '600', color: colors.text },
    actions: { flexDirection: 'row', gap: 12 },
    action: { flex: 1 },
    historyHeader: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      marginHorizontal: 4,
      marginBottom: -6,
    },
    count: { fontSize: 14, color: colors.textSecondary },
    list: { paddingVertical: 0 },
    item: { fontSize: 15, paddingVertical: 14, color: colors.text },
    separator: { borderTopWidth: 1, borderTopColor: colors.border },
    empty: { fontSize: 15, paddingVertical: 14, color: colors.textSecondary },
  })
);
