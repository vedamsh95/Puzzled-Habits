import React, { useState } from 'react';
import { View, Text, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  withSequence,
  withTiming,
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import { Scissors, Zap, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const safeHaptic = async (fn: () => Promise<void>) => {
  try { await fn(); } catch { /* silently fail */ }
};

interface BoosterPackProps {
  onOpen: () => void;
  pieceCount: number;
  isSpikeDay?: boolean;
}

export const BoosterPack: React.FC<BoosterPackProps> = ({ onOpen, pieceCount, isSpikeDay }) => {
  const [isOpened, setIsOpened] = useState(false);
  const tearProgress = useSharedValue(0);
  const packScale = useSharedValue(1);
  const explodeOpacity = useSharedValue(0);

  const handleOpenTrigger = () => {
    setIsOpened(true);
    safeHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    explodeOpacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(0, { duration: 800 })
    );
    setTimeout(onOpen, 1200);
  };

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (isOpened) return;
      const progress = Math.max(0, Math.min(1, e.translationX / (SCREEN_WIDTH * 0.5)));
      tearProgress.value = progress;

      if (progress > 0.95) {
        runOnJS(handleOpenTrigger)();
      }
    })
    .onEnd(() => {
      if (tearProgress.value < 0.95) {
        tearProgress.value = withSpring(0);
      }
    });

  const zipStyle = useAnimatedStyle(() => ({
    width: `${tearProgress.value * 100}%`
  }));

  const packStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: packScale.value },
      { translateX: interpolate(tearProgress.value, [0, 1], [0, 10], { extrapolateRight: Extrapolation.CLAMP }) }
    ],
    opacity: withTiming(isOpened ? 0 : 1)
  }));

  const explodeStyle = useAnimatedStyle(() => ({
    opacity: explodeOpacity.value,
    transform: [{ scale: interpolate(explodeOpacity.value, [0, 1], [0.5, 3]) }]
  }));

  return (
    <View style={{
      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      zIndex: 50, alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.92)'
    }}>

      {/* Explosion Effect */}
      <Animated.View style={[{ position: 'absolute' }, explodeStyle]}>
        <View style={{ width: 300, height: 300, borderRadius: 150, backgroundColor: isSpikeDay ? '#f59e0b' : '#ff00cc', opacity: 0.3 }} />
        <Sparkles size={100} color={isSpikeDay ? '#f59e0b' : '#ff00cc'} style={{ position: 'absolute', alignSelf: 'center', top: 100 }} />
      </Animated.View>

      <Animated.View style={[{
        width: 288, height: 420, borderRadius: 24, overflow: 'hidden',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
      }, packStyle]}>
        <LinearGradient
          colors={isSpikeDay ? ['#92400e', '#78350f', '#451a03'] : ['#1a1a2e', '#16213e', '#0f0c29']}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />

        {/* Holographic accent */}
        <LinearGradient
          colors={['transparent', isSpikeDay ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 0, 204, 0.1)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />

        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
          <View style={{ width: 48, height: 4, backgroundColor: isSpikeDay ? '#f59e0b' : '#ec4899', marginBottom: 24, borderRadius: 2 }} />
          <Text style={{ fontSize: 36, fontWeight: '900', color: 'white', textAlign: 'center', textTransform: 'uppercase', fontStyle: 'italic', letterSpacing: -1, lineHeight: 40, marginBottom: 4 }}>
            {isSpikeDay ? 'SPIKE\nPACK' : 'VISION\nPACK'}
          </Text>
          <Text style={{ fontSize: 9, fontFamily: 'monospace', color: isSpikeDay ? '#fcd34d' : '#67e8f9', textTransform: 'uppercase', letterSpacing: 4, marginBottom: 32 }}>
            {isSpikeDay ? '⚡ JACKPOT DAY' : 'PROTOCOL UNLOCKED'}
          </Text>

          <View style={{
            backgroundColor: isSpikeDay ? '#f59e0b' : '#ec4899',
            paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10,
            alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
          }}>
            <Text style={{ color: 'white', fontWeight: '900', fontSize: 22, textTransform: 'uppercase', fontStyle: 'italic' }}>
              +{pieceCount} PIECES
            </Text>
          </View>

          <View style={{ marginTop: 48, opacity: 0.2 }}>
            <Zap size={48} color="white" />
          </View>
        </View>

        {/* Tear Strip Area */}
        <View style={{
          position: 'absolute', top: 80, left: 0, right: 0, height: 56,
          backgroundColor: 'rgba(0,0,0,0.4)',
          borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
          justifyContent: 'center',
        }}>
          <GestureDetector gesture={pan}>
            <View style={{ width: '100%', height: '100%', justifyContent: 'center' }}>
              <Text style={{
                position: 'absolute', width: '100%', textAlign: 'center',
                fontSize: 9, fontWeight: '900', color: 'white', opacity: 0.2, letterSpacing: 3
              }}>
                DRAG TO REVEAL &gt;&gt;&gt;
              </Text>

              <Animated.View style={[{
                height: '100%',
                backgroundColor: isSpikeDay ? '#f59e0b' : '#ec4899',
                borderRightWidth: 6, borderRightColor: 'white',
                flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
                paddingHorizontal: 12,
              }, zipStyle]}>
                <Scissors size={18} color="white" />
              </Animated.View>
            </View>
          </GestureDetector>
        </View>
      </Animated.View>
    </View>
  );
};
