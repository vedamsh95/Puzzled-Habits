import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DashboardScreen } from '../screens/DashboardScreen';
import { HabitDetailScreen } from '../screens/HabitDetailScreen';
import { RoutineHubScreen } from '../screens/RoutineHubScreen';
import { ManifestationScreen } from '../components/ManifestationScreen';
import { useStore, AppState } from '@/store/useStore';
import { calculateTotalPieces } from '@/utils/puzzleLogic';
import { HabitCategory } from '@/types';

// --- Theme Config ---
const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0f0c29',
    card: '#1a1a2e',
    text: '#ffffff',
    primary: '#05d9e8', // Pop Cyan
  },
};

// --- Stack Types ---
export type RootStackParamList = {
  Dashboard: undefined;
  RoutineHub: undefined;
  HabitDetail: { habitId: string };
  Manifestation: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  const addHabit = useStore((state: AppState) => state.addHabit);

  return (
    <NavigationContainer theme={AppTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade_from_bottom',
          contentStyle: { backgroundColor: 'transparent' }
        }}
      >
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="RoutineHub" component={RoutineHubScreen} />
        <Stack.Screen name="HabitDetail" component={HabitDetailScreen} />
        <Stack.Screen name="Manifestation">
          {(props) => (
            <ManifestationScreen
              onBack={() => props.navigation.goBack()}
              onManifest={(data) => {
                const totalPieces = calculateTotalPieces(data.duration);
                addHabit({
                  id: Date.now().toString(),
                  title: data.title,
                  visionPrompt: data.pact,
                  imageUrl: data.imageUrl,
                  duration: data.duration,
                  totalPieces,
                  completedPieces: 0,
                  lastCompletedDate: null,
                  completionDates: [],
                  createdAt: new Date().toISOString(),
                  isCompleted: false,
                  category: HabitCategory.CREATIVITY, // Default to Creativity for now
                  placedPieceIndices: [],
                  unlockedPieceIndices: [],
                  dailyLogs: [],
                });
                props.navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
};
