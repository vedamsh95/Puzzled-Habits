import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { DashboardScreen } from '@/screens/DashboardScreen';
import { PuzzleWorkspaceScreen } from '@/screens/PuzzleWorkspaceScreen';
import { RoutineHubScreen } from '@/screens/RoutineHubScreen';
import { ChronoMapScreen } from '@/screens/ChronoMapScreen';
import { HabitDetailScreen } from '@/screens/HabitDetailScreen';
import { ManifestationScreen } from '@/components/ManifestationScreen';
import { DreamBackground } from '@/components/DreamBackground';

import './global.css';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <DreamBackground />
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="HabitHub" component={DashboardScreen} />
            <Stack.Screen name="HabitDetail" component={HabitDetailScreen} />
            <Stack.Screen name="Manifestation" component={ManifestationScreen} />
            <Stack.Screen name="PuzzleWorkspace" component={PuzzleWorkspaceScreen} />
            <Stack.Screen name="RoutineHub" component={RoutineHubScreen} />
            <Stack.Screen name="ChronoMap" component={ChronoMapScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
