import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import { AppProvider, useAppState } from './src/state/AppProvider';
import { HomeScreen } from './src/screens/HomeScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { CaregiverSetupScreen } from './src/screens/CaregiverSetupScreen';

function RootNavigator() {
  const { state } = useAppState();

  if (!state.onboardingCompleted) {
    return <OnboardingScreen />;
  }

  if (state.currentScreen === 'caregiver') {
    return <CaregiverSetupScreen />;
  }

  return <HomeScreen />;
}

export default function App() {
  return (
    <AppProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F4F7F2' }}>
        <StatusBar barStyle="dark-content" />
        <RootNavigator />
      </SafeAreaView>
    </AppProvider>
  );
}
