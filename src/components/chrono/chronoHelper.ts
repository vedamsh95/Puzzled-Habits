import { AppState } from '@/store/useStore';
import { Habit, Routine } from '@/types';

export interface CalendarDay {
    date: string; // YYYY-MM-DD
    status: 'perfect' | 'good' | 'average' | 'missed';
    completionRate: number; // 0.0 to 1.0
    habitsDone: string[];
    routineArtifact?: { type: 'rose' | 'shard', id: string };
    totalXP: number;
}

export const getCalendarData = (routines: Routine[], habits: Habit[], monthStr: string): CalendarDay[] => {
    // This is a mock/placeholder generator. 
    // In a real app, this would aggregate actual logs.
    // We will generate deterministic "fake" history based on the date hash 
    // so the user sees something cool immediately.

    const daysInMonth = new Date(monthStr).getDate(); // naive, need better logic for specific month length
    // Actually let's just generate for the current month context
    const year = parseInt(monthStr.split('-')[0]);
    const month = parseInt(monthStr.split('-')[1]);
    const days: CalendarDay[] = [];

    const numDays = new Date(year, month, 0).getDate();

    for (let i = 1; i <= numDays; i++) {
        const date = `${year}-${month.toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;

        // Pseudo-random deterministic
        const hash = date.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const rand = (Math.sin(hash) + 1) / 2;

        let status: CalendarDay['status'] = 'missed';
        let completionRate = 0;

        if (rand > 0.8) {
            status = 'perfect';
            completionRate = 1.0;
        } else if (rand > 0.6) {
            status = 'good';
            completionRate = 0.75;
        } else if (rand > 0.3) {
            status = 'average';
            completionRate = 0.4;
        }

        days.push({
            date,
            status,
            completionRate,
            habitsDone: status !== 'missed' ? ['Run', 'Read'] : [],
            routineArtifact: status === 'perfect' ? { type: 'rose', id: `rose_${i}` } : undefined,
            totalXP: Math.floor(rand * 100)
        });
    }

    return days;
};
