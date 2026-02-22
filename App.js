import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, AppContext } from './AppContext';
import LoginScreen from './LoginScreen';
import MainDashboard from './MainDashboard';
import { ActivityIndicator, View } from 'react-native';

const Stack = createStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for stored authentication token
    setTimeout(() => {
      setIsLoading(false);
    }, 2000);
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3366CC" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <AppContext.Consumer>
            {({ isAuthenticated }) => (
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isAuthenticated ? (
                  <Stack.Screen name="Login" component={LoginScreen} />
                ) : (
                  <Stack.Screen name="MainDashboard" component={MainDashboard} />
                )}
              </Stack.Navigator>
            )}
          </AppContext.Consumer>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}