import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, TextButton } from '@/components/button';
import { Card } from '@/components/card';
import { TextField } from '@/components/text-field';
import { getErrorKind, type AppwriteError } from '@/lib/appwrite';
import { confirmCode, replaceData, sendCode, signOut } from '@/lib/auth';
import { formatDate, toDateKey } from '@/lib/date';
import { hapticSuccess } from '@/lib/haptics';
import { sync } from '@/lib/sync';
import { colors } from '@/lib/theme';
import { useAccount } from '@/stores/account';

const RESEND_DELAY = 30_000;
const CODE_LENGTH = 6;
// Barre du haut fournie par le système
const HEADER_HEIGHT = Platform.OS === 'ios' ? 44 : 56;

const ERRORS: Record<AppwriteError, string> = {
  network: 'Pas de connexion à internet.',
  session: 'Reconnecte-toi pour continuer.',
  code: "Ce code n'est pas le bon, ou il a expiré.",
  email: "Cette adresse e-mail n'est pas valable.",
  'rate-limit': "Trop d'essais. Réessaie dans quelques minutes.",
  paused: 'Le projet Appwrite est en pause. Réactive-le dans la console.',
  setup: 'Appwrite refuse la demande. Vérifie les tables et leurs permissions dans la console.',
  unknown: "Quelque chose n'a pas marché. Réessaie plus tard.",
};

export default function AccountScreen() {
  const user = useAccount((state) => state.user);
  const pendingLogin = useAccount((state) => state.pendingLogin);
  const conflictUser = useAccount((state) => state.conflictUser);
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
      style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {user ? (
          <SignedIn email={user.email} />
        ) : conflictUser ? (
          <Conflict email={conflictUser.email} />
        ) : pendingLogin ? (
          <CodeForm email={pendingLogin.email} sentAt={pendingLogin.sentAt} />
        ) : (
          <EmailForm />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Lance une action, avec son état de chargement et son erreur
function useAction() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function run(action: () => Promise<void>) {
    setIsLoading(true);
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError(ERRORS[getErrorKind(e)]);
    } finally {
      setIsLoading(false);
    }
  }
  return { isLoading, error, run };
}

function EmailForm() {
  const isExpired = useAccount((state) => state.isExpired);
  const [email, setEmail] = useState('');
  const { isLoading, error, run } = useAction();
  const cleanEmail = email.trim().toLowerCase();
  const isValid = /^\S+@\S+\.\S+$/.test(cleanEmail);
  const submit = () => run(() => sendCode(cleanEmail));

  return (
    <Card style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        {isExpired ? 'Reconnecte-toi' : 'Sauvegarde tes données'}
      </Text>
      <Text style={styles.text}>
        {isExpired
          ? "Ta connexion a expiré. Tes données sont toujours sur ce téléphone, mais elles ne sont plus sauvegardées en ligne."
          : 'Retrouve tes séances et tes poids si tu changes de téléphone. Sans compte, l’app marche exactement pareil.'}
      </Text>
      <TextField
        accessibilityLabel="Adresse e-mail"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Ton adresse e-mail"
        placeholderTextColor={colors.textSecondary}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        returnKeyType="go"
        onSubmitEditing={() => isValid && !isLoading && submit()}
      />
      {error && <ErrorText>{error}</ErrorText>}
      <Button title={isLoading ? 'Envoi…' : 'Recevoir un code'} disabled={!isValid || isLoading} onPress={submit} />
      <Text style={styles.note}>
        Pas de mot de passe : tu reçois un code par e-mail. Tes données sont stockées en Allemagne, chez Appwrite, et
        toi seul y as accès depuis l’app.
      </Text>
    </Card>
  );
}

function CodeForm({ email, sentAt }: { email: string; sentAt: number }) {
  const [code, setCode] = useState('');
  const confirm = useAction();
  const resend = useAction();
  const canResend = useDelay(sentAt + RESEND_DELAY);
  const error = confirm.error ?? resend.error;

  function submit(value: string) {
    confirm.run(async () => {
      await confirmCode(value);
      hapticSuccess();
    });
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        Entre ton code
      </Text>
      <Text style={styles.text}>
        Envoyé à {email}. S’il n’arrive pas, regarde dans tes indésirables.
      </Text>
      <TextField
        accessibilityLabel="Code à 6 chiffres"
        style={[styles.input, styles.codeInput]}
        value={code}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
          setCode(digits);
          if (digits.length === CODE_LENGTH && digits !== code) submit(digits);
        }}
        placeholder="000000"
        placeholderTextColor={colors.muted}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        autoFocus
        maxFontSizeMultiplier={1.2}
      />
      {error && <ErrorText>{error}</ErrorText>}
      <Button
        title={confirm.isLoading ? 'Vérification…' : 'Se connecter'}
        disabled={code.length !== CODE_LENGTH || confirm.isLoading}
        onPress={() => submit(code)}
      />
      <View style={styles.links}>
        <TextButton
          title={canResend ? 'Renvoyer le code' : 'Code envoyé'}
          color={canResend ? colors.accent : undefined}
          onPress={() => {
            if (!canResend || resend.isLoading) return;
            setCode('');
            resend.run(() => sendCode(email));
          }}
        />
        <TextButton title="Changer d’adresse" onPress={() => useAccount.setState({ pendingLogin: null })} />
      </View>
    </Card>
  );
}

function Conflict({ email }: { email: string }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        Un autre compte est lié à ce téléphone
      </Text>
      <Text style={styles.text}>
        Les séances et les poids présents ici viennent d’un autre compte. Pour utiliser {email}, ils seront remplacés
        par ceux de ce compte.
      </Text>
      <Button title="Remplacer les données" onPress={replaceData} />
      <View style={styles.links}>
        <TextButton title="Annuler" onPress={signOut} />
      </View>
    </Card>
  );
}

function SignedIn({ email }: { email: string }) {
  const { isSyncing, syncError, lastSyncAt } = useAccount();

  return (
    <>
      <Card style={styles.card}>
        <View>
          <Text style={styles.label}>Connecté avec</Text>
          <Text style={styles.email}>{email}</Text>
        </View>
        <View style={styles.separator} />
        <View>
          <Text style={styles.label}>Sauvegarde en ligne</Text>
          <Text style={styles.status} accessibilityLiveRegion="polite">
            {isSyncing ? 'En cours…' : lastSyncAt ? `À jour ${formatSyncDate(lastSyncAt)}` : 'Pas encore faite'}
          </Text>
        </View>
        {syncError && !isSyncing && (
          <ErrorText>{`${ERRORS[syncError]} Tes données restent sur ce téléphone.`}</ErrorText>
        )}
        <Button title="Sauvegarder maintenant" variant="soft" disabled={isSyncing} onPress={sync} />
      </Card>
      <TextButton title="Se déconnecter" color={colors.danger} onPress={signOut} />
      <Text style={[styles.note, styles.centered]}>Tes données restent sur ce téléphone après la déconnexion.</Text>
    </>
  );
}

function ErrorText({ children }: { children: string }) {
  return (
    <Text style={styles.error} accessibilityLiveRegion="polite">
      {children}
    </Text>
  );
}

function formatSyncDate(time: number) {
  const date = new Date(time);
  const hour = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const day = toDateKey(date);
  return day === toDateKey() ? `à ${hour}` : `le ${formatDate(day)} à ${hour}`;
}

// Devient vrai une fois l'heure donnée passée
function useDelay(time: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, time - Date.now()));
    return () => clearTimeout(timer);
  }, [time]);
  return now >= time;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  card: { padding: 20, gap: 16 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.4, color: colors.text },
  text: { fontSize: 16, lineHeight: 23, color: colors.textSecondary },
  input: {
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: 18,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.background,
  },
  codeInput: { fontSize: 30, fontWeight: '700', letterSpacing: 10, textAlign: 'center' },
  error: { fontSize: 15, lineHeight: 21, color: colors.danger },
  note: { fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  centered: { textAlign: 'center' },
  links: { alignItems: 'center' },
  label: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  email: { fontSize: 18, lineHeight: 25, fontWeight: '600', color: colors.text },
  status: { fontSize: 18, lineHeight: 25, fontWeight: '600', color: colors.text },
  separator: { height: 1, backgroundColor: colors.separator },
});
