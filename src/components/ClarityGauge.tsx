import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withRepeat, 
    withTiming, 
    Easing,
    interpolate
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface ClarityGaugeProps {
  percentage: number;
}

export const ClarityGauge = ({ percentage }: ClarityGaugeProps) => {
  const clamped = Math.min(Math.max(percentage, 0), 100);
  
  const rotate = useSharedValue(0);
  const slosh = useSharedValue(0);

  useEffect(() => {
    rotate.value = withRepeat(
        withTiming(360, { duration: 10000, easing: Easing.linear }),
        -1,
        false
    );
    slosh.value = withRepeat(
        withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
    );
  }, []);

  const liquidStyle = useAnimatedStyle(() => {
    return {
        transform: [
            { rotate: `${rotate.value}deg` },
            { translateX: interpolate(slosh.value, [0, 1], [-5, 5]) }
        ],
        bottom: `${clamped - 110}%`,
    };
  });

  return (
    <View className="relative w-full h-52 flex-col items-center justify-end mb-4">
      {/* Outer Glow */}
      <View className="absolute top-0 w-64 h-32 rounded-t-full bg-pop-cyanLight/10 blur-xl" />

      {/* Container */}
      <View className="relative w-64 h-32 items-center justify-end overflow-hidden">
        
        {/* Glass Container */}
        <View className="w-full h-full border-t-2 border-l-2 border-r-2 border-white/20 rounded-t-full overflow-hidden z-10">
           
           {/* Liquid */}
           <Animated.View 
             className="absolute left-[-50%] w-[200%] h-[200%] rounded-[42%]"
             style={liquidStyle}
           >
                <LinearGradient
                    colors={['#05d9e8', '#333399', '#ff00cc']}
                    style={{ flex: 1 }}
                />
                <View className="absolute top-0 left-0 right-0 h-1/4 bg-white/20" />
           </Animated.View>
           
           {/* Refraction/Shine */}
           <LinearGradient
                colors={['rgba(255,255,255,0.2)', 'transparent', 'rgba(0,0,0,0.1)']}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                pointerEvents="none"
           />
        </View>

        {/* Level Markers */}
        <View className="absolute inset-0 z-20 flex-col justify-between p-4 opacity-20">
             {[1, 2, 3].map(i => (
                 <View key={i} className="h-[1px] w-full bg-white" style={{ marginTop: i * 20 }} />
             ))}
        </View>
      </View>

      {/* Text Overlay */}
      <View className="absolute bottom-6 flex-col items-center z-30">
        <Text className="text-6xl font-black text-white shadow-2xl tracking-tighter">
            {clamped}<Text className="text-xl text-white/50">%</Text>
        </Text>
        <Text className="text-[9px] font-black text-pop-cyanLight uppercase tracking-[0.4em] mt-1">
            Vision Clarity
        </Text>
      </View>
    </View>
  );
};
