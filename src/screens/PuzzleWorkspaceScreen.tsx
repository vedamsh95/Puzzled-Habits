import React from 'react';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { PuzzleWorkspace } from '@/components/PuzzleWorkspace';
import { Habit } from '@/types';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type RootStackParamList = {
    PuzzleWorkspace: {
        habitId: string;
        imageUrl: string;
        totalPieces: number;
        placedIndices: number[];
        inventoryIndices: number[];
    };
};

type PuzzleWorkspaceRouteProp = RouteProp<RootStackParamList, 'PuzzleWorkspace'>;

export const PuzzleWorkspaceScreen = () => {
    const route = useRoute<PuzzleWorkspaceRouteProp>();
    const navigation = useNavigation();

    // Fallback if params are missing (should rely on types, but runtime safety)
    const {
        imageUrl = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&q=80',
        totalPieces = 20,
        placedIndices = [],
        inventoryIndices = []
    } = route.params || {};

    // Mock handler for now since we don't have store integration for puzzle logic yet in this screen
    const handlePiecePlaced = (index: number) => {
        console.log('Piece placed:', index);
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <PuzzleWorkspace
                imageUrl={imageUrl}
                totalPieces={totalPieces}
                placedIndices={placedIndices}
                inventoryIndices={inventoryIndices}
                onPiecePlaced={handlePiecePlaced}
            />

            {/* Overlay Back Button */}
            <SafeAreaView style={{ position: 'absolute', top: 0, left: 16 }}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={{
                        padding: 8,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        borderRadius: 20,
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.1)'
                    }}
                >
                    <ChevronLeft color="white" size={24} />
                </TouchableOpacity>
            </SafeAreaView>
        </View>
    );
};
