import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { NeubrutalismColors } from '@/constants/theme';

interface BentoCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'light' | 'yellow' | 'blue' | 'red' | 'dark';
}

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  style,
  variant = 'light',
}) => {
  const getBackgroundColor = () => {
    switch (variant) {
      case 'yellow':
        return NeubrutalismColors.primary;
      case 'blue':
        return NeubrutalismColors.tertiary;
      case 'red':
        return NeubrutalismColors.secondary;
      case 'dark':
        return NeubrutalismColors.cardDark;
      case 'light':
      default:
        return NeubrutalismColors.cardLight;
    }
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: getBackgroundColor() },
        style,
      ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    borderWidth: 3,
    borderColor: NeubrutalismColors.dark,
    padding: 20,
    shadowColor: NeubrutalismColors.dark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
});
