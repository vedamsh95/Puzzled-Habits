# Pixel Habits: React Native Migration Blueprint

This document outlines the architectural plan for migrating the Pixel Habits web application (React/Vite) to a high-performance React Native (Expo) application.

## 1. Technical Stack (The Hardware-Accelerated Choice)

| Feature | Web (Current) | React Native (Proposed) |
| :--- | :--- | :--- |
| **Framework** | Vite + React 19 | Expo (Managed Workflow) |
| **Styling** | Tailwind (CDN) | NativeWind v4 (Tailwind for RN) |
| **Graphics** | HTML5 Canvas | @shopify/react-native-skia |
| **Animations** | CSS Transitions/Keyframes | react-native-reanimated |
| **Icons** | lucide-react | lucide-react-native |
| **Storage** | LocalStorage | react-native-mmkv |
| **Haptics** | navigator.vibrate | expo-haptics |

---

## 2. Code Categorization

### A. The "Brain" (Port 1:1)
These files contain pure logic and state management that are platform-agnostic.
- `types.ts`: Define all interfaces.
- `utils/jigsaw.ts`: SVG path generation logic for puzzle pieces.
- `utils/puzzleLogic.ts`: Piece distribution and "Heartbeat" algorithm.
- `utils/gamification.ts`: XP and Rank calculations.
- `services/gemini.ts`: AI interaction (needs minor env var fix).

### B. The "Body" (Adapt)
Components that need to be rebuilt using mobile-first primitives.
- `HabitCard.tsx`: Rebuild 3D Flip using Reanimated.
- `App.tsx`: Replace state-based navigation with **React Navigation**.
- `ChronoSculptor.tsx`: Replace fixed height scrolling with `ScrollView`.
- `RoutineHub.tsx`: Port layouts to Flexbox (`View`).

### C. The "Soul" (Rewrite - Canvas & Complex Interaction)
These components require custom Native implementations for performance.
- `SignalTuner.tsx`: Rewrite using **Skia**. The `rose curve` math moves to a declarative `<Path />`.
- `PuzzleWorkspace.tsx`: Replace `PointerEvents` with `GestureDetector` from `react-native-gesture-handler`.
- `StarField.tsx` / `ScratchReveal.tsx`: Rewrite as Skia shaders/draw loops.

---

## 3. High-Fidelity Implementation Details

### Puzzle Masking (SVG)
In React Native, SVG masking is done via `react-native-svg`:
```tsx
<Svg viewBox="0 0 400 200">
  <Defs>
    <ClipPath id="mask">
      {placedPieces.map(p => <Path d={p.d} />)}
    </ClipPath>
  </Defs>
  <Image 
    href={{ uri: imageUrl }} 
    clipPath="url(#mask)" 
    preserveAspectRatio="xMidYMid slice" 
  />
</Svg>
```

### 3D Card Flip (HabitCard)
Native CSS `transform-style: preserve-3d` isn't available. We must interpolate and manage `zIndex` manually:
```tsx
const rStyle = useAnimatedStyle(() => ({
  transform: [{ rotateY: `${interpolate(rotate.value, [0, 1], [0, 180])}deg` }],
  backfaceVisibility: 'hidden',
}));
```

### Signal Tuner (Skia)
Moving from imperative Canvas to declarative Skia:
```tsx
const path = useDerivedValue(() => {
  const p = Skia.Path.Make();
  // ... Rose math logic from SignalTuner.tsx ...
  return p;
}, [n, d, rotation]);

return (
  <Canvas style={{ flex: 1 }}>
    <Path path={path} style="stroke" color="cyan">
       <BlurMask blur={15} />
    </Path>
  </Canvas>
);
```

---

## 4. Next Steps
1. **Initialize Expo project** with NativeWind and Skia.
2. **Move Logic Folder** (`utils`, `services`, `types`) into `src/`.
3. **Set up Navigation** with a Bottom Tab Bar (Dashboard, Routines, Tuner).
4. **Implement persistence layer** with MMKV to replace localStorage.
