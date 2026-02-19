import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { PackageOpen } from 'lucide-react-native';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withSequence, 
    withTiming, 
    withSpring,
    runOnJS 
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface PackOpenerProps {
  onOpen: () => void;
  streak: number;
}

export const PackOpener: React.FC<PackOpenerProps> = ({ onOpen, streak }) => {
  const [isExploding, setIsExploding] = useState(false);
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  const handleOpen = () => {
      // 1. Shake/Bounce Animation
      scale.value = withSequence(
          withTiming(0.9, { duration: 100 }),
          withTiming(1.1, { duration: 100 }),
          withSpring(1)
      );
      rotate.value = withSequence(
          withTiming(-5, { duration: 50 }),
          withTiming(5, { duration: 50 }),
          withTiming(-5, { duration: 50 }),
          withTiming(0, { duration: 50 })
      );
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // 2. Explode Delay
      setTimeout(() => {
          setIsExploding(true);
          // 3. Callback
          setTimeout(onOpen, 1000);
      }, 600);
  };

  const boxStyle = useAnimatedStyle(() => {
      return {
          transform: [
              { scale: scale.value },
              { rotate: `${rotate.value}deg` }
          ]
      };
  });

  if (isExploding) {
      return (
          <View className="absolute inset-0 items-center justify-center z-50 bg-white/90">
              <Text className="text-4xl font-black text-black">PIECES UNLOCKED!</Text>
          </View>
      );
  }

  return (
    <View className="flex-1 items-center justify-center p-8">
       <Animated.View style={[boxStyle]}>
           <TouchableOpacity 
             onPress={handleOpen}
             activeOpacity={0.9}
             className="w-48 h-64 rounded-xl shadow-2xl items-center justify-center border-4 border-white overflow-hidden"
             style={{ backgroundColor: '#9b59b6' }} // pop-purple
           >
              {/* Gradient bg workaround if simpler */}
              <View className="absolute inset-0 bg-pop-purple opacity-50" />
              
              <PackageOpen size={64} color="white" className="mb-4" />
              <Text className="text-white font-black text-2xl uppercase tracking-widest shadow-md">Day Pack</Text>
              
              <View className="absolute top-2 right-2 bg-pop-yellow px-2 py-1 rounded-full">
                  <Text className="text-black text-xs font-bold">x{Math.min(streak + 1, 5)} Cards</Text>
              </View>

              <View className="absolute bottom-8">
                  <Text className="text-white/50 text-xs font-mono uppercase">Tap to Open</Text>
              </View>
           </TouchableOpacity>
       </Animated.View>
    </View>
  );
};
