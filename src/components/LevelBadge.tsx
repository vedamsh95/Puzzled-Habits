import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { getRank, calculateLevel, RANKS } from '../utils/gamification';
import { GlassView } from './GlassView';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  Easing 
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface LevelBadgeProps {
  xp: number;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({ xp }) => {
  const rank = getRank(xp);
  const level = calculateLevel(xp);
  
  // Calculate progress to next rank
  const nextRank = RANKS.find(r => r.minXP > xp);
  const prevRankXP = rank.minXP;
  const nextRankXP = nextRank ? nextRank.minXP : prevRankXP + 1000; 
  const progress = Math.min(100, Math.max(0, ((xp - prevRankXP) / (nextRankXP - prevRankXP)) * 100));

  // Animation for liquid look
  const waveOffset = useSharedValue(0);

  useEffect(() => {
    waveOffset.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, []);

  const waveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(waveOffset.value, [0, 1], [-20, 20]) }]
  }));

  return (
    <GlassView 
      borderRadius={30} 
      intensity={10}
      style={{ paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <View>
          <Text className="text-2xl">{rank.icon}</Text>
      </View>
      <View className="flex-col">
        <View className="flex-row justify-between items-baseline gap-2 w-32">
            <Text className="text-[10px] font-black text-white uppercase tracking-widest">{rank.title}</Text>
            <Text className="text-[8px] font-mono text-pop-cyan">L-{level}</Text>
        </View>
        
        {/* Liquid XP Bar */}
        <View className="w-full h-2 bg-black/40 rounded-full mt-1 overflow-hidden relative border border-white/5">
            <Animated.View 
                className="h-full bg-pop-cyanLight"
                style={[{ width: `${progress}%` }]}
            >
                <LinearGradient
                    colors={['#05d9e8', '#333399']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ flex: 1 }}
                />
                {/* Shine effect */}
                <View className="absolute top-0 left-0 right-0 h-[30%] bg-white/30" />
            </Animated.View>
        </View>
      </View>
    </GlassView>
  );
};

const interpolate = (value: number, input: number[], output: number[]) => {
  'worklet';
  const [minIn, maxIn] = input;
  const [minOut, maxOut] = output;
  return minOut + (maxOut - minOut) * ((value - minIn) / (maxIn - minIn));
};
