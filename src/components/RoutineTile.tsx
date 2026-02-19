import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Routine } from '../types';
import { Layers, ArrowRight } from 'lucide-react-native';
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface RoutineTileProps {
  routines: Routine[];
  onPress: () => void;
}

export const RoutineTile: React.FC<RoutineTileProps> = ({ routines, onPress }) => {
  const count = routines.length;
  const hoverValue = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: hoverValue.value,
    transform: [{ translateX: hoverValue.value * 4 }]
  }));

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: hoverValue.value * 6 }]
  }));

  return (
    <Pressable 
        onPress={onPress}
        onPressIn={() => hoverValue.value = withTiming(1)}
        onPressOut={() => hoverValue.value = withTiming(0)}
        className="w-full h-32 bg-[#1a1a2e] border border-white/10 rounded-3xl overflow-hidden mb-6"
    >
        {/* Carbon Fiber Pattern Simulation */}
        <View className="absolute inset-0 opacity-10" style={{ transform: [{ rotate: '45deg' }, { scale: 2 }] }}>
             {Array.from({ length: 20 }).map((_, i) => (
                 <View key={i} className="flex-row">
                    {Array.from({ length: 20 }).map((_, j) => (
                        <View key={j} className="w-2 h-2 border border-white/10" />
                    ))}
                 </View>
             ))}
        </View>

        {/* Hover Gradient */}
        <Animated.View style={[{ position: 'absolute', inset: 0 }, animatedStyle]}>
            <LinearGradient
                colors={['rgba(0, 210, 255, 0.08)', 'transparent']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                className="flex-1"
            />
        </Animated.View>
        
        <View className="absolute inset-0 p-6 flex-col justify-between z-10">
            <View className="flex-row justify-between items-start">
                <View className="flex-row items-center space-x-4">
                    <View className="p-3 bg-pop-cyan/10 rounded-xl border border-pop-cyan/20">
                        <Layers size={22} color="#05d9e8" />
                    </View>
                    <View>
                        <Text className="text-xl font-black text-white uppercase tracking-tighter">Daily Routine</Text>
                        <Text className="text-[10px] text-pop-cyan font-mono uppercase tracking-widest mt-0.5">
                           {count === 0 ? "Setup Required" : "Protocol Active"}
                        </Text>
                    </View>
                </View>
                <Animated.View style={arrowStyle} className="mt-1">
                    <ArrowRight size={22} color={count === 0 ? "#05d9e8" : "white"} />
                </Animated.View>
            </View>

            <View className="flex-row items-center justify-between">
                 {count === 0 ? (
                     <View className="bg-pop-cyan/20 px-3 py-1.5 rounded-full border border-pop-cyan/30 animate-pulse">
                         <Text className="text-[10px] text-pop-cyanLight font-black uppercase tracking-[0.2em]">
                             TAP TO SETUP
                         </Text>
                     </View>
                 ) : (
                    <View className="flex-row items-center">
                        <View className="flex-row -space-x-2">
                            {routines.slice(0, 4).map((r, i) => (
                                <View 
                                    key={r.id} 
                                    className="w-8 h-8 rounded-full bg-[#16162a] border-2 border-[#1a1a2e] items-center justify-center"
                                    style={{ zIndex: 10 - i }}
                                >
                                    <Text className="text-[10px] font-black text-pop-cyanLight">
                                        {r.title.charAt(0)}
                                    </Text>
                                </View>
                            ))}
                        </View>
                        <Text className="text-[9px] text-gray-500 font-mono ml-3 uppercase tracking-widest">
                            {count} Active Flows
                        </Text>
                    </View>
                 )}
                 
                 <View className="flex-row space-x-1">
                     {[1,2,3].map(i => (
                         <View key={i} className={`w-1 h-1 rounded-full ${count > 0 ? 'bg-pop-cyan' : 'bg-white/10'}`} />
                     ))}
                 </View>
            </View>
        </View>
    </Pressable>
  );
};
