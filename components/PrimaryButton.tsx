import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
  Animated,
} from 'react-native';
import { NeubrutalismColors } from '@/constants/theme';
import * as Haptics from 'expo-haptics';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'yellow' | 'red' | 'blue' | 'white' | 'dark';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  disabled = false,
  variant = 'yellow',
  style,
  textStyle,
  children,
}) => {
  const translateX = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 2,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getBackgroundColor = () => {
    if (disabled) return '#E4E4E7';
    switch (variant) {
      case 'red':
        return NeubrutalismColors.secondary;
      case 'blue':
        return NeubrutalismColors.tertiary;
      case 'white':
        return '#FFFFFF';
      case 'dark':
        return NeubrutalismColors.dark;
      case 'yellow':
      default:
        return NeubrutalismColors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return '#A1A1AA';
    if (variant === 'dark' || variant === 'blue' || variant === 'red') {
      return '#FFFFFF';
    }
    return NeubrutalismColors.dark;
  };

  return (
    <Animated.View
      style={{
        transform: [{ translateX }, { translateY }],
      }}>
      <Pressable
        onPress={() => {
          if (!disabled) {
            try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
            onPress();
          }
        }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[
          styles.button,
          { backgroundColor: getBackgroundColor() },
          style,
        ]}>
        {children ? (
          children
        ) : (
          <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
            {title}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: NeubrutalismColors.dark,
    shadowColor: NeubrutalismColors.dark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
