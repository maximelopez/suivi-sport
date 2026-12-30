import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, TextButton } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SessionCalendar } from '@/components/session-calendar';
import { useToday } from '@/hooks/use-today';
import { capitalize, formatDate } from '@/lib/date';
import { hapticSuccess, hapticTick } from '@/lib/haptics';
import { getDisplayStatus, STATUS_LABELS } from '@/lib/session-status';
import { colors } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';

export default function GymScreen() {
  const today = useToday();
  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleMonth, setVisibleMonth] = useState(today.slice(0, 7));

  const sessions = useSessions((state) => state.sessions);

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
        onSelectDate={(date) => {
          hapticTick();
          setSelectedDate(date);
        }}
        onChangeMonth={setVisibleMonth}
      />

      <DayCard date={selectedDate} today={today} />

      <View style={styles.historyHeader}>
        <Text style={styles.title} accessibilityRole="header">
          Historique
        </Text>
        {doneDates.length > 0 && (
          <Text style={styles.count}>
            {doneDates.length} {doneDates.length > 1 ? 'séances' : 'séance'} ce mois
          </Text>
        )}
      </View>

      <Card style={styles.list}>
        {doneDates.length === 0 && <Text style={styles.empty}>Aucune séance faite ce mois</Text>}
        {doneDates.map((date, i) => (
          <Text key={date} style={[styles.item, i > 0 && styles.separator]}>
            {capitalize(formatDate(date))}
          </Text>
        ))}
      </Card>
    </Screen>
  );
}

// Le jour choisi, avec l'action qui correspond à sa date
function DayCard({ date, today }: { date: string; today: string }) {
  const status = useSessions((state) => state.sessions[date]);
  const setSession = useSessions((state) => state.setSession);
  const removeSession = useSessions((state) => state.removeSession);

  const displayStatus = getDisplayStatus(date, status, today);
  const isFuture = date > today;
  const canCancel = status === 'done' || (status === 'planned' && isFuture);

  function cancel() {
    hapticTick();
    removeSession(date);
  }

  return (
    <Card style={styles.panel}>
      <View style={styles.panelText}>
        <Text style={styles.title}>{capitalize(formatDate(date))}</Text>
        <Text style={styles.status}>
          {displayStatus ? STATUS_LABELS[displayStatus] : date === today ? "Aujourd'hui" : 'Aucune séance'}
        </Text>
      </View>

      {canCancel ? (
        <Button title="Annuler la séance" variant="soft" onPress={cancel} />
      ) : (
        <Button
          title={isFuture ? 'Prévoir une séance' : "J'y suis allé"}
          onPress={() => {
            hapticSuccess();
            setSession(date, isFuture ? 'planned' : 'done');
          }}
        />
      )}

      {/* Séance prévue aujourd'hui ou manquée : on peut aussi la retirer du calendrier */}
      {status === 'planned' && !isFuture && <TextButton title="Retirer du calendrier" onPress={cancel} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  panel: { gap: 14, paddingHorizontal: 16, paddingBottom: 16 },
  panelText: { paddingHorizontal: 4 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3, color: colors.text },
  status: { fontSize: 15, lineHeight: 20, color: colors.textSecondary },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingTop: 8,
  },
  count: { fontSize: 15, color: colors.textSecondary },
  list: { paddingVertical: 0, paddingHorizontal: 20 },
  item: { fontSize: 16, lineHeight: 21, paddingVertical: 15, color: colors.text },
  separator: { borderTopWidth: 1, borderTopColor: colors.separator },
  empty: { fontSize: 16, lineHeight: 21, paddingVertical: 15, color: colors.textSecondary },
});
