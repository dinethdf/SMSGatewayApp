import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SMSService from './src/services/SMSService';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: 'Configure Server' }} />
  </Stack.Navigator>
);

const AppTabs = () => {
  useEffect(() => {
    // Request SMS permission when app tabs are loaded (user is logged in)
    SMSService.requestPermission();
  }, []);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1E40AF',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
        }
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color }) => <TabBarIcon icon="🏠" color={color} />
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: true,
          tabBarIcon: ({ color }) => <TabBarIcon icon="⚙️" color={color} />
        }}
      />
    </Tab.Navigator>
  );
};

// Simple icon placeholder utilizing Text for bare minimum setup without extra vector icon fonts
import { Text, View } from 'react-native';
const TabBarIcon = ({ icon, color }) => (
  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontSize: 20, color }}>{icon}</Text>
  </View>
);

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* We initially show AuthStack where it handles checking login status inside LoginScreen */}
        <Stack.Screen name="AuthStack" component={AuthStack} />
        <Stack.Screen name="AppTabs" component={AppTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
