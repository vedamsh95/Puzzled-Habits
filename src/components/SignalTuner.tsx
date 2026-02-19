import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { View, Text, useWindowDimensions, TouchableOpacity, Platform } from 'react-native';
import { Canvas, Path, BlurMask, Skia } from '@shopify/react-native-skia';
import { useDerivedValue, useSharedValue, withRepeat, withTiming, Easing, cancelAnimation } from 'react-native-reanimated';
import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { Lock, Save, Aperture, Pause, Play } from 'lucide-react-native';

interface SignalTunerProps {
  streak: number;
  onLock: (artifact: { id: string; n: number; d: number; hueA?: number; hueB?: number; style?: string; name: string; timestamp: string }) => void;
  onCancel: () => void;
}

type RoseStyle = 'wireframe' | 'neon' | 'gradient' | 'cosmic';

interface TunerConstraints {
  maxN: number;
  stepN: number;
  stepD: number;
  canAnimate: boolean;
  styles: RoseStyle[];
}

const getConstraints = (streak: number): TunerConstraints => {
  const maxN = Math.min(8 + (streak * 2), 360);

  let stepN = 1.0;
  if (streak >= 21) stepN = 0.5;

  let stepD = 1.0;
  if (streak >= 7) stepD = 0.1;
  else if (streak >= 3) stepD = 0.5;

  const canAnimate = streak >= 14;

  const styles: RoseStyle[] = ['wireframe'];
  if (streak >= 3) styles.push('neon');
  if (streak >= 14) styles.push('gradient');
  if (streak >= 30) styles.push('cosmic');

  return { maxN, stepN, stepD, canAnimate, styles };
};

const generateName = (n: number, d: number): string => {
  const adjectives = ["Harmonic", "Void", "Spectral", "Neon", "Phase", "Quantum", "Solar"];
  const nouns = ["Echo", "Signal", "Rose", "Pulse", "Drift", "Frequency", "Bloom"];
  const adj = adjectives[Math.floor(n) % adjectives.length];
  const noun = nouns[Math.floor(d / 25) % nouns.length];
  return `${adj} ${noun} ${Math.floor(n)}-${Math.floor(d)}`;
};

const hslToHex = (h: number, s: number = 100, l: number = 50): string => {
  const c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l / 100 - c / 2;
  let r = 0, g = 0, b = 0;
  
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
  
  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

export const SignalTuner = ({ streak, onLock, onCancel }: SignalTunerProps) => {
  const { width } = useWindowDimensions();
  const CARD_SIZE = Math.min(width - 48, 340); 
  const CENTER = CARD_SIZE / 2;
  const RADIUS = CARD_SIZE / 2.4;

  const constraints = useMemo(() => getConstraints(streak), [streak]);

  const [n, setN] = useState(2);
  const [d, setD] = useState(29);
  
  const [hueA, setHueA] = useState(190);
  const [hueB, setHueB] = useState(300);
  
  const [activeStyle, setActiveStyle] = useState<RoseStyle>(
    constraints.styles[constraints.styles.length - 1]
  );
  
  const rotation = useSharedValue(0);
  const animationRef = useRef<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  // Start/stop animation properly
  useEffect(() => {
    if (constraints.canAnimate && isAnimating) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 7200, easing: Easing.linear }), 
        -1, 
        false 
      );
    } else {
      // Stop animation by resetting
      rotation.value = withTiming(rotation.value, { duration: 0 });
    }
  }, [constraints.canAnimate, isAnimating]);

  const toggleAnimation = () => {
    setIsAnimating(prev => !prev);
    triggerHaptic('light');
  };

  // Calculate rose curve points - used for ALL modes
  // This is the key: particles are AT the rose curve coordinates
  const rosePoints = useDerivedValue(() => {
    const points: { x: number; y: number; index: number }[] = [];
    const res = 361;
    const toRad = Math.PI / 180;
    const currentRot = rotation.value * toRad;
    const visualN = Math.min(n, constraints.maxN);

    for (let i = 0; i <= res; i++) {
      const k = i * d * toRad;
      const r = RADIUS * Math.sin(visualN * k);
      const theta = k + currentRot;

      const x = CENTER + r * Math.cos(theta);
      const y = CENTER + r * Math.sin(theta);
      points.push({ x, y, index: i });
    }
    return points;
  }, [n, d, rotation, constraints.maxN, RADIUS, CENTER]);

  // Rose path for line-based modes
  const rosePath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    const points = rosePoints.value;
    
    if (points.length > 0) {
      path.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        path.lineTo(points[i].x, points[i].y);
      }
      path.close();
    }
    
    return path;
  }, [rosePoints]);

  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'error' | 'success') => {
    if (Platform.OS !== 'web') {
      if (type === 'error') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } else if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        Haptics.selectionAsync();
      }
    }
  }, []);

  const handleNChange = (value: number) => {
    if (value > constraints.maxN && n <= constraints.maxN) {
      triggerHaptic('medium');
    }
    setN(value);
  };

  const handleNComplete = () => {
    if (n > constraints.maxN) {
      triggerHaptic('error');
      const interval = setInterval(() => {
        setN(prev => {
          const target = constraints.maxN;
          const diff = prev - target;
          if (diff <= 0.1) {
            clearInterval(interval);
            return target;
          }
          return prev - diff * 0.2;
        });
      }, 16);
    }
  };

  const handleDChange = (value: number) => {
    triggerHaptic('light');
    setD(value);
  };

  const handleHueAChange = (value: number) => {
    triggerHaptic('light');
    setHueA(Math.round(value));
  };

  const handleHueBChange = (value: number) => {
    triggerHaptic('light');
    setHueB(Math.round(value));
  };

  const handleLock = () => {
    if (n > constraints.maxN) return;
    
    setIsLocked(true);
    triggerHaptic('success');
    
    setTimeout(() => {
      onLock({
        id: Date.now().toString(),
        n: Math.min(n, constraints.maxN),
        d: d,
        hueA: activeStyle !== 'wireframe' ? hueA : undefined,
        hueB: (activeStyle === 'gradient' || activeStyle === 'cosmic') ? hueB : undefined,
        style: activeStyle,
        timestamp: new Date().toISOString(),
        name: generateName(n, d)
      });
    }, 1000);
  };

  const displayMaxN = Math.min(100, Math.max(20, constraints.maxN * 1.5));
  const ghostWidthPercent = ((displayMaxN - constraints.maxN) / displayMaxN) * 100;
  const inGhostZone = n > constraints.maxN;

  // Render based on mode
  const renderRose = () => {
    const colorA = hslToHex(hueA);
    const colorB = hslToHex(hueB);
    const points = rosePoints.value;

    if (activeStyle === 'wireframe') {
      // Stage 1: Simple white lines
      return (
        <>
          <Path path={rosePath} color="rgba(255,255,255,0.15)" style="stroke" strokeWidth={2} />
          <Path path={rosePath} color="#ffffff" style="stroke" strokeWidth={1} />
        </>
      );
    }

    if (activeStyle === 'neon') {
      // Stage 2: Single color line with glow - LINE IS COLORED
      return (
        <>
          {/* Glow layer */}
          <Path path={rosePath} color={colorA} style="stroke" strokeWidth={4}>
            <BlurMask blur={12} style="outer" />
          </Path>
          {/* The actual colored LINE */}
          <Path path={rosePath} color={colorA} style="stroke" strokeWidth={2} />
          {/* White core line */}
          <Path path={rosePath} color="#ffffff" style="stroke" strokeWidth={0.5} />
        </>
      );
    }

    if (activeStyle === 'gradient') {
      // Stage 3: Dual-tone - LINES ARE COLORED
      return (
        <>
          {/* Outer glow */}
          <Path path={rosePath} color={colorB} style="stroke" strokeWidth={6}>
            <BlurMask blur={10} style="outer" />
          </Path>
          {/* Color line 1 */}
          <Path path={rosePath} color={colorB} style="stroke" strokeWidth={3} />
          {/* Color line 2 */}
          <Path path={rosePath} color={colorA} style="stroke" strokeWidth={2} />
          {/* White core */}
          <Path path={rosePath} color="#ffffff" style="stroke" strokeWidth={0.5} />
        </>
      );
    }

    if (activeStyle === 'cosmic') {
      // Stage 4: MULTI-LAYERED ROSE - Multiple roses at different scales creating cosmic effect
      const visualN = Math.min(n, constraints.maxN);
      const currentRot = rotation.value * (Math.PI / 180);
      
      // Generate paths for 3 layered roses at different scales
      const layer1Scale = 1.0;
      const layer2Scale = 0.7;
      const layer3Scale = 0.4;
      
      // Layer 3 (smallest, outermost) - with offset rotation
      const layer3Path = Skia.Path.Make();
      for (let i = 0; i <= 360; i++) {
        const k = i * d * (Math.PI / 180);
        const r = RADIUS * layer3Scale * Math.sin(visualN * k);
        const theta = k + currentRot * 0.5 + Math.PI / 4;
        const x = CENTER + r * Math.cos(theta);
        const y = CENTER + r * Math.sin(theta);
        if (i === 0) layer3Path.moveTo(x, y);
        else layer3Path.lineTo(x, y);
      }
      layer3Path.close();
      
      // Layer 2 (medium)
      const layer2Path = Skia.Path.Make();
      for (let i = 0; i <= 360; i++) {
        const k = i * d * (Math.PI / 180);
        const r = RADIUS * layer2Scale * Math.sin(visualN * k);
        const theta = k + currentRot * 0.75;
        const x = CENTER + r * Math.cos(theta);
        const y = CENTER + r * Math.sin(theta);
        if (i === 0) layer2Path.moveTo(x, y);
        else layer2Path.lineTo(x, y);
      }
      layer2Path.close();
      
      // Layer 1 (main, largest)
      const layer1Path = rosePath;
      
      return (
        <>
          {/* Layer 3 - Smallest, most transparent - DRAW FIRST (back) - MORE BLOOM */}
          <Path path={layer3Path} color={`${colorB}40`} style="stroke" strokeWidth={3}>
            <BlurMask blur={20} style="outer" />
          </Path>
          <Path path={layer3Path} color={`${colorB}60`} style="stroke" strokeWidth={2} />
          <Path path={layer3Path} color={`${colorB}80`} style="stroke" strokeWidth={1.5} />
          
          {/* Layer 2 - Medium - MORE BLOOM */}
          <Path path={layer2Path} color={`${colorA}40`} style="stroke" strokeWidth={4}>
            <BlurMask blur={18} style="outer" />
          </Path>
          <Path path={layer2Path} color={`${colorA}60`} style="stroke" strokeWidth={2.5} />
          <Path path={layer2Path} color={`${colorB}80`} style="stroke" strokeWidth={2} />
          <Path path={layer2Path} color="#ffffff" style="stroke" strokeWidth={0.5} />
          
          {/* Layer 1 - Main, largest - DRAW LAST (front) with more transparency */}
          <Path path={layer1Path} color={`${colorA}60`} style="stroke" strokeWidth={3}>
            <BlurMask blur={10} style="outer" />
          </Path>
          <Path path={layer1Path} color={`${colorA}80`} style="stroke" strokeWidth={2} />
          <Path path={layer1Path} color="#ffffff" style="stroke" strokeWidth={0.5} />
        </>
      );
    }

    // Particles mode removed

    return null;
  };

  return (
    <View className="flex-1 w-full">
      {/* Header */}
      <View className="px-6 pt-4 pb-2 flex-row justify-between items-start">
        <View>
          <Text className="text-2xl font-black text-white uppercase tracking-widest">Signal Tuner</Text>
          <Text className="text-[10px] text-gray-400 font-mono">STABILIZE THE FREQUENCY</Text>
          
          {/* Style selector */}
          <View className="flex-row items-center gap-3 mt-3">
            {constraints.styles.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => setActiveStyle(s)}
                className={`w-4 h-4 rounded-full ${activeStyle === s ? 'bg-white scale-110' : 'bg-gray-600'}`}
              />
            ))}
            <Text className="text-[9px] text-gray-500 font-mono uppercase ml-2">{activeStyle}</Text>
          </View>
        </View>
        
        <View className="text-right">
          <Text className="text-[10px] text-gray-500 font-mono uppercase">STREAK</Text>
          <Text className="text-2xl font-black text-white">{streak} DAYS</Text>
        </View>
      </View>

      {/* Canvas Container */}
      <View className="items-center justify-center py-4">
        <View 
          className={`rounded-full border border-white/10 bg-[#050505] overflow-hidden ${isLocked ? 'opacity-50' : ''}`}
          style={{ width: CARD_SIZE, height: CARD_SIZE, shadowColor: '#000', shadowOpacity: 1, shadowRadius: 40 }}
        >
          {/* Grid overlay */}
          <View className="absolute inset-0 opacity-10" />
          <View className="absolute top-0 bottom-0 left-1/2 w-px bg-white/10 -translate-x-1/2" />
          <View className="absolute left-0 right-0 top-1/2 h-px bg-white/10 -translate-y-1/2" />
          <View className="absolute top-1/2 left-1/2 w-1/3 h-1/3 rounded-full border border-white/5 -translate-x-1/2 -translate-y-1/2" />
          <View className="absolute top-1/2 left-1/2 w-2/3 h-2/3 rounded-full border border-white/5 -translate-x-1/2 -translate-y-1/2" />
          
          <Canvas style={{ width: CARD_SIZE, height: CARD_SIZE }}>
            {renderRose()}
          </Canvas>
        </View>
        
        {/* Animation Toggle Button */}
        {constraints.canAnimate && (
          <TouchableOpacity 
            onPress={toggleAnimation}
            className="absolute top-8 right-8 p-2 bg-white/10 rounded-full"
          >
            {isAnimating ? (
              <Pause size={16} color="white" />
            ) : (
              <Play size={16} color="white" />
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Controls */}
      <View className="px-6 space-y-6">
        {/* Color Tuners */}
        {activeStyle !== 'wireframe' && (
          <View className="mb-4">
            <View className="flex-row items-center gap-2 mb-3 border-b border-white/10 pb-1">
              <Text className="text-[10px] text-gray-400 font-mono uppercase tracking-widest">Frequency Spectrum</Text>
            </View>
            
            <View className="gap-4">
              <View>
                <Text className="text-[9px] text-gray-500 uppercase mb-1">
                  {activeStyle === 'cosmic' ? 'Primary Tone' : activeStyle === 'gradient' ? 'Start Tone' : 'Neon Hue'}
                </Text>
                <Slider
                  minimumValue={0}
                  maximumValue={360}
                  value={hueA}
                  onValueChange={handleHueAChange}
                  minimumTrackTintColor={hslToHex(hueA)}
                  maximumTrackTintColor="rgba(255,255,255,0.1)"
                  thumbTintColor={hslToHex(hueA)}
                />
              </View>

              {(activeStyle === 'gradient' || activeStyle === 'cosmic') && (
                <View>
                  <Text className="text-[9px] text-gray-500 uppercase mb-1">
                    End Tone
                  </Text>
                  <Slider
                    minimumValue={0}
                    maximumValue={360}
                    value={hueB}
                    onValueChange={handleHueBChange}
                    minimumTrackTintColor={hslToHex(hueB)}
                    maximumTrackTintColor="rgba(255,255,255,0.1)"
                    thumbTintColor={hslToHex(hueB)}
                  />
                </View>
              )}
            </View>
          </View>
        )}

        {/* Harmonics (N) */}
        <View className="relative">
          <View className="flex-row justify-between items-end mb-3">
            <Text className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Harmonics (N)</Text>
            <View className="flex-row items-center gap-1">
              <Text className={`text-xl font-bold font-mono ${inGhostZone ? 'text-red-500' : 'text-pop-cyanLight'}`}>
                {n.toFixed(1)}
              </Text>
              {inGhostZone && <Lock size={10} className="text-red-500" />}
            </View>
          </View>
          
          <View className="relative h-8 justify-center">
            <View className="absolute w-full h-1 bg-white/10 rounded-full flex flex-row overflow-hidden">
              <View className="h-full bg-white/20" style={{ width: `${100 - ghostWidthPercent}%` }} />
              <View className="h-full bg-red-900/30" style={{ width: `${ghostWidthPercent}%` }} />
            </View>

            <View 
              className="absolute left-0 h-1 bg-pop-cyanLight rounded-full" 
              style={{ width: `${((Math.min(n, constraints.maxN) - 1) / (displayMaxN - 1)) * 100}%` }} 
            />

            <Slider
              minimumValue={1}
              maximumValue={displayMaxN}
              step={constraints.stepN}
              value={n}
              onValueChange={handleNChange}
              onSlidingComplete={handleNComplete}
              minimumTrackTintColor="transparent"
              maximumTrackTintColor="transparent"
              thumbTintColor={inGhostZone ? '#ef4444' : '#05d9e8'}
            />
          </View>
          
          {inGhostZone && (
            <Text className="absolute -bottom-5 right-0 text-[9px] text-red-500 font-mono uppercase">
              Signal Unstable • Reach Day {Math.ceil((n - 8) / 2)}
            </Text>
          )}
        </View>

        {/* Phase Shift (D) */}
        <View className="relative">
          <View className="flex-row justify-between items-end mb-3">
            <Text className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Phase Shift (D)</Text>
            <Text className="text-xl font-bold text-pop-pink font-mono">{d.toFixed(1)}</Text>
          </View>
          
          <View className="relative h-8 justify-center">
            <View className="absolute w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <View className="h-full bg-pop-pink" style={{ width: `${((d - 1) / 179) * 100}%` }} />
            </View>
            
            <Slider
              minimumValue={1}
              maximumValue={180}
              step={constraints.stepD}
              value={d}
              onValueChange={handleDChange}
              minimumTrackTintColor="transparent"
              maximumTrackTintColor="transparent"
              thumbTintColor="#ff00cc"
            />
          </View>
        </View>
      </View>

      {/* Footer Actions */}
      <View className="px-6 mt-8 mb-4">
        <TouchableOpacity 
          onPress={handleLock}
          disabled={isLocked || inGhostZone}
          className={`w-full py-4 rounded-2xl flex-row items-center justify-center ${isLocked || inGhostZone ? 'bg-gray-700' : 'bg-pop-cyan'}`}
        >
          {isLocked ? (
            <View className="flex-row items-center gap-2">
              <Save size={20} color="white" />
              <Text className="text-white font-black uppercase tracking-widest">SIGNAL LOCKES</Text>
            </View>
          ) : (
            <View className="flex-row items-center gap-2">
              <Aperture size={20} color="black" />
              <Text className="text-black font-black uppercase tracking-widest">LOCK SIGNAL</Text>
            </View>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onCancel} className="w-full mt-4 py-2">
          <Text className="text-center text-[10px] text-gray-500 uppercase tracking-widest">Discard Transmission</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
