import React, { useMemo } from 'react';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { useStore, AppState } from '@/store/useStore';
import { Svg, Line, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { BlurView } from 'expo-blur';

const HOUR_HEIGHT = 60;
const START_HOUR = 6; // 6 AM
const END_HOUR = 24; // Midnight
const TOTAL_HOURS = END_HOUR - START_HOUR;

export const DayBeamView = () => {
    const routines = useStore((state: AppState) => state.routines);
    // For prototype, just grab the first routine or merge them
    const activeRoutine = routines[0];

    if (!activeRoutine) return (
        <View className="flex-1 items-center justify-center">
            <Text className="text-white/50">No Active Protocols</Text>
        </View>
    );

    return (
        <ScrollView className="flex-1" contentContainerStyle={{ height: TOTAL_HOURS * HOUR_HEIGHT + 100 }}>
            {/* The Beam (Vertical Glow) */}
            <View style={{ position: 'absolute', left: 40, top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(56, 189, 248, 0.2)' }} />

            {/* Time Labels */}
            {Array.from({ length: TOTAL_HOURS + 1 }).map((_, i) => (
                <View key={i} style={{ position: 'absolute', top: i * HOUR_HEIGHT + 20, left: 10 }}>
                    <Text className="text-white/30 text-[10px] font-mono">
                        {(START_HOUR + i).toString().padStart(2, '0')}:00
                    </Text>
                </View>
            ))}

            {/* Routine Blocks as "Light Segments" */}
            {activeRoutine.blocks.map((block) => {
                const [h, m] = block.startTime.split(':').map(Number);
                const startOffset = (h - START_HOUR) * HOUR_HEIGHT + (m / 60) * HOUR_HEIGHT;
                const height = (block.durationMinutes / 60) * HOUR_HEIGHT;

                return (
                    <View
                        key={block.id}
                        style={{
                            position: 'absolute',
                            top: startOffset + 20,
                            left: 40,
                            right: 20,
                            height: height - 2,
                            flexDirection: 'row',
                            alignItems: 'center'
                        }}
                    >
                        {/* Glowing Node */}
                        <View style={{
                            width: 12,
                            height: height,
                            backgroundColor: block.isCompleted ? '#4ade80' : '#38bdf8',
                            borderRadius: 4,
                            marginLeft: -5,
                            shadowColor: block.isCompleted ? '#4ade80' : '#38bdf8',
                            shadowOffset: { width: 0, height: 0 },
                            shadowOpacity: 0.8,
                            shadowRadius: 10
                        }} />

                        {/* Content Card */}
                        <View className="ml-4 flex-1 bg-white/5 rounded-lg p-2 border border-white/10 justify-center h-full">
                            <Text className="text-white font-bold text-sm tracking-wide">{block.title}</Text>
                            <Text className="text-white/50 text-xs">{block.type} • {block.durationMinutes}m</Text>
                        </View>
                    </View>
                );
            })}
        </ScrollView>
    );
};
