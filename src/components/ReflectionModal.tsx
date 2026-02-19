import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Button } from './Button';
import { BlurView } from 'expo-blur';

interface ReflectionModalProps {
  visible: boolean;
  onComplete: (sentiment: string) => void;
  xpGained: number;
}

export const ReflectionModal: React.FC<ReflectionModalProps> = ({ visible, onComplete, xpGained }) => {
  const sentiments = [
    { label: "Hard", emoji: "🥵" },
    { label: "Okay", emoji: "😐" },
    { label: "Good", emoji: "🙂" },
    { label: "Great", emoji: "🤩" },
    { label: "Magical", emoji: "✨" },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade">
        <View className="flex-1 items-center justify-center bg-black/80 p-6">
            <View className="bg-[#1a1a2e] border border-white/20 rounded-3xl p-8 max-w-sm w-full items-center shadow-2xl">
                <Text className="text-3xl font-black text-transparent mb-2 text-pop-cyan">
                    +{xpGained} XP
                </Text>
                <Text className="text-white text-lg font-bold mb-6">Vision Clarified.</Text>
                
                <Text className="text-gray-400 text-xs uppercase tracking-widest mb-4">How did it feel?</Text>
                
                <View className="flex-row justify-between gap-2 mb-8 w-full">
                    {sentiments.map((s) => (
                        <TouchableOpacity 
                            key={s.label}
                            onPress={() => onComplete(s.label)}
                            className="items-center"
                        >
                            <Text className="text-3xl mb-1">{s.emoji}</Text>
                            <Text className="text-[10px] text-gray-500">{s.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                
                <Text className="text-[10px] text-gray-600 font-mono text-center">
                    Input helps the algorithm tune your future visions.
                </Text>
            </View>
        </View>
    </Modal>
  );
};
