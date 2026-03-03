import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, ScrollView, Image, TouchableOpacity, Dimensions } from 'react-native';
import { Sigil } from './Sigil';
import { ChevronLeft, Lock, Zap, Upload, ImageIcon } from 'lucide-react-native';
import { pickVisionImage } from '../services/gemini';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Slider from '@react-native-community/slider';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withSequence } from 'react-native-reanimated';
import { GlassView } from './GlassView';

// Safe haptics wrapper — prevents crashes on platforms where Haptics isn't available
const safeHaptic = async (fn: () => Promise<void>) => {
    try { await fn(); } catch { /* silently fail */ }
};

import { useNavigation } from '@react-navigation/native';
import { useStore, AppState } from '@/store/useStore';
import { HabitCategory } from '@/types';
import { calculateTotalPieces } from '@/utils/puzzleLogic';

export const ManifestationScreen = () => {
    const navigation = useNavigation();
    const addHabit = useStore((state: AppState) => state.addHabit);

    const [title, setTitle] = useState('');
    const [days, setDays] = useState(30);
    const [pact, setPact] = useState('');
    const [isPactSealed, setIsPactSealed] = useState(false);

    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);

    const sealScale = useSharedValue(0);

    const handlePickImage = useCallback(async () => {
        safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
        const uri = await pickVisionImage();
        if (uri) setSelectedImage(uri);
    }, []);

    const handleSealPact = () => {
        if (!pact) return;
        safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
        setIsPactSealed(true);
        sealScale.value = withSequence(
            withSpring(1.5),
            withSpring(1)
        );
    };

    const handleInitiate = () => {
        if (!isPactSealed) return;
        safeHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));

        const totalPieces = calculateTotalPieces(days);

        const newHabit = {
            id: Date.now().toString(),
            title,
            imageUrl: selectedImage || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&q=80',
            frequency: { type: 'daily' as const, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
            streak: 0,
            completionDates: [],
            category: 'Identity' as HabitCategory,
            identity: pact,
            routineId: null,
            visionPrompt: title,
            duration: days,
            totalPieces,
            completedPieces: 0,
            gridSize: 4, // 4x5 or similar
            createdAt: new Date().toISOString(),
            isCompleted: false,
            lastCompletedDate: null,
            placedPieceIndices: [],
            unlockedPieceIndices: [],
            dailyLogs: []
        };

        addHabit(newHabit);
        navigation.goBack();
    };

    const sealStyle = useAnimatedStyle(() => ({
        transform: [{ scale: sealScale.value }],
        opacity: sealScale.value > 0 ? 1 : 0
    }));

    return (
        <SafeAreaView className="flex-1 bg-[#0f0c29]">
            <ScrollView className="flex-1" contentContainerStyle={{ padding: 24, paddingBottom: 100 }}>

                {/* Header */}
                <View className="flex-row justify-between items-start mb-8">
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        className="flex-row items-center bg-white/5 px-4 py-2 rounded-full border border-white/10"
                    >
                        <ChevronLeft size={16} color="white" />
                        <Text className="text-white text-[10px] font-black uppercase ml-2 tracking-widest">Abort</Text>
                    </TouchableOpacity>
                    <View className="items-end">
                        <Text className="text-xl font-black text-pop-cyanLight uppercase tracking-widest">
                            Manifestation
                        </Text>
                        <Text className="text-[9px] font-mono text-gray-500 uppercase tracking-[0.2em]">Protocol v2.4</Text>
                    </View>
                </View>

                {/* 1. THE VISION */}
                <View className="mb-10">
                    <GlassView intensity={10} style={{ padding: 24, flexDirection: 'row', alignItems: 'center' }}>
                        <View className="mr-6">
                            <Sigil seed={title} size={64} />
                        </View>
                        <View className="flex-1">
                            <Text className="text-[10px] font-black text-pop-cyanLight uppercase tracking-[0.2em] mb-1">
                                I will become...
                            </Text>
                            <TextInput
                                value={title}
                                onChangeText={setTitle}
                                placeholder="IDENTITY"
                                placeholderTextColor="rgba(255,255,255,0.2)"
                                className="bg-transparent text-2xl font-black text-white p-0 uppercase tracking-tight"
                                autoFocus
                            />
                        </View>
                    </GlassView>
                </View>

                {/* 2. THE VISIONIST — Image Upload */}
                <View className="mb-10">
                    <View className="p-1 rounded-2xl border border-white/10 bg-black/40 overflow-hidden relative">
                        <TouchableOpacity
                            onPress={handlePickImage}
                            activeOpacity={0.7}
                            className="w-full aspect-video bg-black/60 rounded-xl overflow-hidden items-center justify-center"
                        >
                            {selectedImage ? (
                                <>
                                    <Image
                                        source={{ uri: selectedImage }}
                                        className="w-full h-full opacity-70"
                                        resizeMode="cover"
                                    />
                                    {/* Re-upload overlay */}
                                    <View className="absolute inset-0 items-center justify-center bg-black/30">
                                        <View className="bg-white/10 p-3 rounded-full border border-white/20">
                                            <Upload size={20} color="white" />
                                        </View>
                                        <Text className="text-white font-mono text-[9px] uppercase mt-2 tracking-widest">Tap to change</Text>
                                    </View>
                                </>
                            ) : (
                                <TouchableOpacity
                                    onPress={handlePickImage}
                                    className="items-center"
                                >
                                    <View className="bg-white/5 p-5 rounded-2xl border border-dashed border-white/20 items-center">
                                        <ImageIcon size={36} color="#05d9e8" />
                                        <Text className="text-pop-cyan font-black uppercase text-[10px] tracking-widest mt-3">
                                            Upload Vision
                                        </Text>
                                        <Text className="text-white/30 font-mono text-[8px] uppercase mt-1 tracking-wider">
                                            Tap to select image
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                            <LinearGradient colors={['transparent', 'rgba(15,12,41,1)']} className="absolute inset-0" pointerEvents="none" />
                        </TouchableOpacity>
                        <View className="absolute bottom-4 left-4">
                            <Text className="text-white/50 font-mono text-[9px] uppercase tracking-widest">{selectedImage ? 'Vision Loaded' : 'No Vision Set'}</Text>
                        </View>
                    </View>
                </View>

                {/* 3. THE HORIZON (Duration) */}
                <View className="mb-10">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">The Horizon</Text>
                        <Text
                            className="font-mono text-[10px] font-bold"
                            style={{
                                color: days <= 30 ? '#05d9e8' : days <= 90 ? '#9b59b6' : '#ff00cc'
                            }}
                        >
                            {days <= 30 ? 'SPRINT' : days <= 90 ? 'ROUTINE' : 'LIFESTYLE'} • {days} SOLAR DAYS
                        </Text>
                    </View>

                    <View className="bg-white/5 p-8 rounded-2xl border border-white/10">
                        <Slider
                            style={{ width: '100%', height: 40 }}
                            minimumValue={7}
                            maximumValue={365}
                            step={1}
                            value={days}
                            onValueChange={(v) => {
                                if (Math.round(v) !== days) {
                                    safeHaptic(() => Haptics.selectionAsync());
                                    setDays(Math.round(v));
                                }
                            }}
                            minimumTrackTintColor={days <= 30 ? '#05d9e8' : days <= 90 ? '#9b59b6' : '#ff00cc'}
                            maximumTrackTintColor="rgba(255,255,255,0.1)"
                            thumbTintColor={days <= 30 ? '#05d9e8' : days <= 90 ? '#9b59b6' : '#ff00cc'}
                        />
                        <View className="flex-row justify-between mt-2 px-1">
                            <Text className="text-[8px] font-mono text-gray-700">7D</Text>
                            <Text className="text-[8px] font-mono text-gray-700">365D</Text>
                        </View>
                    </View>
                </View>

                {/* 4. THE PACT (Seal) */}
                <View className="mb-10">
                    <Text className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-4">The Pact</Text>
                    <View className="bg-white/5 p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                        <TextInput
                            value={pact}
                            onChangeText={setPact}
                            placeholder="I COMMIT TO THIS BECAUSE..."
                            placeholderTextColor="rgba(255,255,255,0.1)"
                            multiline
                            numberOfLines={4}
                            editable={!isPactSealed}
                            className={`text-white font-mono text-xs leading-5 ${isPactSealed ? 'opacity-20 blur-sm' : ''}`}
                            style={{ minHeight: 80, textAlignVertical: 'top' }}
                        />

                        {!isPactSealed ? (
                            <TouchableOpacity
                                onPress={handleSealPact}
                                disabled={!pact}
                                className={`mt-4 items-center justify-center py-3 rounded-lg border border-pop-pink/50 ${!pact ? 'opacity-30' : ''}`}
                            >
                                <Text className="text-pop-pink font-black uppercase tracking-widest text-xs">Seal Contract</Text>
                            </TouchableOpacity>
                        ) : (
                            <Animated.View
                                style={[{ position: 'absolute', top: '50%', left: '50%', marginLeft: -40, marginTop: -40 }, sealStyle]}
                            >
                                <View className="w-20 h-20 rounded-full bg-pop-pink items-center justify-center shadow-2xl shadow-pop-pink border-4 border-white/20">
                                    <Lock size={32} color="white" />
                                </View>
                            </Animated.View>
                        )}
                    </View>
                </View>

                {/* 5. INITIATE */}
                {isPactSealed && (
                    <View className="mb-10 animate-fade-in">
                        <GlassView intensity={20} style={{ padding: 24, borderRadius: 24 }}>
                            <TouchableOpacity
                                onPress={handleInitiate}
                                className="w-full py-5 rounded-xl flex-row items-center justify-center bg-pop-cyanLight shadow-lg shadow-pop-cyanLight"
                            >
                                <Text className="text-black font-black uppercase tracking-[0.4em] mr-2">Initiate</Text>
                                <Zap size={18} color="black" />
                            </TouchableOpacity>
                        </GlassView>
                    </View>
                )}

            </ScrollView>
        </SafeAreaView>
    );
};
