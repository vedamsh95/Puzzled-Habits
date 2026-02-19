import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Modal, TouchableOpacity, Alert, Animated, PanResponder, StyleSheet, Dimensions } from 'react-native';
import { X, Clock, AlignLeft, Trash2, Check, ChevronRight, Type } from 'lucide-react-native';
import { RoutineBlock } from '@/types';
import * as Haptics from 'expo-haptics';

interface RoutineDetailModalProps {
    visible: boolean;
    routine: RoutineBlock | null;
    onClose: () => void;
    onUpdate: (id: string, updates: Partial<RoutineBlock>) => void;
    onDelete: (id: string) => void;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const SLIDER_WIDTH = SCREEN_WIDTH - 64; // px-8 * 2
const SLIDER_height = 64;

export const RoutineDetailModal: React.FC<RoutineDetailModalProps> = ({
    visible,
    routine,
    onClose,
    onUpdate,
    onDelete
}) => {
    const [title, setTitle] = useState('');
    const [startTime, setStartTime] = useState('');
    const [duration, setDuration] = useState('');
    const [notes, setNotes] = useState('');

    // Slide to Complete Animation
    const slideX = useRef(new Animated.Value(0)).current;
    const [isCompletedState, setIsCompletedState] = useState(false);

    useEffect(() => {
        if (routine) {
            setTitle(routine.title);
            setStartTime(routine.startTime);
            setDuration(routine.durationMinutes.toString());
            setNotes(routine.notes || '');
            setIsCompletedState(routine.isCompleted || false);
            slideX.setValue(routine.isCompleted ? SLIDER_WIDTH - 64 : 0);
        }
    }, [routine, visible]);

    const handleSave = () => {
        if (!routine) return;
        onUpdate(routine.id, {
            title,
            startTime,
            durationMinutes: parseInt(duration) || 15,
            notes,
            isCompleted: isCompletedState
        });
        onClose();
    };

    const handleDelete = () => {
        if (!routine) return;
        Alert.alert(
            "Delete Block",
            "Are you sure you want to remove this block?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        onDelete(routine.id);
                        onClose();
                    }
                }
            ]
        );
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                // Determine start offset based on current state? 
                // Usually we start from where the knob is.
                // Simplified: only allow sliding if not already completed (or allow toggle)
                slideX.setOffset(slideX._value);
                slideX.setValue(0);
            },
            onPanResponderMove: Animated.event(
                [null, { dx: slideX }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: (_, gestureState) => {
                slideX.flattenOffset();

                // Threshold to complete
                const threshold = SLIDER_WIDTH * 0.5;
                const endPos = SLIDER_WIDTH - 64; // Width of slider minus knob width

                if (slideX._value > threshold) {
                    // Snap to complete
                    Animated.spring(slideX, {
                        toValue: endPos,
                        useNativeDriver: false
                    }).start();
                    if (!isCompletedState) {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        setIsCompletedState(true);
                    }
                } else {
                    // Reset
                    Animated.spring(slideX, {
                        toValue: 0,
                        useNativeDriver: false
                    }).start();
                    setIsCompletedState(false);
                }
            }
        })
    ).current;

    // Interpolate color based on slide position
    const backgroundColor = slideX.interpolate({
        inputRange: [0, SLIDER_WIDTH - 64],
        outputRange: ['rgba(255,255,255,0.1)', 'rgba(16, 185, 129, 0.2)']
    });

    if (!routine) return null;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Header */}
                    <View className="flex-row justify-between items-center mb-6">
                        <TouchableOpacity onPress={handleDelete} className="p-2 rounded-full bg-red-500/10">
                            <Trash2 size={20} color="#ef4444" />
                        </TouchableOpacity>
                        <Text className="text-white font-bold text-lg tracking-wider">EDIT BLOCK</Text>
                        <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-white/10">
                            <X size={20} color="white" />
                        </TouchableOpacity>
                    </View>

                    <View className="mb-8 space-y-4">
                        {/* Title Input */}
                        <View>
                            <Text className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Block Title</Text>
                            <View className="bg-white/5 rounded-2xl border border-white/10 flex-row items-center px-4 py-3">
                                <Type size={16} color="rgba(255,255,255,0.4)" />
                                <TextInput
                                    value={title}
                                    onChangeText={setTitle}
                                    className="flex-1 text-white text-lg font-bold ml-3"
                                    placeholder="Routine Title"
                                    placeholderTextColor="rgba(255,255,255,0.2)"
                                />
                            </View>
                        </View>

                        {/* Time & Duration Row */}
                        <View className="flex-row space-x-4">
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Start Time</Text>
                                <View className="bg-white/5 rounded-2xl border border-white/10 flex-row items-center px-4 py-3">
                                    <Clock size={16} color="rgba(255,255,255,0.4)" />
                                    <TextInput
                                        value={startTime}
                                        onChangeText={setStartTime}
                                        className="flex-1 text-white text-base font-bold ml-3"
                                        placeholder="00:00"
                                        placeholderTextColor="rgba(255,255,255,0.2)"
                                    />
                                </View>
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Duration (min)</Text>
                                <View className="bg-white/5 rounded-2xl border border-white/10 flex-row items-center px-4 py-3">
                                    <Clock size={16} color="rgba(255,255,255,0.4)" />
                                    <TextInput
                                        value={duration}
                                        onChangeText={setDuration}
                                        className="flex-1 text-white text-base font-bold ml-3"
                                        placeholder="15"
                                        placeholderTextColor="rgba(255,255,255,0.2)"
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Notes Input */}
                        <View>
                            <Text className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Notes</Text>
                            <View className="bg-white/5 rounded-2xl border border-white/10 flex-row items-start px-4 py-3 h-24">
                                <AlignLeft size={16} color="rgba(255,255,255,0.4)" style={{ marginTop: 4 }} />
                                <TextInput
                                    value={notes}
                                    onChangeText={setNotes}
                                    className="flex-1 text-white text-base ml-3 leading-5"
                                    placeholder="Add details..."
                                    placeholderTextColor="rgba(255,255,255,0.2)"
                                    multiline
                                    textAlignVertical="top"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Completion Slider */}
                    <View style={{ height: 64, borderRadius: 16, overflow: 'hidden', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
                        <Animated.View style={{ flex: 1, backgroundColor }}>
                            <View className="absolute inset-0 items-center justify-center">
                                <Text className="text-white/30 font-bold tracking-widest uppercase text-xs">
                                    {isCompletedState ? 'COMPLETED' : 'SLIDE TO COMPLETE'}
                                </Text>
                            </View>

                            <Animated.View
                                style={{
                                    width: 64,
                                    height: 64,
                                    borderRadius: 14,
                                    backgroundColor: isCompletedState ? '#10b981' : 'white',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transform: [{ translateX: slideX }]
                                }}
                                {...panResponder.panHandlers}
                            >
                                {isCompletedState ? <Check size={24} color="black" /> : <ChevronRight size={24} color="black" />}
                            </Animated.View>
                        </Animated.View>
                    </View>

                    <TouchableOpacity
                        onPress={handleSave}
                        className="bg-white rounded-2xl py-4 items-center shadow-lg shadow-white/10"
                    >
                        <Text className="text-black font-black text-lg tracking-wider">SAVE CHANGES</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: '#16162a',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 32,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
    },
});
