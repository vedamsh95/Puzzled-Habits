import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Line, Circle, G } from 'react-native-svg';

interface ConstellationProps {
  history: boolean[]; // Array of last 7 days (true = active)
}

export const Constellation = ({ history }: ConstellationProps) => {
  // Fixed positions for 7 stars to look somewhat like a dipper/constellation
  const positions = [
    { x: 10, y: 50 },
    { x: 25, y: 30 },
    { x: 40, y: 45 },
    { x: 55, y: 20 },
    { x: 70, y: 35 },
    { x: 85, y: 60 },
    { x: 95, y: 80 },
  ];

  return (
    <View className="w-full bg-white/5 rounded-2xl p-4 mt-8 relative overflow-hidden border border-white/10">
      <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 z-10 relative">Constellation (Last 7 Days)</Text>
      <View className="relative w-full h-24 items-center justify-center">
        {/* We assume svg fits container */}
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Connecting Lines */}
          {history.map((active, i) => {
            if (i === 0) return null;
            const prev = history[i-1];
            // Only draw line if BOTH days are active
            if (active && prev) {
                return (
                    <G key={`line-${i}`}>
                        <Line 
                            x1={positions[i-1].x} y1={positions[i-1].y}
                            x2={positions[i].x} y2={positions[i].y}
                            stroke="#05d9e8"
                            strokeWidth="1"
                            strokeOpacity={0.8}
                        />
                    </G>
                );
            }
            return null;
          })}

          {/* Stars */}
          {history.map((active, i) => (
             <G key={`star-${i}`}>
                 {active ? (
                     <>
                        {/* Glow */}
                        <Circle cx={positions[i].x} cy={positions[i].y} r="3" fill="#05d9e8" fillOpacity="0.3" />
                        {/* Core */}
                        <Circle cx={positions[i].x} cy={positions[i].y} r="1.5" fill="#fff" />
                     </>
                 ) : (
                     <Circle cx={positions[i].x} cy={positions[i].y} r="1" fill="#ffffff" fillOpacity="0.1" />
                 )}
             </G>
          ))}
        </Svg>
      </View>
    </View>
  );
};
