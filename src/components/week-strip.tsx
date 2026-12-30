import { StyleSheet, Text, View } from 'react-native';

import { DayCircle } from '@/components/day-circle';
import { fromDateKey } from '@/lib/date';
import { getDisplayStatus } from '@/lib/session-status';
import { colors } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';

const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export function WeekStrip({ week, today }: { week: string[]; today: string }) {
  const sessions = useSessions((state) => state.sessions);

  return (
    <View style={styles.week}>
      {week.map((date, i) => {
        const status = getDisplayStatus(date, sessions[date], today);
        return (
          <View key={date} style={styles.day}>
            <Text style={styles.letter}>{DAY_LETTERS[i]}</Text>
            <DayCircle
              day={fromDateKey(date).getDate()}
              status={status}
              isToday={date === today}
              isHighlighted={date === today && !status}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { alignSelf: 'stretch', flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 2 },
  letter: { fontSize: 13, fontWeight: '500', color: colors.textSecondary },
});
