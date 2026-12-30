import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { colors } from '@/lib/theme';
import { useAccount } from '@/stores/account';

export function AccountButton() {
  const router = useRouter();
  // La sauvegarde ne se fait plus : on le signale par un point
  const needsAttention = useAccount((state) => state.isExpired || (!!state.user && !!state.syncError && state.syncError !== 'network'));

  return (
    <PressableScale
      accessibilityLabel={needsAttention ? 'Compte, sauvegarde interrompue' : 'Compte'}
      style={styles.button}
      onPress={() => router.push('/account')}>
      <SymbolView
        name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }}
        size={30}
        tintColor={colors.textSecondary}
      />
      {needsAttention && <View style={styles.dot} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.danger,
  },
});
