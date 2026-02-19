import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import { Habit } from '../types';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  withRepeat,
  withSequence,
  Easing
} from 'react-native-reanimated';
import Svg, { Defs, ClipPath, Path, Rect, Image as SvgImage, Rect as SvgRect } from 'react-native-svg';
import { generateJigsawGrid } from '../utils/jigsaw';
import * as Haptics from 'expo-haptics';
import { GlassView } from './GlassView';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface HabitCardProps {
  habit: Habit;
  onPress: () => void;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - 48; // Padding 24 * 2
const CARD_HEIGHT = 160;

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onPress }) => {
  const rotate = useSharedValue(0);
  const isDoneToday = habit.lastCompletedDate &&
    new Date(habit.lastCompletedDate).toDateString() === new Date().toDateString();

  const percentage = Math.round((habit.completedPieces / habit.totalPieces) * 100);

  // Calculate last 7 days streak for dots
  const last7DaysActive = useMemo(() => {
    const result: boolean[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      result.push(habit.completionDates.some(cd => cd.startsWith(dateStr)));
    }
    return result;
  }, [habit.completionDates]);

  // Decaying logic: If not done today and more than 24h since last completion
  const isDecaying = !isDoneToday && habit.lastCompletedDate &&
    (Date.now() - new Date(habit.lastCompletedDate).getTime() > 86400000);

  const snakeOffset = useSharedValue(0);
  const decayPulse = useSharedValue(1);

  useEffect(() => {
    snakeOffset.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.linear }),
      -1,
      false
    );

    if (isDecaying) {
      decayPulse.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        true
      );
    }
  }, [isDecaying]);

  // Puzzle Pieces Cache
  const previewPieces = useMemo(() => {
    return generateJigsawGrid(5, 3, CARD_WIDTH, CARD_HEIGHT);
  }, []);

  const maskId = `mask-${habit.id}`;

  const handleFlip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    rotate.value = withTiming(rotate.value === 0 ? 1 : 0, { duration: 600 });
  };

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(rotate.value, [0, 1], [0, 180]);
    return {
      transform: [{ rotateY: `${rotateValue}deg` }],
      zIndex: rotate.value < 0.5 ? 1 : 0,
      opacity: rotate.value < 0.5 ? 1 : 0,
      backfaceVisibility: 'hidden',
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(rotate.value, [0, 1], [180, 360]);
    return {
      transform: [{ rotateY: `${rotateValue}deg` }],
      zIndex: rotate.value > 0.5 ? 1 : 0,
      opacity: rotate.value > 0.5 ? 1 : 0,
      backfaceVisibility: 'hidden',
    };
  });

  // Perimeter for snake border
  const perimeter = (CARD_WIDTH + CARD_HEIGHT) * 2;
  const snakePath = `M 10 0 H ${CARD_WIDTH - 10} A 10 10 0 0 1 ${CARD_WIDTH} 10 V ${CARD_HEIGHT - 10} A 10 10 0 0 1 ${CARD_WIDTH - 10} ${CARD_HEIGHT} H 10 A 10 10 0 0 1 0 ${CARD_HEIGHT - 10} V 10 A 10 10 0 0 1 10 0 Z`;

  const snakeProps = useAnimatedStyle(() => ({
    strokeDashoffset: (1 - snakeOffset.value) * perimeter,
  }));

  const decayStyle = useAnimatedStyle(() => ({
    shadowOpacity: isDecaying ? 0.8 : 0,
    shadowRadius: decayPulse.value * 10,
    borderColor: isDecaying ? `rgba(255, 51, 51, ${decayPulse.value})` : 'rgba(255, 255, 255, 0.1)'
  }));

  return (
    <Pressable onPress={onPress} onLongPress={handleFlip} className="mb-6 relative">
      <Animated.View style={[{ width: '100%', height: CARD_HEIGHT }, decayStyle]} className="rounded-2xl shadow-pop-danger">

        {/* --- FRONT FACE --- */}
        <Animated.View
          className="absolute inset-0 w-full h-full bg-card rounded-2xl overflow-hidden"
          style={[frontAnimatedStyle]}
        >
          {/* 1. Puzzle Layer */}
          <View className="absolute inset-0 opacity-40">
            <Svg width="100%" height="100%" viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}>
              <Defs>
                <ClipPath id={maskId}>
                  {previewPieces.map((p, i) => {
                    const show = i < (percentage / 100) * previewPieces.length;
                    if (show) return <Path key={i} d={p.d} transform={`translate(${p.x}, ${p.y})`} />;
                    return null;
                  })}
                </ClipPath>
              </Defs>

              <SvgRect width="100%" height="100%" fill="#16162a" />

              <SvgImage
                href={{ uri: habit.imageUrl }}
                width="100%" height="100%"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#${maskId})`}
              />
            </Svg>
          </View>

          {/* Snake Border SVG Overlay */}
          <View className="absolute inset-0" pointerEvents="none">
            <Svg width="100%" height="100%" viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}>
              <AnimatedPath
                d={snakePath}
                stroke={isDecaying ? '#ff3333' : '#05d9e8'}
                strokeWidth="2"
                fill="none"
                strokeDasharray={`${perimeter * 0.2} ${perimeter * 0.8}`}
                style={snakeProps}
              />
            </Svg>
          </View>

          {/* 2. Content Overlay */}
          <View className="absolute inset-0 p-5 flex-col justify-between">
            <View className="flex-row justify-between items-start">
              <View>
                <Text className="text-white text-lg font-bold tracking-tight shadow-pop-pink/20 shadow-sm">
                  {habit.title}
                </Text>
                <Text className="text-pop-cyan text-xs font-medium tracking-widest mt-1">
                  {habit.category}
                </Text>
              </View>

              {isDecaying && (
                <View className="bg-pop-danger px-2 py-1 rounded-sm rotate-3">
                  <Text className="text-white text-[8px] font-black uppercase tracking-tighter">Decaying</Text>
                </View>
              )}
            </View>

            <View className="flex-row items-end justify-between">
              <View className="flex-row gap-1">
                {last7DaysActive.map((active, i) => (
                  <View key={i} className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-pop-cyan' : 'bg-white/10'}`} />
                ))}
              </View>
              <Text className="text-white text-2xl font-bold tracking-tighter shadow-sm">{percentage}%</Text>
            </View>
          </View>
        </Animated.View>

        {/* --- BACK FACE --- */}
        <Animated.View
          className="absolute inset-0 w-full h-full bg-dream-dark rounded-2xl overflow-hidden border border-white/10 shadow-lg p-6 justify-center items-center"
          style={[backAnimatedStyle]}
        >
          <GlassView intensity={20} style={{ padding: 20, alignItems: 'center' }}>
            <Text className="text-white/60 text-xs font-bold uppercase tracking-widest mb-2">Vision Clarity</Text>
            <Text className="text-4xl font-bold text-white mb-1">{habit.completedPieces}<Text className="text-lg text-white/40">/{habit.totalPieces}</Text></Text>
            <Text className="text-pop-cyan text-xs font-bold uppercase tracking-widest mt-2">{isDoneToday ? 'Aligned' : 'Drifting'}</Text>
          </GlassView>
        </Animated.View>

      </Animated.View>
    </Pressable>
  );
};
