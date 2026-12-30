import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { DayCircle } from '@/components/day-circle';
import { fromDateKey, getWeek } from '@/lib/date';
import { getDisplayStatus } from '@/lib/session-status';
import { createThemedStyles } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';

const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export function WeekStrip({ today }: { today: string }) {
  const styles = useStyles();
  const sessions = useSessions((state) => state.sessions);

  return (
    <Card style={styles.card}>
      <Text style={styles.label}>Cette semaine</Text>
      <View style={styles.week}>
        {getWeek(today).map((date, i) => (
          <View key={date} style={styles.day}>
            <Text style={styles.letter}>{DAY_LETTERS[i]}</Text>
            <DayCircle
              day={fromDateKey(date).getDate()}
              status={getDisplayStatus(date, sessions[date], today)}
              isToday={date === today}
              isHighlighted={date === today}
            />
          </View>
        ))}
      </View>
    </Card>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: { gap: 12, paddingHorizontal: 12 },
    label: { fontSize: 15, color: colors.textSecondary, marginHorizontal: 4 },
    week: { flexDirection: 'row' },
    day: { flex: 1, alignItems: 'center', gap: 4 },
    letter: { fontSize: 13, color: colors.textSecondary },
  })
);
