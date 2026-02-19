import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mood } from '@/types';
import { X } from 'lucide-react-native';

interface JournalModalProps {
    visible: boolean;
    habitTitle: string;
    dayNumber: number;
    onSubmit: (mood: Mood, note?: string) => void;
    onClose: () => void;
}

const MOODS: { key: Mood; emoji: string; label: string; color: string }[] = [
    { key: 'cheerful', emoji: '😊', label: 'Cheerful', color: '#4ade80' },
    { key: 'good', emoji: '😃', label: 'Good', color: '#60a5fa' },
    { key: 'neutral', emoji: '😐', label: 'Neutral', color: '#a78bfa' },
    { key: 'tired', emoji: '😓', label: 'Tired', color: '#fbbf24' },
    { key: 'struggled', emoji: '😤', label: 'Struggled', color: '#f87171' },
];

export const JournalModal: React.FC<JournalModalProps> = ({
    visible,
    habitTitle,
    dayNumber,
    onSubmit,
    onClose,
}) => {
    const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
    const [note, setNote] = useState('');

    const handleSubmit = () => {
        if (!selectedMood) return;
        onSubmit(selectedMood, note.trim() || undefined);
        setSelectedMood(null);
        setNote('');
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
                <View style={{
                    backgroundColor: '#13112b',
                    borderTopLeftRadius: 28,
                    borderTopRightRadius: 28,
                    paddingHorizontal: 24,
                    paddingTop: 20,
                    paddingBottom: 40,
                    borderTopWidth: 1,
                    borderTopColor: 'rgba(255,255,255,0.08)',
                }}>
                    {/* Handle */}
                    <View style={{ width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 2, alignSelf: 'center', marginBottom: 20 }} />

                    {/* Close */}
                    <TouchableOpacity
                        onPress={onClose}
                        style={{ position: 'absolute', top: 20, right: 20, padding: 4 }}
                    >
                        <X size={20} color="rgba(255,255,255,0.4)" />
                    </TouchableOpacity>

                    {/* Title */}
                    <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 }}>
                        Day {dayNumber} • {habitTitle}
                    </Text>
                    <Text style={{ color: 'white', fontSize: 22, fontWeight: '800', marginBottom: 24 }}>
                        How did it go today?
                    </Text>

                    {/* Mood Grid */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 }}>
                        {MOODS.map(m => {
                            const isSelected = selectedMood === m.key;
                            return (
                                <TouchableOpacity
                                    key={m.key}
                                    onPress={() => setSelectedMood(m.key)}
                                    style={{
                                        alignItems: 'center',
                                        paddingVertical: 12,
                                        paddingHorizontal: 8,
                                        borderRadius: 16,
                                        backgroundColor: isSelected ? `${m.color}20` : 'transparent',
                                        borderWidth: isSelected ? 1.5 : 1,
                                        borderColor: isSelected ? m.color : 'rgba(255,255,255,0.06)',
                                        flex: 1,
                                        marginHorizontal: 3,
                                    }}
                                >
                                    <Text style={{ fontSize: 28, marginBottom: 4 }}>{m.emoji}</Text>
                                    <Text style={{
                                        color: isSelected ? m.color : 'rgba(255,255,255,0.4)',
                                        fontSize: 9,
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.5,
                                    }}>
                                        {m.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* Note Input */}
                    <TextInput
                        value={note}
                        onChangeText={setNote}
                        placeholder="Quick thoughts (optional)..."
                        placeholderTextColor="rgba(255,255,255,0.2)"
                        multiline
                        maxLength={200}
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.04)',
                            borderRadius: 14,
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.06)',
                            color: 'white',
                            padding: 14,
                            fontSize: 14,
                            minHeight: 72,
                            textAlignVertical: 'top',
                            marginBottom: 24,
                        }}
                    />

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={!selectedMood}
                        style={{ borderRadius: 16, overflow: 'hidden', opacity: selectedMood ? 1 : 0.3 }}
                    >
                        <LinearGradient
                            colors={selectedMood ? ['#a855f7', '#6366f1', '#06b6d4'] : ['#333', '#333']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={{
                                paddingVertical: 16,
                                alignItems: 'center',
                                borderRadius: 16,
                            }}
                        >
                            <Text style={{ color: 'white', fontSize: 14, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' }}>
                                Log & Reveal Pieces
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};
