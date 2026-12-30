import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { Calendar, type DateData } from 'react-native-calendars';

import { Card } from '@/components/card';
import { DayCircle } from '@/components/day-circle';
import '@/lib/calendar-locale';
import { capitalize, formatDate, toDateKey } from '@/lib/date';
import { getDisplayStatus, type DisplayStatus } from '@/lib/session-status';
import { createThemedStyles, useColors } from '@/lib/theme';
import { useSessions } from '@/stores/sessions';

const LEGEND: { status: DisplayStatus; label: string }[] = [
  { status: 'done', label: 'Faite' },
  { status: 'planned', label: 'Prévue' },
  { status: 'missed', label: 'Manquée' },
];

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
  const statusLabel = LEGEND.find((item) => item.status === status)?.label;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={statusLabel ? `${formatDate(key)}, séance ${statusLabel}` : formatDate(key)}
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
  const styles = useStyles();
  const colors = useColors();
  const scheme = useColorScheme();

  return (
    <Card style={styles.card}>
      <Calendar
        // Le calendrier garde ses couleurs en mémoire : on le recrée si le mode change
        key={scheme}
        initialDate={`${visibleMonth}-01`}
        firstDay={1}
        hideExtraDays
        dayComponent={CalendarDay}
        markedDates={{ [selectedDate]: { selected: true } }}
        onDayPress={(day) => onSelectDate(day.dateString)}
        onMonthChange={(month) => onChangeMonth(month.dateString.slice(0, 7))}
        renderHeader={(date) => (
          <Text style={styles.month}>
            {capitalize(
              new Date(date.getFullYear(), date.getMonth(), 1).toLocaleDateString('fr-FR', {
                month: 'long',
                year: 'numeric',
              })
            )}
          </Text>
        )}
        renderArrow={(direction) => (
          <SymbolView
            name={
              direction === 'left'
                ? { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }
                : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
            }
            size={20}
            tintColor={colors.text}
          />
        )}
        theme={{
          calendarBackground: colors.card,
          textSectionTitleColor: colors.textSecondary,
          textDayHeaderFontSize: 13,
          weekVerticalMargin: 1,
        }}
      />
      <View style={styles.legend}>
        {LEGEND.map(({ status, label }) => (
          <View key={status} style={styles.legendItem}>
            <View style={[styles.dot, styles[status]]} />
            <Text style={styles.legendText}>{label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: { paddingHorizontal: 8, paddingTop: 8, gap: 12 },
    month: { fontSize: 17, fontWeight: '600', color: colors.text },
    legend: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    legendText: { fontSize: 13, color: colors.textSecondary },
    dot: { width: 12, height: 12, borderRadius: 6 },
    done: { backgroundColor: colors.accent },
    planned: { borderWidth: 2, borderColor: colors.accent },
    missed: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.missed },
  })
);
