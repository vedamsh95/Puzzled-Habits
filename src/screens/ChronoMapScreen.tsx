import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import { DayBeamView } from '../components/chrono/DayBeamView';
import { WeekFrequencyView } from '../components/chrono/WeekFrequencyView';
import { MonthStarMapView } from '../components/chrono/MonthStarMapView';
import { useStore } from '@/store/useStore';

type ViewMode = 'beam' | 'wave' | 'galaxy';

export const ChronoMapScreen = () => {
    const navigation = useNavigation();
    const [viewMode, setViewMode] = useState<ViewMode>('galaxy'); // Default to Galaxy (Month)

    const tabs: { id: ViewMode; label: string }[] = [
        { id: 'beam', label: 'BEAM' },
        { id: 'wave', label: 'WAVE' },
        { id: 'galaxy', label: 'GALAXY' },
    ];

    return (
        <SafeAreaView className="flex-1 bg-[#050511]" edges={['top']}>
            <StatusBar style="light" />

            {/* Header */}
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-white/5">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4 p-2 bg-white/5 rounded-full">
                        <ChevronLeft color="white" size={20} />
                    </TouchableOpacity>
                    <Text className="text-white text-lg font-black tracking-widest uppercase">Chrono-Map</Text>
                </View>

                {/* Tab Switcher */}
                <View className="flex-row bg-white/5 rounded-lg p-1">
                    {tabs.map(tab => (
                        <TouchableOpacity
                            key={tab.id}
                            onPress={() => setViewMode(tab.id)}
                            className={`px-3 py-1.5 rounded-md ${viewMode === tab.id ? 'bg-white/20' : ''}`}
                        >
                            <Text className={`text-[10px] font-bold ${viewMode === tab.id ? 'text-white' : 'text-gray-500'}`}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Content Area */}
            <View className="flex-1">
                {viewMode === 'beam' && <DayBeamView />}
                {viewMode === 'wave' && <WeekFrequencyView />}
                {viewMode === 'galaxy' && <MonthStarMapView />}
            </View>

        </SafeAreaView>
    );
};
