import { Tabs } from 'expo-router/js-tabs';

export default function RootLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="gym" options={{ title: 'Salle' }} />
      <Tabs.Screen name="weight" options={{ title: 'Poids' }} />
    </Tabs>
  );
}