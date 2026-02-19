import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft, Trash2, Edit2, Calendar } from 'lucide-react-native';
import { ChronoSculptor } from '@/components/ChronoSculptor';
import { RoutineHub } from '@/components/RoutineHub';
import { SignalTuner } from '@/components/SignalTuner';
import { RoutineSettingsModal } from '@/components/RoutineSettingsModal';
import { useStore, AppState } from '@/store/useStore';
import { Routine, RoutineBlock } from '@/types';

type ViewMode = 'list' | 'detail' | 'tuner';

export const RoutineHubScreen = () => {
    const navigation = useNavigation();
    const routines = useStore((state: AppState) => state.routines);
    const initDefaultRoutine = useStore((state: AppState) => state.initDefaultRoutine);
    const addRoutine = useStore((state: AppState) => state.addRoutine);
    const updateRoutine = useStore((state: AppState) => state.updateRoutine);
    const addRoutineBlock = useStore((state: AppState) => state.addRoutineBlock);
    const createArtifact = useStore((state: AppState) => state.createArtifact);
    const deleteRoutine = useStore((state: AppState) => state.deleteRoutine);

    const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [testStreak, setTestStreak] = useState(0);
    const [isSettingsVisible, setIsSettingsVisible] = useState(false);

    // Derive selectedRoutine from store so it's always fresh
    const selectedRoutine = selectedRoutineId
        ? routines.find(r => r.id === selectedRoutineId) ?? null
        : null;

    const handleSelectRoutine = (routine: Routine) => {
        setSelectedRoutineId(routine.id);
        setViewMode('detail');
    };

    const handleBack = () => {
        if (viewMode === 'detail' || viewMode === 'tuner') {
            setViewMode('list');
            setSelectedRoutineId(null);
        } else {
            navigation.goBack();
        }
    };

    const handleAddBlock = (category: string) => {
        if (!selectedRoutine) return;

        // Smart Add Logic: Find the first gap or append
        // For fast prototype, we just append 60 mins after the last block
        let startTime = '08:00';
        if (selectedRoutine.blocks.length > 0) {
            const lastBlock = selectedRoutine.blocks[selectedRoutine.blocks.length - 1];
            const [h, m] = lastBlock.startTime.split(':').map(Number);
            const endMinutes = h * 60 + m + lastBlock.durationMinutes + 30; // +30m Gap
            const newH = Math.floor(endMinutes / 60) % 24;
            const newM = endMinutes % 60;
            startTime = `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
        }

        const newBlock: RoutineBlock = {
            id: Date.now().toString(),
            title: `New ${category} Block`,
            startTime,
            durationMinutes: 60,
            isCompleted: false,
            type: 'fixed',
            category: category as RoutineBlock['category']
        };

        addRoutineBlock(selectedRoutine.id, newBlock);
    };

    const handleTestSignal = (streak: number) => {
        setTestStreak(streak);
        setViewMode('tuner');
    };

    const handleCaptureArtifact = (signal: { id: string; n: number; d: number; hueA?: number; hueB?: number; style?: string; name: string; timestamp: string }) => {
        createArtifact({
            n: signal.n,
            d: signal.d,
            hueA: signal.hueA || 190,
            hueB: signal.hueB || 300,
            style: signal.style || 'wireframe',
            name: signal.name
        });
        setViewMode('list');
    };

    const handleDeleteRoutine = () => {
        if (!selectedRoutineId) return;
        Alert.alert(
            "Delete Protocol",
            "Are you sure you want to delete this routine permanently?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        deleteRoutine(selectedRoutineId);
                        setViewMode('list');
                        setSelectedRoutineId(null);
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#050511]" edges={['top']}>
            <StatusBar style="light" />

            {/* Header - Conditional */}
            {viewMode !== 'list' && (
                <View className="px-6 py-4 flex-row items-center justify-between border-b border-white/5 bg-surface/50 z-10">
                    <View className="flex-row items-center">
                        <TouchableOpacity onPress={handleBack} className="mr-4">
                            <ChevronLeft color="white" size={24} />
                        </TouchableOpacity>
                        <View>
                            {viewMode === 'detail' ? (
                                <>
                                    <Text className="text-white text-lg font-bold">ChronoSculptor</Text>
                                    <Text className="text-gray-500 text-xs uppercase">{selectedRoutine?.title}</Text>
                                </>
                            ) : (
                                <Text className="text-white text-lg font-bold">Signal Tuner</Text>
                            )}
                        </View>
                    </View>

                    {/* Right Actions */}
                    <View className="flex-row space-x-2">
                        {/* Always show Calendar button */}
                        <TouchableOpacity onPress={() => navigation.navigate('ChronoMap' as never)} className="p-2 rounded-full bg-white/5 mr-2">
                            <Calendar color="white" size={20} />
                        </TouchableOpacity>

                        {viewMode === 'detail' && (
                            <>
                                <TouchableOpacity onPress={() => setIsSettingsVisible(true)} className="p-2 rounded-full bg-white/5 mr-2">
                                    <Edit2 color="white" size={20} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleDeleteRoutine} className="p-2 rounded-full bg-white/5">
                                    <Trash2 color="#ef4444" size={20} />
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            )}

            {viewMode === 'list' && (
                <RoutineHub
                    routines={routines}
                    onSelect={(routine) => {
                        setSelectedRoutineId(routine.id);
                        setViewMode('detail');
                    }}
                    onBack={() => navigation.goBack()}
                    onCreate={(newRoutine) => {
                        if (newRoutine) {
                            addRoutine(newRoutine);
                            setSelectedRoutineId(newRoutine.id);
                            setViewMode('detail');
                        } else {
                            initDefaultRoutine();
                        }
                    }}
                    onTestSignal={handleTestSignal}
                />
            )}

            {viewMode === 'detail' && selectedRoutine && (
                <ChronoSculptor
                    routine={selectedRoutine}
                    onBlockPress={(block: RoutineBlock) => console.log('Edit block', block.title)}
                    onAddBlock={handleAddBlock}
                />
            )}

            <RoutineSettingsModal
                visible={isSettingsVisible}
                routine={selectedRoutine}
                onClose={() => setIsSettingsVisible(false)}
                onUpdate={updateRoutine}
            />

            {viewMode === 'tuner' && (
                <View className="flex-1 items-center justify-center">
                    <SignalTuner
                        streak={testStreak}
                        onLock={handleCaptureArtifact}
                        onCancel={() => setViewMode('list')}
                    />
                </View>
            )}

        </SafeAreaView>
    );
};
