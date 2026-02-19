import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Platform, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

import { useStore, AppState } from '@/store/useStore';
import { Habit } from '@/types';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import { HabitCard } from '@/components/HabitCard';
import { GlassView } from '@/components/GlassView';
import { DreamDock } from '@/components/DreamDock';
import { Constellation } from '@/components/Constellation';
import { LevelBadge } from '@/components/LevelBadge';

import { Sparkles, Zap, Flame, User } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export const DashboardScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const habits = useStore((state: AppState) => state.habits);
    const xp = useStore((state: AppState) => state.totalXP);
    const addHabit = useStore((state: AppState) => state.addHabit);

    // Dynamic greeting based on time of day
    const greeting = (() => {
        const hour = new Date().getHours();
        if (hour < 6) return 'Good Night';
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    })();

    // Clarity / Progress Logic
    const totalClarity = useMemo(() => {
        if (habits.length === 0) return 0;
        const completed = habits.reduce((acc, h) => acc + h.completedPieces, 0);
        const total = habits.reduce((acc, h) => acc + h.totalPieces, 0);
        return Math.round((completed / total) * 100);
    }, [habits]);

    // Constellation Logic (Last 7 Days)
    const history = useMemo(() => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d.toISOString().split('T')[0]);
        }
        return days.map(dateStr => {
            return habits.some(h =>
                h.completionDates.some(cDate => cDate.startsWith(dateStr))
            );
        });
    }, [habits]);

    const handleCreate = () => {
        navigation.navigate('Manifestation');
    };

    return (
        <View className="flex-1 bg-black">
            <StatusBar style="light" />

            <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
                {/* Header Section */}
                <View className="flex-row justify-between items-center px-6 pt-4 pb-2">
                    <View>
                        <Text className="text-white/60 text-xs font-medium tracking-widest uppercase mb-1">
                            {greeting}
                        </Text>
                        <Text className="text-white text-2xl font-bold tracking-tight">
                            Dreamer
                        </Text>
                    </View>
                    <GlassView intensity={20} tint="dark" borderRadius={20} style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
                        <View className="flex-row items-center space-x-2 gap-2">
                            <Sparkles size={16} color="#05d9e8" />
                            <Text className="text-white font-bold">{xp} XP</Text>
                        </View>
                    </GlassView>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 120, paddingTop: 20 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Constellation Banner */}
                    <TouchableOpacity
                        className="px-6 mb-8"
                        onPress={() => navigation.navigate('ChronoMap' as any)}
                        activeOpacity={0.9}
                    >
                        <GlassView intensity={15} tint="dark" borderRadius={24} style={{ padding: 20, width: '100%' }}>
                            <View className="flex-row justify-between items-start mb-4">
                                <View>
                                    <Text className="text-dream-cyan font-bold text-lg mb-1">Celestial Alignment</Text>
                                    <Text className="text-white/50 text-xs w-48">Your consistency forms constellations in the void.</Text>
                                </View>
                                <View className="bg-pop-pink/20 p-2 rounded-full">
                                    <Sparkles size={20} color="#ff00cc" />
                                </View>
                            </View>

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="flex-row"
                            >
                                {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                                    <View key={day} className="items-center mr-4">
                                        <View className={`w-8 h-8 rounded-full items-center justify-center mb-2 ${day <= 4 ? 'bg-dream-cyan shadow-lg shadow-dream-cyan' : 'bg-white/10'}`}>
                                            {day <= 4 && <View className="w-3 h-3 bg-white rounded-full" />}
                                        </View>
                                        <Text className="text-white/30 text-[10px] font-mono">D{day}</Text>
                                    </View>
                                ))}
                            </ScrollView>
                        </GlassView>
                    </TouchableOpacity>

                    {/* Habits Section */}
                    <View className="px-6 mb-4">
                        <Text className="text-white text-lg font-bold mb-4">Active Signals</Text>
                    </View>

                    {/* Horizontal Scroll for Habits */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
                        className="mb-8"
                    >
                        {habits.map((habit) => (
                            <View key={habit.id} style={{ width: width * 0.75 }}>
                                <HabitCard
                                    habit={habit}
                                    onPress={() => navigation.navigate('HabitDetail', { habitId: habit.id })}
                                />
                            </View>
                        ))}

                        {habits.length === 0 && (
                            <View style={{ width: width - 48 }}>
                                <GlassView intensity={10} tint="light" borderRadius={24} style={{ padding: 30, alignItems: 'center', justifyContent: 'center', height: 200 }}>
                                    <Text className="text-white/40 text-center">No signals detected.</Text>
                                    <Text className="text-dream-cyan font-bold mt-2">Create a new habit.</Text>
                                </GlassView>
                            </View>
                        )}
                    </ScrollView>

                    {/* Quote / Wisdom */}
                    <View className="px-6">
                        <GlassView intensity={10} borderRadius={24} style={{ padding: 24, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                            <Zap size={24} color="#d236f9" />
                            <Text className="text-white/80 font-medium italic flex-1">
                                "Reality is merely an illusion, albeit a very persistent one."
                            </Text>
                        </GlassView>
                    </View>

                </ScrollView>
            </SafeAreaView>

            {/* Floating Dream Dock */}
            <DreamDock
                onPressHome={() => { }} // Already on home
                onPressCreate={handleCreate}
                onPressProfile={() => navigation.navigate('RoutineHub')}
            />
        </View>
    );
};
