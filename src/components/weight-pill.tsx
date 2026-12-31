import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/lib/theme';

// Évolution du poids. Même couleur à la hausse et à la baisse : l'app ne juge pas.
export function WeightPill({ text }: { text: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.text} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // La marge négative garde la hauteur d'une ligne de texte, sans couper la pastille
  pill: {
    marginVertical: -3,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: colors.weightSoft,
  },
  text: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.weightText },
});
