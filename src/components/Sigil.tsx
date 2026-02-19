import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { G, Circle, Polygon } from 'react-native-svg';

interface SigilProps {
  seed: string;
  size?: number;
}

export const Sigil: React.FC<SigilProps> = ({ seed, size = 64 }) => {
  const params = useMemo(() => {
    let hash = 0;
    const str = seed || "VOID";
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Deterministic parameters based on hash
    const points = 3 + (Math.abs(hash) % 5); // 3 to 7 points
    const innerRadius = 20 + (Math.abs(hash >> 2) % 20);
    const rotation = Math.abs(hash >> 3) % 360;
    const colorType = Math.abs(hash) % 3; // 0: Cyan, 1: Pink, 2: Purple
    
    return { points, innerRadius, rotation, colorType };
  }, [seed]);

  const colors = [
    '#05d9e8', // Cyan
    '#ff00cc', // Pink
    '#9b59b6'  // Purple
  ];

  const strokeColor = colors[params.colorType];

  // Generate Polygon Points
  const generatePolygon = (r: number, offsetAngle: number = 0) => {
      const pts = [];
      for (let i = 0; i < params.points; i++) {
          const angle = (i / params.points) * Math.PI * 2 + offsetAngle;
          const x = 50 + Math.cos(angle) * r;
          const y = 50 + Math.sin(angle) * r;
          pts.push(`${x},${y}`);
      }
      return pts.join(" ");
  };

  return (
    <View 
        style={{ width: size, height: size }}
        className="items-center justify-center opacity-90"
    >
      <Svg viewBox="0 0 100 100" width="100%" height="100%">
         <G rotation={params.rotation} origin="50, 50">
            {/* Outer Ring */}
            <Circle cx="50" cy="50" r="48" fill="none" stroke={strokeColor} strokeWidth="1" opacity="0.5" strokeDasharray="4 2" />
            
            {/* Main Shape */}
            <Polygon 
                points={generatePolygon(40)} 
                fill="none" 
                stroke={strokeColor} 
                strokeWidth="2"
            />
            
            {/* Inner Shape */}
            <Polygon 
                points={generatePolygon(params.innerRadius, Math.PI / params.points)} 
                fill={strokeColor} 
                fillOpacity="0.2"
                stroke={strokeColor} 
                strokeWidth="1"
            />
            
            {/* Core */}
            <Circle cx="50" cy="50" r="4" fill="#fff" />
         </G>
      </Svg>
    </View>
  );
};
