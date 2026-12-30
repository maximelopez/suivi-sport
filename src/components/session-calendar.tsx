import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Calendar, type DateData } from 'react-native-calendars';

import { Card } from '@/components/card';
import { DayCircle } from '@/components/day-circle';
import '@/lib/calendar-locale';
import { capitalize, formatDate, formatMonth, toDateKey } from '@/lib/date';
import { getDisplayStatus, STATUS_LABELS } from '@/lib/session-status';
import { colors } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';

type CalendarDayProps = {
  date?: DateData;
  marking?: { selected?: boolean };
  onPress?: (date: DateData) => void;
};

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

export function SessionCalendar({ selectedDate, visibleMonth, onSelectDate, onChangeMonth }: SessionCalendarProps) {
  return (
    <Card style={styles.card}>
      <Calendar
        initialDate={`${visibleMonth}-01`}
        firstDay={1}
        hideExtraDays
        dayComponent={CalendarDay}
        markedDates={{ [selectedDate]: { selected: true } }}
        onDayPress={(day) => onSelectDate(day.dateString)}
        onMonthChange={(month) => onChangeMonth(month.dateString.slice(0, 7))}
        renderHeader={() => <Text style={styles.month}>{capitalize(formatMonth(visibleMonth))}</Text>}
        renderArrow={(direction) => (
          <SymbolView
            name={
              direction === 'left'
                ? { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }
                : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
            }
            size={24}
            tintColor={colors.accent}
          />
        )}
        theme={{
          calendarBackground: colors.card,
          textSectionTitleColor: colors.textSecondary,
          textDayHeaderFontSize: 13,
          textDayHeaderFontWeight: '500',
          weekVerticalMargin: 0,
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 12 },
  month: { fontSize: 17, fontWeight: '600', color: colors.text },
});
