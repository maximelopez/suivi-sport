import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/card';
import { colors } from '@/lib/theme';

// Un chiffre clé, avec son nom au-dessus et une précision en dessous
export function StatCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.label}>{detail}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, gap: 2 },
  label: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  value: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5, color: colors.text },
});
