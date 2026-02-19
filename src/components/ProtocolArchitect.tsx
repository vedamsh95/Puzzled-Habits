import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { GlassView } from './GlassView';
import { Sun, Moon, Zap, ArrowRight, Activity, Coffee, Brain, Bed } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Routine } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.75;

interface ProtocolArchitectProps {
    onSelect: (routine: Routine) => void;
    onCancel: () => void;
}

const TEMPLATES = [
    {
        id: 'custom',
        title: 'Tabula Rasa',
        subtitle: 'Custom Protocol',
        icon: <Activity size={32} color="white" />,
        colors: ['#434343', '#000000'] as const,
        description: 'A blank slate. Architect your own reality from the ground up.',
        blocks: []
    },
    {
        id: 'dawn',
        title: 'Hyper Dawn',
        subtitle: 'Productivity Override',
        icon: <Sun size={32} color="#f9f871" />,
        colors: ['#05d9e8', '#f9f871'] as const,
        description: 'Wake up with intense clarity. A strict protocol to prime your mind for deep work.',
        blocks: [
            { id: '1', title: 'Neural Priming', startTime: '06:00', durationMinutes: 20, isCompleted: false, type: 'fixed', category: 'health' },
            { id: '2', title: 'Deep Work Session', startTime: '06:30', durationMinutes: 90, isCompleted: false, type: 'fixed', category: 'work' },
            { id: '3', title: 'Physical Activation', startTime: '08:00', durationMinutes: 45, isCompleted: false, type: 'fixed', category: 'health' },
        ]
    },
    {
        id: 'flow',
        title: 'Neural Flow',
        subtitle: 'Creative State',
        icon: <Zap size={32} color="#ff2a6d" />,
        colors: ['#ff2a6d', '#d236f9'] as const,
        description: 'Designed for artists and creators. Maximizes theta waves for breakthrough ideation.',
        blocks: [
            { id: '1', title: 'Input Soak', startTime: '10:00', durationMinutes: 30, isCompleted: false, type: 'fixed', category: 'focus' },
            { id: '2', title: 'Creation Sprint', startTime: '10:40', durationMinutes: 120, isCompleted: false, type: 'fixed', category: 'work' },
            { id: '3', title: 'Cool Down', startTime: '12:50', durationMinutes: 20, isCompleted: false, type: 'fixed', category: 'review' },
        ]
    },
    {
        id: 'void',
        title: 'Void Drift',
        subtitle: 'Restoration Cycle',
        icon: <Moon size={32} color="#bd93f9" />,
        colors: ['#302b63', '#24243e'] as const,
        description: 'Disconnect from the grid. A sequence to lower cortisol and induce deep REM sleep.',
        blocks: [
            { id: '1', title: 'Digital Detox', startTime: '21:00', durationMinutes: 60, isCompleted: false, type: 'fixed', category: 'health' },
            { id: '2', title: 'Reflection', startTime: '22:15', durationMinutes: 15, isCompleted: false, type: 'fixed', category: 'review' },
            { id: '3', title: 'Sleep Cycle', startTime: '22:45', durationMinutes: 480, isCompleted: false, type: 'fixed', category: 'sleep' },
        ]
    }
];

export const ProtocolArchitect: React.FC<ProtocolArchitectProps> = ({ onSelect, onCancel }) => {

    const handleSelect = (template: typeof TEMPLATES[0]) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const newRoutine: Routine = {
            id: Date.now().toString(),
            title: template.title,
            createdAt: new Date().toISOString(),
            // @ts-ignore
            blocks: template.blocks.map(b => ({ ...b, id: Math.random().toString() }))
        };

        onSelect(newRoutine);
    };

    return (
        <View className="flex-1 bg-black/80 absolute inset-0 z-50 justify-center items-center">
            {/* Modal Backdrop Blur is handled by parent or assumed via absolute positioning over content */}

            <View className="mb-8 items-center">
                <Text className="text-white text-2xl font-bold uppercase tracking-widest mb-1">Select Protocol</Text>
                <Text className="text-white/40 text-[10px] font-mono uppercase tracking-[0.3em]">Architect Your Reality</Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: (width - CARD_WIDTH) / 2, gap: 20 }}
                className="flex-grow-0 h-[450px]"
                decelerationRate="fast"
                snapToInterval={CARD_WIDTH + 20}
            >
                {TEMPLATES.map((template, index) => (
                    <TouchableOpacity
                        key={template.id}
                        activeOpacity={0.9}
                        onPress={() => handleSelect(template)}
                        style={{ width: CARD_WIDTH, height: 400 }}
                    >
                        <GlassView intensity={40} tint="dark" style={{ flex: 1, padding: 0, borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
                            {/* Header Gradient */}
                            <LinearGradient
                                colors={template.colors}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={{ height: 120, justifyContent: 'center', alignItems: 'center' }}
                            >
                                <View className="w-16 h-16 bg-black/20 rounded-full items-center justify-center backdrop-blur-md border border-white/10">
                                    {template.icon}
                                </View>
                            </LinearGradient>

                            <View className="p-6 flex-1 justify-between">
                                <View>
                                    <Text className="text-2xl font-black text-white uppercase tracking-tighter mb-1">{template.title}</Text>
                                    <Text className="text-pop-cyan text-xs font-bold uppercase tracking-widest mb-4">{template.subtitle}</Text>
                                    <Text className="text-white/60 text-sm leading-6 font-medium">{template.description}</Text>
                                </View>

                                <View className="mt-6">
                                    <Text className="text-white/30 text-[10px] uppercase font-bold tracking-widest mb-3">Sequence Preview</Text>
                                    {template.blocks.map((block, i) => (
                                        <View key={i} className="flex-row items-center mb-2">
                                            <View className={`w-1.5 h-1.5 rounded-full mr-3 ${i === 0 ? 'bg-white' : 'bg-white/30'}`} />
                                            <Text className="text-white/80 text-xs font-mono">{block.startTime} — {block.title}</Text>
                                        </View>
                                    ))}
                                </View>

                                <View className="flex-row items-center justify-end mt-4">
                                    <Text className="text-white/50 text-[10px] font-black uppercase tracking-widest mr-2">Initialize</Text>
                                    <ArrowRight size={16} color="white" />
                                </View>
                            </View>
                        </GlassView>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <TouchableOpacity onPress={onCancel} className="mt-8 p-4">
                <Text className="text-white/30 font-bold uppercase tracking-widest text-xs">Terminate Sequence</Text>
            </TouchableOpacity>
        </View>
    );
};
