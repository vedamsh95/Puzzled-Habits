import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { X, Check } from 'lucide-react-native';
import { Routine } from '@/types';
import { GlassView } from './GlassView';

interface RoutineSettingsModalProps {
    visible: boolean;
    routine: Routine | null;
    onClose: () => void;
    onUpdate: (id: string, updates: Partial<Routine>) => void;
}

const COLORS = [
    '#ef4444', // Red
    '#f97316', // Orange
    '#f59e0b', // Amber
    '#84cc16', // Lime
    '#10b981', // Emerald
    '#06b6d4', // Cyan
    '#3b82f6', // Blue
    '#8b5cf6', // Violet
    '#d946ef', // Fuchsia
    '#f43f5e', // Rose
];

export const RoutineSettingsModal: React.FC<RoutineSettingsModalProps> = ({
    visible,
    routine,
    onClose,
    onUpdate
}) => {
    const [title, setTitle] = useState('');
    const [selectedColor, setSelectedColor] = useState('#8b5cf6');

    useEffect(() => {
        if (routine) {
            setTitle(routine.title);
            setSelectedColor(routine.color || '#8b5cf6');
        }
    }, [routine, visible]);

    const handleSave = () => {
        if (!routine) return;
        onUpdate(routine.id, {
            title,
            color: selectedColor
        });
        onClose();
    };

    if (!routine) return null;

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 }}>
                <GlassView intensity={40} borderRadius={24} style={{ padding: 24, borderWidth: 1, borderColor: selectedColor }}>
                    <View className="flex-row justify-between items-center mb-6">
                        <Text className="text-white font-bold text-xl tracking-wider">EDIT PROTOCOL</Text>
                        <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-white/10">
                            <X size={20} color="white" />
                        </TouchableOpacity>
                    </View>

                    {/* Title Input */}
                    <View className="mb-6">
                        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Protocol Name</Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            className="bg-black/30 text-white text-lg font-bold px-4 py-3 rounded-xl border border-white/10"
                            placeholder="Routine Name"
                            placeholderTextColor="rgba(255,255,255,0.2)"
                            autoFocus
                        />
                    </View>

                    {/* Color Picker */}
                    <View className="mb-8">
                        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Signal Color</Text>
                        <View className="flex-row flex-wrap gap-3">
                            {COLORS.map(color => (
                                <TouchableOpacity
                                    key={color}
                                    onPress={() => setSelectedColor(color)}
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 18,
                                        backgroundColor: color,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderWidth: selectedColor === color ? 2 : 0,
                                        borderColor: 'white'
                                    }}
                                >
                                    {selectedColor === color && <Check size={20} color="white" strokeWidth={3} />}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={handleSave}
                        className="rounded-xl py-4 items-center shadow-lg"
                        style={{ backgroundColor: selectedColor }}
                    >
                        <Text className="text-white font-black text-lg tracking-wider">SAVE CHANGES</Text>
                    </TouchableOpacity>
                </GlassView>
            </View>
        </Modal>
    );
};
