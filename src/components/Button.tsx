import React from 'react';
import { Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { styled } from 'nativewind';

// Styled Components
const StyledButton = styled(TouchableOpacity);
const StyledText = styled(Text);
const StyledView = styled(View);

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  onPress?: () => void;
  onClick?: () => void;
  className?: string; // Allow custom overrides
  isLoading?: boolean;
  disabled?: boolean;
}

export const Button = ({ 
    children, 
    variant = 'primary', 
    onPress, 
    onClick,
    className = '',
    isLoading,
    disabled
}: ButtonProps) => {
  const handler = onPress || onClick;

  // 1. Define Text Colors
  const textColors = {
    primary: "text-black",
    secondary: "text-white",
    danger: "text-white",
    ghost: "text-pop-cyanLight"
  };

  // 2. Define Background/Border Styles
  // Note: We remove rounded corners to match the 'Pixel/Retro' feel of the web version
  const variantStyles = {
    primary: "bg-pop-cyanLight border-2 border-black",
    secondary: "bg-transparent border-2 border-white/30",
    danger: "bg-pop-pink border-2 border-white",
    ghost: "bg-transparent"
  };

  // 3. Define the Hard Shadow Color
  const shadowColor = {
    primary: "bg-pop-pink", // Web: rgba(255,0,204,1)
    secondary: "transparent",
    danger: "bg-white",
    ghost: "transparent"
  };

  const hasHardShadow = variant === 'primary' || variant === 'danger';

  // WRAPPER: Handles the "Hard Shadow" offset logic
  // If variant has hard shadow, we render a background View OFFSET by pixels
  return (
    <View className={`relative ${disabled ? 'opacity-50' : ''} ${className}`}>
        
        {/* HARD SHADOW LAYER (Behind) */}
        {hasHardShadow && !disabled && (
            <StyledView className={`absolute top-1.5 left-1.5 w-full h-full ${shadowColor[variant]}`} />
        )}

        {/* BUTTON LAYER (Front) */}
        <StyledButton 
            onPress={handler}
            disabled={disabled || isLoading}
            activeOpacity={0.9}
            className={`
                px-6 py-4 
                justify-center items-center
                ${variantStyles[variant]}
                ${hasHardShadow ? 'mb-1.5 mr-1.5' : ''} 
            `}
        >
            {isLoading ? (
               <View className="flex-row items-center space-x-2">
                   <ActivityIndicator size="small" color={variant === 'primary' ? 'black' : 'white'} />
                   <StyledText className="font-mono font-black uppercase text-xs tracking-widest">
                       DREAMING...
                   </StyledText>
               </View>
            ) : (
                <StyledText className={`font-mono font-black text-center tracking-widest uppercase text-sm ${textColors[variant]}`}>
                    {children}
                </StyledText>
            )}
        </StyledButton>
    </View>
  );
};
