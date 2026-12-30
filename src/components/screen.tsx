import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createThemedStyles } from '@/lib/theme';

type ScreenProps = { title: string; subtitle?: string; children: ReactNode };

export function Screen({ title, subtitle, children }: ScreenProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      keyboardShouldPersistTaps="handled">
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </ScrollView>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: 16, paddingBottom: 24, gap: 16 },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginHorizontal: 4, marginBottom: -12 },
    title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5, color: colors.text, marginHorizontal: 4 },
  })
);
