import { StyleSheet, Text, View } from 'react-native';

import type { DisplayStatus } from '@/lib/session-status';
import { createThemedStyles } from '@/lib/theme';

type DayCircleProps = {
  day: number;
  status?: DisplayStatus;
  isToday?: boolean;
  isHighlighted?: boolean;
};

export function DayCircle({ day, status, isToday, isHighlighted }: DayCircleProps) {
  const styles = useStyles();

  return (
    <View style={[styles.halo, isHighlighted && styles.highlighted]}>
      <View style={[styles.circle, status && styles[status]]}>
        <Text
          allowFontScaling={false}
          style={[styles.text, isToday && styles.todayText, status && styles[`${status}Text`]]}>
          {day}
        </Text>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    halo: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
    highlighted: { backgroundColor: colors.accentSoft },
    circle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    done: { backgroundColor: colors.accent },
    planned: { borderWidth: 2, borderColor: colors.accent },
    missed: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.missed },
    text: { fontSize: 15, color: colors.text },
    todayText: { fontWeight: '700' },
    doneText: { color: colors.onAccent, fontWeight: '600' },
    plannedText: { fontWeight: '600' },
    missedText: { color: colors.textSecondary },
  })
);
