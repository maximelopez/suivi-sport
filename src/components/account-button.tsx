import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { colors } from '@/lib/theme';
import { useAccount } from '@/stores/account';

export function AccountButton() {
  const router = useRouter();
  const initial = useAccount((state) => state.user?.email.charAt(0).toUpperCase());
  // La sauvegarde ne se fait plus : on le signale par un point
  const needsAttention = useAccount(
    (state) => state.isExpired || (!!state.user && !!state.syncError && state.syncError !== 'network')
  );

  return (
    <PressableScale
      accessibilityLabel={needsAttention ? 'Compte, sauvegarde interrompue' : 'Compte'}
      style={styles.button}
      onPress={() => router.push('/account')}>
      <View style={[styles.avatar, !!initial && styles.avatarSignedIn]}>
        {initial ? (
          <Text allowFontScaling={false} style={styles.initial}>
            {initial}
          </Text>
        ) : (
          <SymbolView
            name={{ ios: 'person.fill', android: 'person', web: 'person' }}
            size={24}
            tintColor={colors.accent}
          />
        )}
      </View>
      {needsAttention && <View style={styles.dot} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  avatarSignedIn: { backgroundColor: colors.accent },
  initial: { fontSize: 18, fontWeight: '700', color: colors.onAccent },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.danger,
  },
});
