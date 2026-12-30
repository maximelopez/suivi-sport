import { useColorScheme } from 'react-native';

const light = {
  background: '#F6F7F6',
  card: '#FFFFFF',
  text: '#141A16',
  textSecondary: '#5B655E',
  border: '#E3E7E4',
  accent: '#15803D',
  accentSoft: '#E3F4E9',
  onAccent: '#FFFFFF',
  missed: '#87918A',
  danger: '#B91C1C',
};

export type Colors = typeof light;

const dark: Colors = {
  background: '#0F1210',
  card: '#1A1F1C',
  text: '#F1F4F2',
  textSecondary: '#9BA69F',
  border: '#2A312D',
  accent: '#4ADE80',
  accentSoft: '#1F4A31',
  onAccent: '#0F1210',
  missed: '#7C8780',
  danger: '#F87171',
};

// Couleurs du mode clair ou sombre, selon le réglage du téléphone
export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

// Prépare les styles des deux modes et renvoie un hook qui donne les bons
export function createThemedStyles<T>(factory: (colors: Colors) => T) {
  const styles = { light: factory(light), dark: factory(dark) };
  return (): T => (useColorScheme() === 'dark' ? styles.dark : styles.light);
}
