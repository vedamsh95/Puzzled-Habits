import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * DreamBackground — A clean, static dark-gradient background.
 */
export const DreamBackground = () => {
    return (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000', zIndex: -1 }}>
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2832&auto=format&fit=crop' }}
                style={{ width: '100%', height: '100%', opacity: 0.6 }}
                resizeMode="cover"
            />
            <LinearGradient
                colors={['transparent', '#000']}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
        </View>
    );
};
