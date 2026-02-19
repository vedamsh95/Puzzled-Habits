import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit, UserState, Artifact, Routine, RoutineBlock, HabitCategory, Mood, DailyLog } from '../types';
import { calculateXPForAction, calculateLevel } from '../utils/gamification';
import { calculateDailyPieces, selectPiecesToUnlock } from '../utils/puzzleLogic';
import { generateJigsawGrid } from '../utils/jigsaw';

// 3. Define Store Interface
export interface AppState extends UserState {

  // Actions
  addHabit: (habit: Habit) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  placePiece: (habitId: string, pieceIndex: number) => void;
  unlockPieces: (habitId: string, pieceIndices: number[]) => void;
  logHabitDay: (habitId: string, mood: Mood, note?: string) => { piecesAwarded: number; isSpikeDay: boolean } | null;
  addRoutine: (routine: Routine) => void;
  updateRoutine: (id: string, updates: Partial<Routine>) => void;
  addRoutineBlock: (routineId: string, block: RoutineBlock) => void;
  updateRoutineBlock: (routineId: string, blockId: string, updates: Partial<RoutineBlock>) => void;
  deleteRoutineBlock: (routineId: string, blockId: string) => void;
  deleteRoutine: (id: string) => void;
  addXP: (amount: number) => void;
  initDefaultRoutine: () => void;
  createArtifact: (signal: { n: number; d: number; hueA: number; hueB: number; style: string; name: string }) => void;
  isOnboarded: boolean;
  completeOnboarding: () => void;
}

// 4. Initial State
const INITIAL_STATE: UserState = {
  habits: [],
  routines: [],
  isOnboarded: false,
  totalXP: 0,
  artifacts: []
};


export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      addHabit: (habit: Habit) => set((state: AppState) => ({
        habits: [habit, ...state.habits]
      })),

      updateHabit: (id: string, updates: Partial<Habit>) => set((state: AppState) => ({
        habits: state.habits.map((h) =>
          h.id === id ? { ...h, ...updates } : h
        ),
      })),

      placePiece: (habitId: string, pieceIndex: number) => {
        const state = get();
        const habit = state.habits.find(h => h.id === habitId);
        if (!habit) return;

        // Check if already placed
        if (habit.placedPieceIndices.includes(pieceIndex)) return;

        // Remove from inventory (unlocked), add to board (placed)
        const newUnlocked = habit.unlockedPieceIndices.filter(id => id !== pieceIndex);
        const newPlaced = [...habit.placedPieceIndices, pieceIndex];
        const newCompletedCount = newPlaced.length;

        // XP Calculation
        const xpGain = calculateXPForAction('CHECK_IN');

        // Check if completed
        const isCompleted = newCompletedCount >= habit.totalPieces;

        set({
          habits: state.habits.map(h =>
            h.id === habitId
              ? {
                ...h,
                unlockedPieceIndices: newUnlocked,
                placedPieceIndices: newPlaced,
                completedPieces: newCompletedCount,
                isCompleted,
              }
              : h
          ),
          totalXP: state.totalXP + xpGain
        });
      },

      unlockPieces: (habitId: string, pieceIndices: number[]) => {
        set((state: AppState) => ({
          habits: state.habits.map((h) => {
            if (h.id !== habitId) return h;

            // Only add if not already unlocked and not placed
            const newIds = pieceIndices.filter(id =>
              !h.unlockedPieceIndices.includes(id) &&
              !h.placedPieceIndices.includes(id)
            );

            if (newIds.length === 0) return h;

            return {
              ...h,
              unlockedPieceIndices: [...h.unlockedPieceIndices, ...newIds]
            };
          }),
        }));
      },

      /**
       * logHabitDay: The core daily action.
       * 1. Prevents duplicate logs for same day
       * 2. Calculates daily pieces via Heartbeat algo
       * 3. Selects which pieces to unlock via Smart Match
       * 4. Creates DailyLog entry
       * 5. Adds unlocked pieces
       * 6. Awards XP
       * Returns { piecesAwarded, isSpikeDay } for BoosterPack display
       */
      logHabitDay: (habitId: string, mood: Mood, note?: string) => {
        const state = get();
        const habit = state.habits.find(h => h.id === habitId);
        if (!habit) return null;

        const today = new Date().toISOString().split('T')[0];

        // Prevent duplicate logs
        const existingLog = (habit.dailyLogs || []).find(l => l.date === today);
        if (existingLog) return null;

        // Calculate day number (streak day)
        const dayNumber = (habit.dailyLogs || []).length + 1;

        // Already unlocked count
        const alreadyUnlocked = habit.placedPieceIndices.length + habit.unlockedPieceIndices.length;

        // Calculate pieces for today
        const piecesCount = calculateDailyPieces(
          dayNumber,
          habit.duration,
          habit.totalPieces,
          alreadyUnlocked
        );

        // Generate jigsaw grid for piece selection
        const cols = Math.ceil(Math.sqrt(habit.totalPieces));
        const rows = Math.ceil(habit.totalPieces / cols);
        const piecesMetadata = generateJigsawGrid(cols, rows, 100, 100);

        // Select which pieces to unlock
        const pieceIds = selectPiecesToUnlock(
          piecesMetadata,
          habit.placedPieceIndices,
          habit.unlockedPieceIndices,
          piecesCount,
          dayNumber,
          habit.duration
        );

        // Check if spike day
        const spikeInterval = habit.duration <= 10 ? 3 : 7;
        const isSpikeDay = dayNumber % spikeInterval === 0;

        // Create log entry
        const log: DailyLog = {
          date: today,
          streakDay: dayNumber,
          mood,
          note,
          piecesAwarded: pieceIds.length,
          isSpikeDay,
        };

        // XP
        const xpGain = calculateXPForAction('CHECK_IN') + (isSpikeDay ? calculateXPForAction('STREAK_BONUS') * 2 : 0);

        set({
          habits: state.habits.map(h =>
            h.id === habitId
              ? {
                ...h,
                unlockedPieceIndices: [...h.unlockedPieceIndices, ...pieceIds],
                completionDates: h.completionDates.includes(today)
                  ? h.completionDates
                  : [...h.completionDates, today],
                lastCompletedDate: new Date().toISOString(),
                dailyLogs: [...(h.dailyLogs || []), log],
              }
              : h
          ),
          totalXP: state.totalXP + xpGain
        });

        return { piecesAwarded: pieceIds.length, isSpikeDay };
      },

      addRoutine: (routine: Routine) => set((state: AppState) => ({
        routines: [routine, ...state.routines]
      })),

      updateRoutine: (id: string, updates: Partial<Routine>) => set((state: AppState) => ({
        routines: state.routines.map(r => r.id === id ? { ...r, ...updates } : r)
      })),

      addRoutineBlock: (routineId: string, block: RoutineBlock) => set((state: AppState) => ({
        routines: state.routines.map(r =>
          r.id === routineId
            ? { ...r, blocks: [...r.blocks, block] }
            : r
        )
      })),

      updateRoutineBlock: (routineId: string, blockId: string, updates: Partial<RoutineBlock>) => set((state: AppState) => ({
        routines: state.routines.map(r =>
          r.id === routineId
            ? {
              ...r,
              blocks: r.blocks.map(b =>
                b.id === blockId ? { ...b, ...updates } : b
              )
            }
            : r
        )
      })),

      deleteRoutineBlock: (routineId: string, blockId: string) => set((state: AppState) => ({
        routines: state.routines.map(r =>
          r.id === routineId
            ? {
              ...r,
              blocks: r.blocks.filter(b => b.id !== blockId)
            }
            : r
        )
      })),

      deleteRoutine: (id: string) => set((state: AppState) => ({
        routines: state.routines.filter(r => r.id !== id)
      })),

      addXP: (amount: number) => set((state: AppState) => ({ totalXP: state.totalXP + amount })),

      initDefaultRoutine: () => set((state: AppState) => {
        // Don't duplicate if default already exists
        if (state.routines.some(r => r.id === 'default-1')) return {};
        return {
          routines: [{
            id: 'default-1',
            title: 'My Daily Protocol',
            createdAt: new Date().toISOString(),
            blocks: [
              { id: '1', title: 'Deep Sleep', startTime: '00:00', durationMinutes: 420, isCompleted: false, type: 'fixed', category: 'sleep' },
              { id: '2', title: 'Morning Ritual', startTime: '07:00', durationMinutes: 60, isCompleted: false, type: 'fixed', category: 'health' },
              { id: '3', title: 'Deep Work', startTime: '09:00', durationMinutes: 180, isCompleted: false, type: 'fixed', category: 'work' },
            ]
          }, ...state.routines]
        };
      }),

      createArtifact: (signal) => set((state: AppState) => ({
        artifacts: [
          {
            id: Date.now().toString(),
            n: signal.n,
            d: signal.d,
            hueA: signal.hueA,
            hueB: signal.hueB,
            style: signal.style,
            timestamp: new Date().toISOString(),
            name: signal.name
          },
          ...state.artifacts
        ]
      })),

      completeOnboarding: () => set({ isOnboarded: true }),
    }),
    {
      name: 'pixel-habits-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
