import React, { useMemo } from 'react';
import { View, Text, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { getCalendarData, CalendarDay } from './chronoHelper';
import { useStore, AppState } from '@/store/useStore';
import { Svg, Line, Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const SCREEN_WIDTH = Dimensions.get('window').width;
const DAY_SIZE = (SCREEN_WIDTH - 48) / 7;
const STAR_SIZE = 12;

interface StarNodeProps {
    day: CalendarDay;
    x: number;
    y: number;
}

const StarNode = ({ day, x, y }: StarNodeProps) => {
    let color = '#1f2937'; // Dark gray/black hole
    let glow = 'transparent';
    let size = 4;
    let opacity = 0.3;

    if (day.status === 'perfect') {
        color = '#fbbf24'; // Amber-400 (Gold)
        glow = 'gold';
        size = 8;
        opacity = 1;
    } else if (day.status === 'good') {
        color = '#e2e8f0'; // Slate-200 (Silver)
        glow = 'silver';
        size = 6;
        opacity = 0.8;
    } else if (day.status === 'average') {
        color = '#ef4444'; // Red Dwarf
        glow = 'red';
        size = 5;
        opacity = 0.6;
    }

    return (
        <View style={{ position: 'absolute', left: x - DAY_SIZE / 2, top: y - DAY_SIZE / 2, width: DAY_SIZE, height: DAY_SIZE, alignItems: 'center', justifyContent: 'center' }}>
            <View
                style={{
                    width: size * 2,
                    height: size * 2,
                    borderRadius: size,
                    backgroundColor: color,
                    opacity: opacity,
                    shadowColor: glow,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: day.status === 'perfect' ? 0.8 : 0.4,
                    shadowRadius: day.status === 'perfect' ? 10 : 5,
                }}
            />
            {/* Date Label */}
            <Text className="text-[8px] text-white/30 absolute bottom-1">{parseInt(day.date.split('-')[2])}</Text>
        </View>
    );
};

export const MonthStarMapView = () => {
    const routines = useStore((state: AppState) => state.routines);
    const habits = useStore((state: AppState) => state.habits);

    // Mock Data for now
    const monthData = useMemo(() => getCalendarData(routines, habits, '2026-10'), [routines, habits]);

    // Calculate Grid Positions
    const gridPoints = useMemo(() => {
        return monthData.map((day, index) => {
            const col = index % 7;
            const row = Math.floor(index / 7);
            return {
                x: col * DAY_SIZE + DAY_SIZE / 2 + 24, // +padding
                y: row * DAY_SIZE + DAY_SIZE / 2 + 20,
                day
            };
        });
    }, [monthData]);

    // Generate Constellation Lines (Connect consecutive > average days)
    const connections = useMemo(() => {
        const lines: React.ReactElement[] = [];
        for (let i = 0; i < gridPoints.length - 1; i++) {
            const current = gridPoints[i];
            const next = gridPoints[i + 1];

            // Connect if both are at least "average" (not missed)
            if (current.day.status !== 'missed' && next.day.status !== 'missed') {
                lines.push(
                    <Line
                        key={`line-${i}`}
                        x1={current.x}
                        y1={current.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="rgba(255, 255, 255, 0.2)"
                        strokeWidth="1"
                        strokeDasharray={current.day.status === 'perfect' && next.day.status === 'perfect' ? "" : "4,4"}
                    />
                );
            }
        }
        return lines;
    }, [gridPoints]);

    return (
        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }}>
            {/* Header Info */}
            <View className="px-6 py-6">
                <Text className="text-white text-3xl font-black tracking-tighter">OCTOBER 2026</Text>
                <Text className="text-cyan-400 text-xs font-bold uppercase tracking-widest mt-1">Sector 7G • Deep Space</Text>
            </View>

            {/* The Milky Way Container */}
            <View style={{ height: 400 }}>
                {/* SVG Layer for Lines */}
                <Svg style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
                    {connections}
                </Svg>

                {/* Nodes */}
                {gridPoints.map((point, i) => (
                    <StarNode key={i} {...point} />
                ))}
            </View>

            {/* Legend / Stats */}
            <View className="px-6 mt-8">
                <View className="bg-white/5 rounded-2xl p-4 border border-white/10">
                    <Text className="text-white/50 text-[10px] uppercase font-bold mb-4">Constellation Analysis</Text>

                    <View className="flex-row justify-between items-center mb-4">
                        <View className="flex-row items-center">
                            <View className="w-3 h-3 rounded-full bg-amber-400 shadow-amber-400 shadow-sm mr-3" />
                            <Text className="text-white text-xs font-bold">Supernova (100%)</Text>
                        </View>
                        <Text className="text-white font-mono">12</Text>
                    </View>
                    <View className="flex-row justify-between items-center mb-4">
                        <View className="flex-row items-center">
                            <View className="w-3 h-3 rounded-full bg-slate-200 opacity-60 mr-3" />
                            <Text className="text-white text-xs font-bold">Star (Good)</Text>
                        </View>
                        <Text className="text-white font-mono">8</Text>
                    </View>
                    <View className="flex-row justify-between items-center">
                        <View className="w-3 h-3 rounded-full bg-[#050511] border border-white/20 mr-3" />
                        <Text className="text-white/50 text-xs font-bold">Void (Missed)</Text>
                        <Text className="text-white/50 font-mono">11</Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
};
