import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Sheet } from '@/components/sheet';
import { Stepper } from '@/components/stepper';
import { colors } from '@/lib/theme';
import { useSettings } from '@/stores/settings';

export function GoalSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const weeklyGoal = useSettings((state) => state.weeklyGoal);
  const setWeeklyGoal = useSettings((state) => state.setWeeklyGoal);

  return (
    <Sheet isOpen={isOpen} onClose={onClose}>
      <Text style={styles.title} accessibilityRole="header">
        Objectif par semaine
      </Text>
      <Stepper
        decreaseLabel="Une séance de moins"
        increaseLabel="Une séance de plus"
        onChange={(direction) => setWeeklyGoal(weeklyGoal + direction)}>
        <View style={styles.value}>
          <Text style={styles.number}>{weeklyGoal}</Text>
          <Text style={styles.unit}>{weeklyGoal > 1 ? 'séances' : 'séance'}</Text>
        </View>
      </Stepper>
      <Button title="Terminé" onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  value: { alignItems: 'center' },
  number: { fontSize: 64, lineHeight: 70, fontWeight: '700', letterSpacing: -2, color: colors.text },
  unit: { fontSize: 15, color: colors.textSecondary },
});
