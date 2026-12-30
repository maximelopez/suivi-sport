import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { WeekStrip } from '@/components/week-strip';
import { capitalize, formatDate, formatMonth, toDateKey } from '@/lib/date';
import { createThemedStyles, useColors } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';
import { useWeights } from '@/stores/weights';

export default function HomeScreen() {
  const styles = useStyles();
  const colors = useColors();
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
    <Screen subtitle="Aujourd'hui" title={capitalize(formatDate(today))}>
      {isDoneToday ? (
        <View style={styles.doneBanner}>
          <Text style={styles.doneText}>Séance faite aujourd'hui</Text>
        </View>
      ) : (
        <Button
          title="J'y suis allé aujourd'hui"
          style={styles.mainButton}
          onPress={() => setSession(today, 'done')}
        />
      )}

      <WeekStrip today={today} />

      <Card style={styles.nextCard} onPress={() => router.navigate('/gym')}>
        <View style={styles.nextText}>
          <Text style={styles.label}>Prochaine séance</Text>
          <Text style={styles.nextDate}>
            {!nextDate
              ? 'Aucune séance prévue'
              : nextDate === today
                ? "Aujourd'hui"
                : capitalize(formatDate(nextDate))}
          </Text>
        </View>
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          size={20}
          tintColor={colors.textSecondary}
        />
      </Card>

      <View style={styles.row}>
        <Card style={styles.stat} onPress={() => router.navigate('/gym')}>
          <Text style={styles.label}>{monthCount > 1 ? 'Séances' : 'Séance'}</Text>
          <Text style={styles.number}>{monthCount}</Text>
          <Text style={styles.detail}>{formatMonth(currentMonth)}</Text>
        </Card>

        <Card style={styles.stat} onPress={() => router.navigate('/weight')}>
          <Text style={styles.label}>Dernier poids</Text>
          <Text style={styles.number} numberOfLines={1} adjustsFontSizeToFit>
            {lastWeightDate ? weights[lastWeightDate].toLocaleString('fr-FR') : '–'}
            {lastWeightDate && <Text style={styles.unit}> kg</Text>}
          </Text>
          <Text style={styles.detail}>{lastWeightDate ? formatDate(lastWeightDate) : 'À renseigner'}</Text>
        </Card>
      </View>
    </Screen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    mainButton: { minHeight: 60, borderRadius: 16 },
    doneBanner: {
      minHeight: 60,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accentSoft,
    },
    doneText: { fontSize: 16, fontWeight: '600', color: colors.text },
    nextCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 20 },
    nextText: { flex: 1, gap: 4 },
    nextDate: { fontSize: 22, fontWeight: '700', color: colors.text },
    row: { flexDirection: 'row', gap: 16 },
    stat: { flex: 1, padding: 20, gap: 8 },
    label: { fontSize: 15, color: colors.textSecondary },
    number: { fontSize: 44, lineHeight: 52, height: 52, fontWeight: '700', letterSpacing: -1, color: colors.text },
    unit: { fontSize: 18, fontWeight: '600', letterSpacing: 0 },
    detail: { fontSize: 14, color: colors.textSecondary },
  })
);
