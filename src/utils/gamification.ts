import { Rank } from '../types';

export const RANKS: Rank[] = [
  { title: "Novice", minXP: 0, icon: "🌱" },
  { title: "Apprentice", minXP: 100, icon: "🔨" },
  { title: "Artisan", minXP: 300, icon: "🎨" },
  { title: "Visionary", minXP: 600, icon: "👁️" },
  { title: "Grandmaster", minXP: 1000, icon: "👑" }
];

export const calculateLevel = (xp: number) => {
  // Simple linear level curve for now: Level = floor(XP / 100) + 1
  return Math.floor(xp / 100) + 1;
};

export const getRank = (xp: number): Rank => {
  // Find the highest rank where minXP <= userXP
  return [...RANKS].reverse().find(r => xp >= r.minXP) || RANKS[0];
};

export const calculateXPForAction = (type: 'CHECK_IN' | 'COMPLETION' | 'STREAK_BONUS') => {
  switch (type) {
    case 'CHECK_IN': return 10;
    case 'COMPLETION': return 50;
    case 'STREAK_BONUS': return 5;
    default: return 0;
  }
};

/**
 * Fog Math: Determines if a habit is "Decaying" based on last completion.
 * If missed yesterday, it is decaying.
 */
export const isHabitDecaying = (lastDateStr: string | null): boolean => {
  if (!lastDateStr) return false; // New habit
  
  const last = new Date(lastDateStr);
  const now = new Date();
  
  // Reset times to midnight for accurate day comparison
  last.setHours(0,0,0,0);
  now.setHours(0,0,0,0);
  
  const diffTime = Math.abs(now.getTime() - last.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  
  // If > 1 day has passed (meaning they missed yesterday), it's decaying.
  return diffDays > 1;
};
