import { StyleSheet, Text, View } from 'react-native';
import Animated, { LayoutAnimationConfig, ZoomIn } from 'react-native-reanimated';

import type { DisplayStatus } from '@/lib/session-status';
import { colors } from '@/lib/theme';

type DayCircleProps = {
  day: number;
  status?: DisplayStatus;
  isToday?: boolean;
  isHighlighted?: boolean;
};

export function DayCircle({ day, status, isToday, isHighlighted }: DayCircleProps) {
  return (
    <View style={styles.cell}>
      {/* Les ronds sont ajoutés ou retirés en entier : si seul leur fond changeait, Android pouvait les afficher carrés.
          Ils grandissent quand le jour change, mais pas au premier affichage. */}
      <LayoutAnimationConfig skipEntering>
        {isHighlighted && (
          <Animated.View
            key={status ? 'large' : 'small'}
            entering={ZoomIn.duration(200)}
            style={status ? styles.haloLarge : styles.halo}
          />
        )}
        {status && (
          <Animated.View
            key={status}
            entering={ZoomIn.springify().damping(14)}
            style={[styles.circle, styles[status]]}
          />
        )}
      </LayoutAnimationConfig>
      <Text
        allowFontScaling={false}
        style={[styles.text, isToday && styles.todayText, status && styles[`${status}Text`]]}>
        {day}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    top: 4,
    left: 4,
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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accentSoft,
  },
  circle: { position: 'absolute', top: 4, left: 4, width: 36, height: 36, borderRadius: 18 },
  done: { backgroundColor: colors.accent },
  planned: { borderWidth: 2, borderColor: colors.accentBright, backgroundColor: colors.card },
  missed: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.muted },
  text: { fontSize: 16, color: colors.text },
  todayText: { fontWeight: '700', color: colors.accent },
  doneText: { fontWeight: '700', color: colors.onAccent },
  plannedText: { fontWeight: '700' },
  missedText: { color: colors.textSecondary },
});
