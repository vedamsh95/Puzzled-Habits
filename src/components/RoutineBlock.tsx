import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { RoutineBlock as RoutineBlockType } from '@/types';
import { Moon, Sun, Sunrise, Sunset, MoreHorizontal, Briefcase, Zap, Coffee, Check, GripHorizontal } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface RoutineBlockProps {
    block: RoutineBlockType;
    height: number;
    onPress: () => void;
    isDragging?: boolean;
}

const getCategoryIcon = (cat: string) => {
    switch (cat) {
        case 'sleep': return <Moon size={16} color="#a0aec0" />;
        case 'work': return <Briefcase size={16} color="#05d9e8" />;
        case 'health': return <Zap size={16} color="#ff007f" />;
        case 'learn': return <Coffee size={16} color="#f6e05e" />;
        default: return <Sun size={16} color="white" />;
    }
};

const getCategoryColor = (cat: string) => {
    switch (cat) {
        case 'sleep': return 'bg-gray-800';
        case 'work': return 'bg-blue-900/40';
        case 'health': return 'bg-pink-900/40';
        case 'learn': return 'bg-yellow-900/40';
        default: return 'bg-white/10';
    }
};

export const RoutineBlock = ({ block, height, onPress, isDragging }: RoutineBlockProps) => {
    const isCompleted = block.isCompleted;

    // Base container content
    const Content = (
        <View className={`flex-1 rounded-xl p-3 flex-row justify-between items-start ${getCategoryColor(block.category)} ${isCompleted ? 'bg-emerald-900/20' : ''}`}>
            <View className="flex-1">
                <View className="flex-row items-center space-x-2 mb-1">
                    {isCompleted ? <Check size={16} color="#4ade80" /> : getCategoryIcon(block.category)}
                    <Text className={`text-xs font-bold uppercase tracking-wider ml-2 ${isCompleted ? 'text-emerald-400 line-through opacity-70' : 'text-white'}`} numberOfLines={1}>
                        {block.title}
                    </Text>
                </View>
                {height > 50 && (
                    <Text className="text-gray-400 text-[10px] pl-6 block" numberOfLines={2}>
                        {block.startTime} • {block.durationMinutes}m
                    </Text>
                )}
            </View>

            <View className="items-end justify-between h-full">
                {height > 60 && <MoreHorizontal size={14} color="rgba(255,255,255,0.3)" />}
                {/* Drag Handle visualization (subtle) */}
                <View className="opacity-0">
                    {/* Placeholder for layout balance, real handle is on container */}
                </View>
            </View>

            {isDragging && (
                <View className="absolute inset-0 bg-white/10 rounded-xl items-center justify-center border-2 border-pop-cyan dot-pattern">
                    <GripHorizontal size={24} color="white" />
                </View>
            )}
        </View>
    );

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.9}
            style={{ height: height - 4, marginBottom: 4 }}
            className="relative"
        >
            {isCompleted ? (
                <LinearGradient
                    colors={['#10b981', '#34d399', '#059669']} // Emerald Gradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ flex: 1, padding: 1.5, borderRadius: 13 }} // 1px border simulation
                >
                    <View className="flex-1 bg-black rounded-xl overflow-hidden">
                        {Content}
                    </View>
                </LinearGradient>
            ) : (
                <View className={`flex-1 border border-white/10 rounded-xl`}>
                    {Content}
                </View>
            )}
        </TouchableOpacity>
    );
};
