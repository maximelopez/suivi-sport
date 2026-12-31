import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/card';
import { useMonthRecap } from '@/hooks/use-month-recap';
import { colors } from '@/lib/theme';
import { formatRecapTitle } from '@/lib/recap';
import { formatWeightChange } from '@/lib/weight';

// Ouvre le bilan d'un mois. N'affiche rien si le mois est vide.
export function RecapCard({ month }: { month: string }) {
  const router = useRouter();
  const { count, weight } = useMonthRecap(month);
  if (count === 0 && !weight) return null;

  const detail = `${count} ${count > 1 ? 'séances' : 'séance'}`;

  return (
    <Card style={styles.card} onPress={() => router.push({ pathname: '/recap/[month]', params: { month } })}>
      <View style={styles.icon}>
        <SymbolView
          name={{ ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' }}
          size={24}
          tintColor={colors.accent}
        />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>{formatRecapTitle(month)}</Text>
        <Text style={styles.detail}>{weight ? `${detail}, ${formatWeightChange(weight.change)}` : detail}</Text>
      </View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
        size={22}
        tintColor={colors.muted}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  texts: { flex: 1 },
  title: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: -0.2, color: colors.text },
  detail: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
});
