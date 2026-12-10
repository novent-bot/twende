
import { Tabs } from 'expo-router';
import { Text, StyleSheet, type ColorValue } from 'react-native';

const GREEN = '#78947F';

function TabIcon({
  symbol,
  color,
}: {
  symbol: string;
  color: ColorValue;
}) {
  return <Text style={[styles.icon, { color }]}>{symbol}</Text>;
}

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: GREEN,
        tabBarInactiveTintColor: '#858B86',
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.tabBar,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'InÃ­cio',
          tabBarIcon: ({ color }) => (
            <TabIcon symbol="âŒ‚" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color }) => (
            <TabIcon symbol="âŒ•" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="messages"
        options={{
          title: 'Mensagens',
          tabBarIcon: ({ color }) => (
            <TabIcon symbol="âœ‰" color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => (
            <TabIcon symbol="â—¯" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 68,
    paddingTop: 6,
    paddingBottom: 7,
    backgroundColor: '#FFFFFF',
    borderTopColor: '#E8ECE8',
    borderTopWidth: 1,
  },
  icon: {
    fontSize: 22,
    textAlign: 'center',
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
});


