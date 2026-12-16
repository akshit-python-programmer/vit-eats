import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/Auth';
import { FavoritesProvider } from './src/context/Favorites';
import { RootStackParamList, TabParamList } from './src/navigation';
import DishesScreen from './src/screens/DishesScreen';
import FavouritesScreen from './src/screens/FavouritesScreen';
import HomeScreen from './src/screens/HomeScreen';
import OutletScreen from './src/screens/OutletScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SetupNeededScreen from './src/screens/SetupNeededScreen';
import SignInScreen from './src/screens/SignInScreen';
import VerifyEmailScreen from './src/screens/VerifyEmailScreen';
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
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: tabIcon('👤') }} />
    </Tab.Navigator>
  );
}

/** Decides what to show: setup help, sign-in, email verification, or the app. */
function Gate() {
  const auth = useAuth();
  if (!auth.configured) return <SetupNeededScreen />;
  if (auth.initialising) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>🍛</Text>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!auth.user) return <SignInScreen />;
  if (!auth.verified) return <VerifyEmailScreen />;
  return (
        <NavigationContainer theme={navTheme}>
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
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <FavoritesProvider>
          <Gate />
        </FavoritesProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
