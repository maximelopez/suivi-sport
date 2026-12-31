import { Platform, TextInput, type TextInputProps } from 'react-native';

import { colors } from '@/lib/theme';

// Un champ de texte avec le curseur et la sélection aux couleurs de l'app
export function TextField(props: TextInputProps) {
  return (
    <TextInput
      cursorColor={colors.accent}
      selectionHandleColor={colors.accent}
      // Sur iPhone, cette couleur sert aussi au curseur et le système l'éclaircit pour la sélection
      selectionColor={Platform.OS === 'ios' ? colors.accent : colors.selection}
      {...props}
    />
  );
}
