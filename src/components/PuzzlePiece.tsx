import React from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  withTiming
} from 'react-native-reanimated';
import Svg, { Path, G, Defs, ClipPath, Image as SvgImage, LinearGradient, Stop } from 'react-native-svg';
import { JigsawPiece } from '@/utils/jigsaw';
import * as Haptics from 'expo-haptics';

const safeHaptic = async (fn: () => Promise<void>) => {
  try { await fn(); } catch { /* silently fail */ }
};

interface PuzzlePieceProps {
  piece: JigsawPiece;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  scale: number;
  isPlaced: boolean;
  onDrop: (id: number, absoluteX: number, absoluteY: number) => void;
}

export const PuzzlePiece: React.FC<PuzzlePieceProps> = ({
  piece,
  imageUrl,
  imageWidth,
  imageHeight,
  scale,
  isPlaced,
  onDrop
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const contextX = useSharedValue(0);
  const contextY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const zIndex = useSharedValue(isPlaced ? 0 : 10);

  const pan = Gesture.Pan()
    .enabled(!isPlaced)
    .onStart(() => {
      contextX.value = translateX.value;
      contextY.value = translateY.value;
      isDragging.value = true;
      zIndex.value = 100;
      runOnJS(safeHaptic)(() => Haptics.selectionAsync());
    })
    .onUpdate((event) => {
      translateX.value = contextX.value + event.translationX;
      translateY.value = contextY.value + event.translationY;
    })
    .onEnd((event) => {
      isDragging.value = false;
      zIndex.value = 10;
      runOnJS(onDrop)(piece.id, event.absoluteX, event.absoluteY);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: withTiming(isDragging.value ? 1.1 : 1) }
    ],
    zIndex: zIndex.value,
    opacity: isPlaced ? 1 : 0.9
  }));

  const maskId = `clip-${piece.id}`;
  const gradId = `border-grad-${piece.id}`;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.container, animatedStyle, {
        width: piece.width,
        height: piece.height,
        left: piece.x,
        top: piece.y,
        position: 'absolute'
      }]}>
        <Svg width={piece.width} height={piece.height} viewBox={`${piece.x} ${piece.y} ${piece.width} ${piece.height}`}>
          <Defs>
            <ClipPath id={maskId}>
              <Path d={piece.d} transform={`translate(${piece.x}, ${piece.y})`} />
            </ClipPath>
            <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#a855f7" stopOpacity="0.6" />
              <Stop offset="0.5" stopColor="#06b6d4" stopOpacity="0.6" />
              <Stop offset="1" stopColor="#ec4899" stopOpacity="0.6" />
            </LinearGradient>
          </Defs>

          {/* The Image Chunk */}
          <SvgImage
            href={{ uri: imageUrl }}
            width={imageWidth}
            height={imageHeight}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${maskId})`}
          />

          {/* Gradient Border */}
          <Path
            d={piece.d}
            transform={`translate(${piece.x}, ${piece.y})`}
            stroke={`url(#${gradId})`}
            strokeWidth={1.5}
            fill="none"
          />
        </Svg>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {}
});
