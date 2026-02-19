export type Mood = 'cheerful' | 'good' | 'neutral' | 'tired' | 'struggled';

export interface DailyLog {
  date: string;          // ISO date string "YYYY-MM-DD"
  streakDay: number;     // Which day of the habit this is
  mood: Mood;
  note?: string;         // Optional journal note
  piecesAwarded: number; // Pieces earned this day
  isSpikeDay: boolean;   // Whether this was a spike/jackpot day
}

export interface Habit {
  id: string;
  title: string;
  visionPrompt: string;
  imageUrl: string;

  // Adaptive Resolution Fields
  duration: number;      // The time commitment (e.g., 90 Days)
  totalPieces: number;   // The puzzle complexity (e.g., 300 Pieces)
  completedPieces: number; // Number of pieces placed on the board

  lastCompletedDate: string | null; // ISO Date string
  completionDates: string[]; // Array of ISO date strings for history tracking
  createdAt: string; // ISO Date string
  isCompleted: boolean;
  category: HabitCategory;

  // Puzzle State
  placedPieceIndices: number[]; // Indices of pieces fully snapped in
  unlockedPieceIndices: number[]; // Indices of pieces earned (in inventory) but not placed

  // Daily Logs
  dailyLogs: DailyLog[];
}

export enum HabitCategory {
  HEALTH = 'Health',
  WEALTH = 'Wealth',
  WISDOM = 'Wisdom',
  CREATIVITY = 'Creativity',
}

// The container (e.g., "Morning Routine")
export interface Routine {
  id: string;
  title: string;
  color?: string; // e.g., '#8B5CF6'
  createdAt: string;
  history?: object; // Placeholder for future history
  blocks: RoutineBlock[];
}

// The individual activity (e.g., "Drink Water at 07:00")
export interface RoutineBlock {
  id: string;
  title: string;
  startTime: string; // "HH:MM" 24h format
  durationMinutes: number;
  isCompleted: boolean;
  notes?: string;
  type: 'fixed' | 'flexible';
  category: 'sleep' | 'work' | 'health' | 'learn' | 'other';
}

export interface GeneratedImage {
  url: string;
  prompt: string;
}

export interface Artifact {
  id: string;
  n: number; // Harmonics
  d: number; // Phase
  timestamp: string;
  name: string;
}

export interface UserState {
  habits: Habit[];
  routines: Routine[];
  isOnboarded: boolean;
  totalXP: number;
  artifacts: Artifact[];
}

export interface Rank {
  title: string;
  minXP: number;
  icon: string;
}
