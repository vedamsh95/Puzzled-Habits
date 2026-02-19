import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { GlassView } from './GlassView';
import { Compass, Plus, User, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface DreamDockProps {
    onPressHome: () => void;
    onPressCreate: () => void;
    onPressProfile: () => void;
}

export const DreamDock = ({ onPressHome, onPressCreate, onPressProfile }: DreamDockProps) => {
    return (
        <View className="absolute bottom-10 self-center">
            <GlassView
                intensity={30}
                borderRadius={40}
                style={{
                    flexDirection: 'row',
                    padding: 8,
                    gap: 8,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.1)'
                }}
            >
                <TouchableOpacity
                    onPress={() => {
                        try { Haptics.selectionAsync(); } catch { }
                        onPressHome();
                    }}
                    className="w-14 h-14 items-center justify-center rounded-full bg-white/5 active:bg-white/10"
                >
                    <Compass size={24} color="#05d9e8" />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => {
                        try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch { }
                        onPressCreate();
                    }}
                    className="w-20 h-14 items-center justify-center rounded-full bg-pop-pink shadow-lg shadow-pop-pink/40"
                >
                    <Plus size={28} color="white" strokeWidth={3} />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => {
                        try { Haptics.selectionAsync(); } catch { }
                        onPressProfile();
                    }}
                    className="w-14 h-14 items-center justify-center rounded-full bg-white/5 active:bg-white/10"
                >
                    <User size={24} color="#bd93f9" />
                </TouchableOpacity>
            </GlassView>
        </View>
    );
};
