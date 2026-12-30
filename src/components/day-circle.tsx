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
    <View style={styles.cell}>
      {/* Le rond de sélection est ajouté ou retiré en entier : si seul son fond changeait, Android pouvait l'afficher carré */}
      {isHighlighted && <View style={status ? styles.haloLarge : styles.halo} />}
      <View key={status ?? 'none'} style={[styles.circle, status && styles[status]]}>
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
    cell: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
    halo: {
      position: 'absolute',
      top: 3,
      left: 3,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.accentSoft,
    },
    // Plus grand que le rond d'une séance, pour rester visible autour
    haloLarge: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.accentSoft,
    },
    circle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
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
