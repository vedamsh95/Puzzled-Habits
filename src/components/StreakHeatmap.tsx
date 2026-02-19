import React from 'react';
import { View, Text, ViewStyle } from 'react-native';

interface StreakHeatmapProps {
  history: { date: string; density: number }[]; // density 0 to 1
  style?: ViewStyle;
}

export const StreakHeatmap: React.FC<StreakHeatmapProps> = ({ history, style }) => {
  // Generate dummy last 14 days if history is empty for UI demo
  const days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const iso = d.toISOString().split('T')[0];
    const found = history.find(h => h.date === iso);
    return {
      day: d.getDate(),
      density: found ? found.density : Math.random() * 0.5
    };
  });

  return (
    <View className="w-full bg-white/5 p-4 rounded-2xl mb-6 border border-white/10" style={style}>
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Consistency Heatmap</Text>
        <Text className="text-[10px] text-pop-cyan font-mono">LAST 14 DAYS</Text>
      </View>
      
      <View className="flex-row justify-between gap-1">
        {days.map((d, i) => {
          // Color logic
          // 0 = border only
          // 0.5 = dim fill
          // 1.0 = solid gold (#f1c40f) or cyan (#05d9e8)
          
          let bgColor = 'transparent';
          let borderColor = 'rgba(255,255,255,0.1)';
          let opacity = 1;

          if (d.density > 0) {
             const baseAlpha = 0.2 + (d.density * 0.8);
             if (i % 2 === 0) {
                 bgColor = `rgba(0, 210, 255, ${baseAlpha})`; // Cyan
             } else {
                 bgColor = `rgba(241, 196, 15, ${baseAlpha})`; // Gold
             }
             borderColor = 'transparent';
          }

          return (
            <View key={i} className="items-center space-y-1">
                <View 
                    style={{ 
                        width: 18, 
                        height: 32, 
                        backgroundColor: bgColor, 
                        borderColor: borderColor,
                        borderWidth: 1,
                        borderRadius: 4
                    }}
                />
                <Text className="text-[8px] text-gray-600 font-mono">{d.day}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};
