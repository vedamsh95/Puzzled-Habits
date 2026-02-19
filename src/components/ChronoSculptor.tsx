import React, { useRef, useEffect, useState } from 'react';
import { View, Text, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { Routine, RoutineBlock } from '@/types';
import { RoutineBlock as RoutineBlockView } from './RoutineBlock';
import { GlassView } from './GlassView';
import { Moon, Sun, Zap, Coffee, Briefcase, Plus, Sunrise, Sunset } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

interface ChronoSculptorProps {
  routine: Routine;
  onBlockPress: (block: RoutineBlock) => void;
  onAddBlock: (category: string) => void;
}

const HOURS = Array.from({ length: 25 }, (_, i) => i); // 0 to 24
const HOUR_HEIGHT = 120;
const TOTAL_HEIGHT = HOURS.length * HOUR_HEIGHT;

const ORBS = [
    { type: 'sleep', icon: <Moon size={22} color="white" />, label: 'Sleep', color: '#9b59b6', glow: 'shadow-pop-purple/50' },
    { type: 'work', icon: <Briefcase size={22} color="white" />, label: 'Work', color: '#f6ad55', glow: 'shadow-orange-500/50' },
    { type: 'health', icon: <Sunrise size={22} color="white" />, label: 'Health', color: '#48bb78', glow: 'shadow-green-500/50' },
    { type: 'learn', icon: <Plus size={22} color="white" />, label: 'Learn', color: '#4299e1', glow: 'shadow-blue-500/50' },
    { type: 'chill', icon: <Sunset size={22} color="white" />, label: 'Chill', color: '#ed64a6', glow: 'shadow-pink-500/50' },
];

export const ChronoSculptor = ({ routine, onBlockPress, onAddBlock }: ChronoSculptorProps) => {
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Auto-scroll to morning (8am) or current time
  useEffect(() => {
    const currentHour = new Date().getHours();
    const scrollPos = (currentHour * HOUR_HEIGHT) - 150; 
    setTimeout(() => {
       scrollViewRef.current?.scrollTo({ y: Math.max(0, scrollPos), animated: true });
    }, 500);
  }, []);

  return (
    <View className="flex-1">
        <ScrollView 
            // @ts-ignore
            ref={scrollViewRef as any}
            contentContainerStyle={{ height: TOTAL_HEIGHT, paddingBottom: 300 }}
            showsVerticalScrollIndicator={false}
        >
            {/* Grid Lines */}
            {HOURS.map(h => (
                <View 
                    key={h} 
                    style={{ position: 'absolute', top: h * HOUR_HEIGHT, left: 0, right: 0, height: HOUR_HEIGHT }}
                >
                    {/* Hour Line */}
                    <View className="flex-row items-start">
                        <View className="w-16 items-center pt-1">
                            <Text className="text-white/20 text-[10px] font-black font-mono tracking-tighter">
                                {h.toString().padStart(2, '0')}:00
                            </Text>
                        </View>
                        <View className="flex-1 h-[1px] bg-white/10 mt-2.5" />
                    </View>
                    
                    {/* Quarter Markers */}
                    <View className="flex-row items-start mt-[30px] opacity-20">
                        <View className="w-16" />
                        <View className="flex-1 h-[1px] bg-white/5" />
                    </View>
                    <View className="flex-row items-start mt-[30px] opacity-40">
                        <View className="w-16" />
                        <View className="flex-1 h-[1px] bg-white/10" />
                    </View>
                    <View className="flex-row items-start mt-[30px] opacity-20">
                        <View className="w-16" />
                        <View className="flex-1 h-[1px] bg-white/5" />
                    </View>
                </View>
            ))}

            {/* Blocks */}
            {routine.blocks.map(block => {
                const [h, m] = block.startTime.split(':').map(Number);
                const totalMinutes = h * 60 + m;
                const top = (totalMinutes / 60) * HOUR_HEIGHT;
                const height = (block.durationMinutes / 60) * HOUR_HEIGHT;

                return (
                    <View 
                        key={block.id} 
                        style={{ position: 'absolute', top, left: 16, right: 16 }}
                    >
                         <RoutineBlockView 
                            block={block} 
                            height={height}
                            onPress={() => onBlockPress(block)}
                         />
                    </View>
                );
            })}
        </ScrollView>

        {/* ORB TRAY (Footer) */}
        <View className="absolute bottom-12 left-6 right-6">
            <GlassView intensity={40} borderRadius={40} style={{ padding: 12 }}>
                <View className="flex-row justify-between items-center px-2">
                    {ORBS.map((orb) => (
                        <TouchableOpacity 
                            key={orb.type} 
                            className="items-center"
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                onAddBlock(orb.type);
                            }}
                        >
                            <View 
                                className={`w-14 h-14 rounded-full items-center justify-center mb-1 shadow-lg ${orb.glow}`}
                                style={{ backgroundColor: orb.color }}
                            >
                                {orb.icon}
                            </View>
                            <Text className="text-[8px] font-black text-white/50 uppercase tracking-[0.2em]">{orb.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </GlassView>
        </View>
    </View>
  );
};
