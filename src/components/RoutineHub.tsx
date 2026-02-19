import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Routine } from '@/types';
import { Plus, ChevronLeft, Clock, ArrowRight, Aperture, Sliders } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassView } from './GlassView';
import { ProtocolArchitect } from './ProtocolArchitect';
import Slider from '@react-native-community/slider';

interface RoutineHubProps {
    routines: Routine[];
    onBack: () => void;
    onCreate: (routine?: Routine) => void;
    onSelect: (routine: Routine) => void;
    onTestSignal?: (streak: number) => void;
}

export const RoutineHub: React.FC<RoutineHubProps> = ({
    routines,
    onBack,
    onCreate,
    onSelect,
    onTestSignal
}) => {
    const [debugStreak, setDebugStreak] = useState(0);
    const [isArchitectOpen, setIsArchitectOpen] = useState(false);

    const handleCreatePress = () => {
        setIsArchitectOpen(true);
    };

    const handleRoutineSelected = (newRoutine: Routine) => {
        setIsArchitectOpen(false);
        onCreate(newRoutine);
    };

    return (
        <View className="flex-1">
            {/* Architect Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isArchitectOpen}
                onRequestClose={() => setIsArchitectOpen(false)}
            >
                {/* Blur view usually handles the bg, but here we just use semi-transparent view in component */}
                <View className="flex-1 bg-black/80 backdrop-blur-xl">
                    <ProtocolArchitect
                        onSelect={handleRoutineSelected}
                        onCancel={() => setIsArchitectOpen(false)}
                    />
                </View>
            </Modal>

            <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 150 }}>
                {/* Header */}
                <View className="flex-row justify-between items-center mb-10">
                    <TouchableOpacity onPress={onBack} className="p-3 bg-white/5 rounded-full border border-white/10 active:bg-white/10">
                        <ChevronLeft size={20} color="white" />
                    </TouchableOpacity>
                    <View className="items-center">
                        <Text className="text-xl font-bold text-white tracking-widest">COMMAND</Text>
                        <Text className="text-white/40 text-[10px] font-bold tracking-widest uppercase">Routine Flow Hub</Text>
                    </View>
                    <TouchableOpacity onPress={handleCreatePress} className="p-3 bg-pop-cyan rounded-full shadow-lg shadow-pop-cyan/40">
                        <Plus size={20} color="black" />
                    </TouchableOpacity>
                </View>

                {routines.length === 0 ? (
                    <View className="items-center justify-center mt-20 opacity-50">
                        <View className="w-32 h-32 border-2 border-dashed border-white/10 rounded-full items-center justify-center mb-6">
                            <Clock size={48} color="rgba(255,255,255,0.2)" />
                        </View>
                        <Text className="text-sm font-mono text-gray-400 uppercase tracking-[0.3em] mb-8 text-center">No Rhythms Detected</Text>
                        <TouchableOpacity
                            onPress={handleCreatePress}
                            className="bg-white/5 px-8 py-4 rounded-full border border-white/10"
                        >
                            <Text className="text-pop-cyan text-xs font-black uppercase tracking-widest">
                                Architect First Flow
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View>
                        {routines.map((routine) => {
                            const blockCount = routine.blocks.length;
                            const completedCount = routine.blocks.filter(b => b.isCompleted).length;
                            const progress = blockCount > 0 ? (completedCount / blockCount) * 100 : 0;

                            return (
                                <TouchableOpacity
                                    key={routine.id}
                                    onPress={() => onSelect(routine)}
                                    className="mb-6 rounded-[32px] overflow-hidden shadow-lg shadow-pop-cyan/10"
                                >
                                    <GlassView intensity={20} tint="dark" style={{ padding: 28, borderRadius: 32 }}>
                                        <View className="flex-row justify-between items-center mb-6">
                                            <View>
                                                <Text className="text-2xl font-bold text-white tracking-wide">
                                                    {routine.title}
                                                </Text>
                                                <Text className="text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1">
                                                    {blockCount} Blocks • {completedCount} Done
                                                </Text>
                                            </View>
                                            <View className="w-10 h-10 rounded-full bg-white/5 items-center justify-center border border-white/10">
                                                <ArrowRight size={20} color="white" />
                                            </View>
                                        </View>

                                        {/* Liquid Progress Bar */}
                                        <View className="w-full h-2 bg-white/10 rounded-full overflow-hidden relative">
                                            <View
                                                className="h-full rounded-full bg-pop-cyan shadow-[0_0_15px_rgba(5,217,232,0.8)]"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </View>
                                    </GlassView>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                {/* DEBUG SIMULATION SLIDER — only visible in development */}
                {__DEV__ && (
                    <View className="mt-12 opacity-80">
                        <GlassView intensity={5} style={{ padding: 24, borderRadius: 24 }}>
                            <View className="flex-row items-center mb-4">
                                <Sliders size={16} color="#ff00cc" />
                                <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3">Simulation Lab (Debug)</Text>
                            </View>

                            <View className="flex-row justify-between items-center mb-2">
                                <Text className="text-white font-mono text-xs">Simulate Streak</Text>
                                <Text className="text-pop-pink font-black text-lg">{debugStreak} DAYS</Text>
                            </View>

                            <Slider
                                minimumValue={0}
                                maximumValue={60}
                                step={1}
                                value={debugStreak}
                                onValueChange={setDebugStreak}
                                minimumTrackTintColor="#ff00cc"
                                maximumTrackTintColor="rgba(255,255,255,0.1)"
                                thumbTintColor="#ff00cc"
                            />

                            <TouchableOpacity
                                onPress={() => onTestSignal?.(debugStreak)}
                                className="mt-6 bg-pop-pink/10 py-3 rounded-xl border border-pop-pink/30 flex-row items-center justify-center"
                            >
                                <Aperture size={16} color="#ff00cc" />
                                <Text className="text-pop-pink font-bold text-[10px] uppercase tracking-widest ml-2">Launch Signal Tuner</Text>
                            </TouchableOpacity>
                        </GlassView>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};
