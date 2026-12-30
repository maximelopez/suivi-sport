import { Tabs } from 'expo-router/js-tabs';
import { SymbolView } from 'expo-symbols';

import { TabBar } from '@/components/tab-bar';
import { colors } from '@/lib/theme';

export default function TabsLayout() {
  return (
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size }) => (
              <SymbolView name={{ ios: 'house.fill', android: 'home', web: 'home' }} size={size} tintColor={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="calendar"
          options={{
            title: 'Calendrier',
            tabBarIcon: ({ color, size }) => (
              <SymbolView
                name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                size={size}
                tintColor={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="weight"
          options={{
            title: 'Poids',
            tabBarIcon: ({ color, size }) => (
              <SymbolView
                name={{ ios: 'chart.line.uptrend.xyaxis', android: 'show_chart', web: 'show_chart' }}
                size={size}
                tintColor={color}
              />
            ),
          }}
        />
      </Tabs>
  );
}
