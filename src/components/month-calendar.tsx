import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Calendar, type DateData } from 'react-native-calendars';

import '@/lib/calendar-locale';
import { capitalize, formatMonth } from '@/lib/date';
import { colors } from '@/lib/theme';

export type CalendarDayProps = {
  date?: DateData;
  marking?: { selected?: boolean };
  onPress?: (date: DateData) => void;
};

type MonthCalendarProps = {
  selectedDate: string;
  visibleMonth: string;
  // Le dernier mois qu'on peut afficher, comme "2026-12"
  lastMonth?: string;
  dayComponent: (props: CalendarDayProps) => ReactNode;
  onSelectDate: (date: string) => void;
  onChangeMonth: (month: string) => void;
};

// Le calendrier de l'app : chaque écran choisit l'apparence de ses jours
export function MonthCalendar({
  selectedDate,
  visibleMonth,
  lastMonth,
  dayComponent,
  onSelectDate,
  onChangeMonth,
}: MonthCalendarProps) {
  const isLastMonth = visibleMonth === lastMonth;

  return (
    <Calendar
      initialDate={`${visibleMonth}-01`}
      firstDay={1}
      hideExtraDays
      disableArrowRight={isLastMonth}
      dayComponent={dayComponent}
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
          tintColor={direction === 'right' && isLastMonth ? colors.muted : colors.accent}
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
  );
}

const styles = StyleSheet.create({
  month: { fontSize: 17, fontWeight: '600', color: colors.text },
});
