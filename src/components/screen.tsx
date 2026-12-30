import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR_SPACE } from '@/components/tab-bar';
import { colors } from '@/lib/theme';

type ScreenProps = { title: string; subtitle?: string; action?: ReactNode; children: ReactNode };

export function Screen({ title, subtitle, action, children }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + TAB_BAR_SPACE },
      ]}>
      <View style={styles.header}>
        <View style={styles.titles}>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Text>
        </View>
        {action}
      </View>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 16, gap: 14 },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingBottom: 4,
  },
  titles: { flexShrink: 1 },
  subtitle: { fontSize: 15, lineHeight: 20, fontWeight: '500', color: colors.textSecondary },
  title: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: -0.8, color: colors.text },
});
