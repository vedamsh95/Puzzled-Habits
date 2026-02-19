import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { PuzzleWorkspace } from '@/components/PuzzleWorkspace';
import { BoosterPack } from '@/components/BoosterPack';
import { JournalModal } from '@/components/JournalModal';
import { ChevronLeft, BookOpen, Eye, Sparkles } from 'lucide-react-native';
import { useStore, AppState } from '@/store/useStore';
import { Habit, Mood } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';

export const HabitDetailScreen = () => {
    const route = useRoute<RouteProp<RootStackParamList, 'HabitDetail'>>();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { habitId } = route.params ?? { habitId: '1' };

    const habit = useStore((state: AppState) => state.habits.find((h: Habit) => h.id === habitId));
    const placePiece = useStore((state: AppState) => state.placePiece);
    const logHabitDay = useStore((state: AppState) => state.logHabitDay);

    // UI state
    const [showJournal, setShowJournal] = useState(false);
    const [showBooster, setShowBooster] = useState(false);
    const [boosterPieces, setBoosterPieces] = useState(0);
    const [isSpikeDay, setIsSpikeDay] = useState(false);

    if (!habit) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#0f0c29', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: 'white', fontFamily: 'monospace' }}>VISION NOT FOUND</Text>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{ marginTop: 16, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 24, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }}
                >
                    <Text style={{ color: 'white', fontWeight: '900', textTransform: 'uppercase', fontSize: 12 }}>Return to Hub</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    // Check if already logged today
    const today = new Date().toISOString().split('T')[0];
    const loggedToday = (habit.dailyLogs || []).some(l => l.date === today);
    const dayNumber = (habit.dailyLogs || []).length + (loggedToday ? 0 : 1);
    const percentage = habit.totalPieces > 0 ? Math.round((habit.completedPieces / habit.totalPieces) * 100) : 0;

    // Handle journal submission -> trigger booster
    const handleJournalSubmit = (mood: Mood, note?: string) => {
        setShowJournal(false);

        const result = logHabitDay(habitId, mood, note);
        if (result) {
            setBoosterPieces(result.piecesAwarded);
            setIsSpikeDay(result.isSpikeDay);
            setShowBooster(true);
        }
    };

    // After booster is opened
    const handleBoosterOpen = () => {
        setShowBooster(false);
    };

    // Tap a habit card triggers the journal flow
    const handleLogToday = () => {
        if (!loggedToday) {
            setShowJournal(true);
        }
    };

    // Piece placement
    const handlePiecePlaced = (index: number) => {
        placePiece(habitId, index);
    };

    // Today's log info
    const todaysLog = (habit.dailyLogs || []).find(l => l.date === today);
    const moodEmojis: Record<string, string> = {
        cheerful: '😊', good: '😃', neutral: '😐', tired: '😓', struggled: '😤'
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#0a0a1e' }} edges={['top']}>
            <StatusBar style="light" />

            {/* ===== HEADER ===== */}
            <View style={{
                paddingHorizontal: 16, paddingVertical: 12,
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
                backgroundColor: 'rgba(0,0,0,0.3)',
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, padding: 4 }}>
                        <ChevronLeft color="white" size={22} />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: 'white', fontSize: 16, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 }} numberOfLines={1}>
                            {habit.title}
                        </Text>
                        <Text style={{ color: '#67e8f9', fontSize: 9, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: 2 }}>
                            Day {(habit.dailyLogs || []).length}/{habit.duration} • {percentage}%
                        </Text>
                    </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 8 }}>
                    {/* Log Today Button */}
                    {!loggedToday ? (
                        <TouchableOpacity
                            onPress={handleLogToday}
                            style={{ overflow: 'hidden', borderRadius: 12 }}
                        >
                            <LinearGradient
                                colors={['#a855f7', '#6366f1']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={{
                                    flexDirection: 'row', alignItems: 'center', gap: 6,
                                    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12,
                                }}
                            >
                                <BookOpen size={14} color="white" />
                                <Text style={{ color: 'white', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    Log Today
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ) : (
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', gap: 6,
                            paddingHorizontal: 12, paddingVertical: 8,
                            backgroundColor: 'rgba(16,185,129,0.15)',
                            borderRadius: 12, borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)',
                        }}>
                            <Text style={{ fontSize: 14 }}>{todaysLog ? moodEmojis[todaysLog.mood] || '✓' : '✓'}</Text>
                            <Text style={{ color: '#10b981', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>
                                Logged
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            {/* ===== COMPLETED BANNER ===== */}
            {habit.isCompleted && (
                <View style={{
                    backgroundColor: 'rgba(168,85,247,0.15)',
                    borderBottomWidth: 1, borderBottomColor: 'rgba(168,85,247,0.2)',
                    paddingVertical: 12, paddingHorizontal: 16,
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                    <Sparkles size={16} color="#a855f7" />
                    <Text style={{ color: '#c084fc', fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' }}>
                        Vision Complete! 🎉
                    </Text>
                </View>
            )}

            {/* ===== WORKSPACE ===== */}
            <View style={{ flex: 1 }}>
                <PuzzleWorkspace
                    imageUrl={habit.imageUrl}
                    totalPieces={habit.totalPieces}
                    placedIndices={habit.placedPieceIndices}
                    inventoryIndices={habit.unlockedPieceIndices}
                    onPiecePlaced={handlePiecePlaced}
                />
            </View>

            {/* ===== JOURNAL MODAL ===== */}
            <JournalModal
                visible={showJournal}
                habitTitle={habit.title}
                dayNumber={dayNumber}
                onSubmit={handleJournalSubmit}
                onClose={() => setShowJournal(false)}
            />

            {/* ===== BOOSTER PACK ===== */}
            {showBooster && (
                <BoosterPack
                    pieceCount={boosterPieces}
                    onOpen={handleBoosterOpen}
                    isSpikeDay={isSpikeDay}
                />
            )}
        </SafeAreaView>
    );
};
