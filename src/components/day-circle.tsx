import { StyleSheet, Text, View } from 'react-native';
import Animated, { Keyframe, LayoutAnimationConfig, ZoomIn } from 'react-native-reanimated';

import type { DisplayStatus } from '@/lib/session-status';
import { colors } from '@/lib/theme';

// Le rond recouvre le chiffre en grandissant, avec un léger rebond
const circleEntering = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.5 }] },
  60: { opacity: 1, transform: [{ scale: 1.1 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(300);

// Le halo part de sa taille normale (36) et s'élargit (44)
const haloLargeEntering = new Keyframe({
  0: { transform: [{ scale: 36 / 44 }] },
  100: { transform: [{ scale: 1 }] },
}).duration(300);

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
        {isHighlighted && <Animated.View key="halo" entering={ZoomIn.duration(200)} style={styles.halo} />}
        {isHighlighted && status && (
          <Animated.View key="halo-large" entering={haloLargeEntering} style={styles.haloLarge} />
        )}
        <Text
          allowFontScaling={false}
          importantForAccessibility="no"
          style={[styles.text, isToday && styles.todayText, status === 'missed' && styles.missedText]}>
          {day}
        </Text>
        {status && (
          <Animated.View key={status} entering={circleEntering} style={[styles.circle, styles[status]]}>
            {status !== 'missed' && (
              <Text
                allowFontScaling={false}
                style={[styles.text, isToday && styles.todayText, styles[`${status}Text`]]}>
                {day}
              </Text>
            )}
          </Animated.View>
        )}
      </LayoutAnimationConfig>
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
  circle: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: { backgroundColor: colors.accent },
  planned: { borderWidth: 2, borderColor: colors.accentBright, backgroundColor: colors.card },
  missed: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.muted },
  text: { fontSize: 16, color: colors.text },
  todayText: { fontWeight: '700', color: colors.accent },
  doneText: { fontWeight: '700', color: colors.onAccent },
  plannedText: { fontWeight: '700' },
  missedText: { color: colors.textSecondary },
});
