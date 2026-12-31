import { Pressable, StyleSheet } from 'react-native';

import { Card } from '@/components/card';
import { DayCircle } from '@/components/day-circle';
import { MonthCalendar, type CalendarDayProps } from '@/components/month-calendar';
import { formatDate, toDateKey } from '@/lib/date';
import { getDisplayStatus, STATUS_LABELS } from '@/lib/session-status';
import { useSessions } from '@/stores/sessions';

function CalendarDay({ date, marking, onPress }: CalendarDayProps) {
  const key = date?.dateString ?? '';
  const sessionStatus = useSessions((state) => state.sessions[key]);
  if (!date) return null;

  const today = toDateKey();
  const status = getDisplayStatus(key, sessionStatus, today);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={status ? `${formatDate(key)}, ${STATUS_LABELS[status]}` : formatDate(key)}
      accessibilityState={{ selected: !!marking?.selected }}
      onPress={() => onPress?.(date)}>
      <DayCircle day={date.day} status={status} isToday={key === today} isHighlighted={marking?.selected} />
    </Pressable>
  );
}

type SessionCalendarProps = {
  selectedDate: string;
  visibleMonth: string;
  onSelectDate: (date: string) => void;
  onChangeMonth: (month: string) => void;
};

export function SessionCalendar(props: SessionCalendarProps) {
  return (
    <Card style={styles.card}>
      <MonthCalendar dayComponent={CalendarDay} {...props} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 12 },
});
