import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Path, Defs, ClipPath, Image as SvgImage, LinearGradient as SvgLinearGradient, Stop, G } from 'react-native-svg';
import { generateJigsawGrid } from '../utils/jigsaw';
import { getPuzzleGridDimensions } from '../utils/puzzleLogic';
import * as Haptics from 'expo-haptics';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react-native';

const safeHaptic = async (fn: () => Promise<void>) => {
    try { await fn(); } catch { /* silently fail */ }
};

interface PuzzleWorkspaceProps {
    imageUrl: string;
    totalPieces: number;
    placedIndices: number[];
    inventoryIndices: number[];
    onPiecePlaced: (index: number) => void;
}

const SCREEN = Dimensions.get('window');
const BOARD_SIZE = Math.min(SCREEN.width - 40, 360); // Fixed board size

// Gradient colors for piece borders
const BORDER_GRADIENTS = [
    { id: 'grad-edge', colors: ['#a855f7', '#6366f1'] },    // Purple → Indigo
    { id: 'grad-mid', colors: ['#06b6d4', '#8b5cf6'] },    // Cyan → Violet
    { id: 'grad-center', colors: ['#f43f5e', '#f59e0b'] },    // Rose → Amber
    { id: 'grad-placed', colors: ['#10b981', '#06b6d4'] },    // Emerald → Cyan
];

export const PuzzleWorkspace: React.FC<PuzzleWorkspaceProps> = ({
    imageUrl,
    totalPieces,
    placedIndices,
    inventoryIndices,
    onPiecePlaced,
}) => {
    // Workspace state
    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);
    const translationX = useSharedValue(0);
    const translationY = useSharedValue(0);
    const contextX = useSharedValue(0);
    const contextY = useSharedValue(0);

    // Grid / piece calculation
    const { columns: cols, rows } = getPuzzleGridDimensions(totalPieces);

    const pieces = useMemo(() => {
        return generateJigsawGrid(cols, rows, BOARD_SIZE, BOARD_SIZE);
    }, [cols, rows]);

    // Gesture handlers
    const panGesture = Gesture.Pan()
        .onStart(() => {
            contextX.value = translationX.value;
            contextY.value = translationY.value;
        })
        .onUpdate((e) => {
            translationX.value = contextX.value + e.translationX;
            translationY.value = contextY.value + e.translationY;
        });

    const pinchGesture = Gesture.Pinch()
        .onStart(() => { savedScale.value = scale.value; })
        .onUpdate((e) => {
            scale.value = Math.max(0.5, Math.min(4, savedScale.value * e.scale));
        });

    const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

    const boardAnimatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translationX.value },
            { translateY: translationY.value },
            { scale: scale.value }
        ]
    }));

    // Zoom controls
    const handleZoomIn = () => {
        scale.value = withTiming(Math.min(4, scale.value + 0.5));
        safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    };
    const handleZoomOut = () => {
        scale.value = withTiming(Math.max(0.5, scale.value - 0.5));
        safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    };
    const handleReset = () => {
        scale.value = withTiming(1);
        translationX.value = withTiming(0);
        translationY.value = withTiming(0);
        safeHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
    };

    // Tap-to-place: tap a piece in the inventory
    const handleTapPlace = useCallback((pieceId: number) => {
        safeHaptic(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
        onPiecePlaced(pieceId);
    }, [onPiecePlaced]);

    // Categorize pieces for rendering
    const placed = pieces.filter(p => placedIndices.includes(p.id));
    const inventory = pieces.filter(p => inventoryIndices.includes(p.id) && !placedIndices.includes(p.id));
    const missing = pieces.filter(p => !placedIndices.includes(p.id) && !inventoryIndices.includes(p.id));

    // Classify zone for gradient selection
    const getGradientId = (piece: typeof pieces[0], isPlaced: boolean) => {
        if (isPlaced) return 'grad-placed';
        if (piece.isEdge || piece.isCorner) return 'grad-edge';
        if (piece.distFromCenter > 0.4) return 'grad-mid';
        return 'grad-center';
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#0a0a1e' }}>

            {/* ===== PUZZLE BOARD ===== */}
            <View style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            }}>
                {/* Background grid */}
                <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.06 }}>
                    <Svg width="100%" height="100%">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <React.Fragment key={`grid-${i}`}>
                                <Path d={`M ${i * 30} 0 L ${i * 30} 600`} stroke="white" strokeWidth="0.4" />
                                <Path d={`M 0 ${i * 30} L 600 ${i * 30}`} stroke="white" strokeWidth="0.4" />
                            </React.Fragment>
                        ))}
                    </Svg>
                </View>

                <GestureDetector gesture={composedGesture}>
                    <Animated.View style={[{
                        width: BOARD_SIZE,
                        height: BOARD_SIZE,
                    }, boardAnimatedStyle]}>

                        {/* Ghost Image (very faint guide) */}
                        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.06, borderRadius: 8, overflow: 'hidden' }}>
                            <Svg width={BOARD_SIZE} height={BOARD_SIZE}>
                                <SvgImage
                                    href={{ uri: imageUrl }}
                                    width={BOARD_SIZE}
                                    height={BOARD_SIZE}
                                    preserveAspectRatio="xMidYMid slice"
                                />
                            </Svg>
                        </View>

                        {/* SVG Puzzle Layer */}
                        <Svg width={BOARD_SIZE} height={BOARD_SIZE} viewBox={`0 0 ${BOARD_SIZE} ${BOARD_SIZE}`}>
                            <Defs>
                                {/* Gradient definitions for borders */}
                                {BORDER_GRADIENTS.map(g => (
                                    <SvgLinearGradient key={g.id} id={g.id} x1="0" y1="0" x2="1" y2="1">
                                        <Stop offset="0" stopColor={g.colors[0]} stopOpacity="0.8" />
                                        <Stop offset="1" stopColor={g.colors[1]} stopOpacity="0.8" />
                                    </SvgLinearGradient>
                                ))}

                                {/* Clip paths for placed pieces */}
                                {placed.map(p => (
                                    <ClipPath key={`clip-${p.id}`} id={`clip-${p.id}`}>
                                        <Path d={p.d} transform={`translate(${p.x}, ${p.y})`} />
                                    </ClipPath>
                                ))}
                            </Defs>

                            {/* Missing piece outlines (dashed cutout targets) */}
                            {missing.map(p => (
                                <Path
                                    key={`miss-${p.id}`}
                                    d={p.d}
                                    transform={`translate(${p.x}, ${p.y})`}
                                    stroke={`url(#${getGradientId(p, false)})`}
                                    strokeWidth={0.8}
                                    strokeDasharray="3,3"
                                    fill="rgba(255,255,255,0.015)"
                                />
                            ))}

                            {/* Inventory piece outlines (where they should go — slightly brighter) */}
                            {inventory.map(p => (
                                <Path
                                    key={`inv-outline-${p.id}`}
                                    d={p.d}
                                    transform={`translate(${p.x}, ${p.y})`}
                                    stroke={`url(#${getGradientId(p, false)})`}
                                    strokeWidth={1.2}
                                    strokeDasharray="4,2"
                                    fill="rgba(168,85,247,0.04)"
                                />
                            ))}

                            {/* Placed Pieces — Image revealed through clip */}
                            {placed.map(p => (
                                <G key={`placed-${p.id}`}>
                                    <SvgImage
                                        href={{ uri: imageUrl }}
                                        width={BOARD_SIZE}
                                        height={BOARD_SIZE}
                                        preserveAspectRatio="xMidYMid slice"
                                        clipPath={`url(#clip-${p.id})`}
                                    />
                                    <Path
                                        d={p.d}
                                        transform={`translate(${p.x}, ${p.y})`}
                                        stroke={`url(#grad-placed)`}
                                        strokeWidth={1}
                                        fill="none"
                                    />
                                </G>
                            ))}
                        </Svg>
                    </Animated.View>
                </GestureDetector>

                {/* Zoom Controls */}
                <View style={{
                    position: 'absolute', right: 12, top: 12,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                    padding: 4,
                }}>
                    <TouchableOpacity onPress={handleZoomIn} style={{ padding: 10 }}>
                        <ZoomIn size={18} color="white" />
                    </TouchableOpacity>
                    <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.08)' }} />
                    <TouchableOpacity onPress={handleZoomOut} style={{ padding: 10 }}>
                        <ZoomOut size={18} color="white" />
                    </TouchableOpacity>
                    <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.08)' }} />
                    <TouchableOpacity onPress={handleReset} style={{ padding: 10 }}>
                        <RotateCcw size={18} color="white" />
                    </TouchableOpacity>
                </View>

                {/* Progress Badge */}
                <View style={{
                    position: 'absolute', left: 12, top: 12,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                    paddingHorizontal: 10, paddingVertical: 6,
                }}>
                    <Text style={{ color: '#a78bfa', fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' }}>
                        {placedIndices.length}/{totalPieces} placed
                    </Text>
                </View>
            </View>

            {/* ===== FRAGMENT TRAY ===== */}
            <View style={{
                backgroundColor: 'rgba(0,0,0,0.85)',
                borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)',
                paddingTop: 8,
                paddingBottom: 24,
                paddingHorizontal: 12,
            }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, paddingHorizontal: 4 }}>
                    <Text style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10, fontWeight: '900', letterSpacing: 3, textTransform: 'uppercase' }}>
                        Fragments
                    </Text>
                    <Text style={{ color: '#a78bfa', fontSize: 10, fontWeight: '700' }}>
                        {inventory.length} available
                    </Text>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 4, gap: 8, alignItems: 'center' }}
                    style={{ height: 80 }}
                >
                    {inventory.length === 0 ? (
                        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }}>
                            <Text style={{ color: 'rgba(255,255,255,0.15)', fontSize: 11, fontStyle: 'italic' }}>
                                Log your habit to earn pieces
                            </Text>
                        </View>
                    ) : (
                        inventory.map((p) => {
                            const pieceScale = 60 / Math.max(p.width, p.height);
                            return (
                                <TouchableOpacity
                                    key={p.id}
                                    onPress={() => handleTapPlace(p.id)}
                                    activeOpacity={0.7}
                                    style={{
                                        width: 68, height: 68,
                                        backgroundColor: 'rgba(168,85,247,0.08)',
                                        borderRadius: 12,
                                        borderWidth: 1, borderColor: 'rgba(168,85,247,0.2)',
                                        alignItems: 'center', justifyContent: 'center',
                                        overflow: 'hidden',
                                    }}
                                >
                                    <Svg
                                        width={60}
                                        height={60}
                                        viewBox={`${p.x - 2} ${p.y - 2} ${p.width + 4} ${p.height + 4}`}
                                    >
                                        <Defs>
                                            <ClipPath id={`tray-clip-${p.id}`}>
                                                <Path d={p.d} transform={`translate(${p.x}, ${p.y})`} />
                                            </ClipPath>
                                            <SvgLinearGradient id={`tray-border-${p.id}`} x1="0" y1="0" x2="1" y2="1">
                                                <Stop offset="0" stopColor="#a855f7" stopOpacity="0.7" />
                                                <Stop offset="0.5" stopColor="#06b6d4" stopOpacity="0.7" />
                                                <Stop offset="1" stopColor="#f43f5e" stopOpacity="0.7" />
                                            </SvgLinearGradient>
                                        </Defs>
                                        <SvgImage
                                            href={{ uri: imageUrl }}
                                            width={BOARD_SIZE}
                                            height={BOARD_SIZE}
                                            preserveAspectRatio="xMidYMid slice"
                                            clipPath={`url(#tray-clip-${p.id})`}
                                        />
                                        <Path
                                            d={p.d}
                                            transform={`translate(${p.x}, ${p.y})`}
                                            stroke={`url(#tray-border-${p.id})`}
                                            strokeWidth={2}
                                            fill="none"
                                        />
                                    </Svg>
                                </TouchableOpacity>
                            );
                        })
                    )}
                </ScrollView>
            </View>
        </View>
    );
};
