import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesProvider } from './src/context/Favorites';
import { RootStackParamList, TabParamList } from './src/navigation';
import DishesScreen from './src/screens/DishesScreen';
import FavouritesScreen from './src/screens/FavouritesScreen';
import HomeScreen from './src/screens/HomeScreen';
import OutletScreen from './src/screens/OutletScreen';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.primary, card: colors.card, border: colors.line },
};

const tabIcon = (emoji: string) => ({ focused, color }: { focused: boolean; color: string }) => (
  <Text style={{ fontSize: 20, color, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
);

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.faint,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="Outlets" component={HomeScreen} options={{ tabBarIcon: tabIcon('🏪') }} />
      <Tab.Screen name="Dishes" component={DishesScreen} options={{ tabBarIcon: tabIcon('🔍') }} />
      <Tab.Screen name="Favourites" component={FavouritesScreen} options={{ tabBarIcon: tabIcon('♥') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <FavoritesProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <Stack.Navigator
            screenOptions={{
              headerTintColor: colors.ink,
              headerTitleStyle: { fontWeight: '700' },
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.bg },
              headerBackTitle: 'Back',
            }}
          >
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="Outlet" component={OutletScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </FavoritesProvider>
    </SafeAreaProvider>
  );
}
