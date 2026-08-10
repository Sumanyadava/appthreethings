import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { NeubrutalismColors } from '@/constants/theme';

interface TimerDisplayProps {
  seconds: number;
  label?: string;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({ seconds, label }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Format total seconds into MM:SS
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(Math.max(0, totalSec) / 60);
    const secs = Math.max(0, totalSec) % 60;
    const formattedMins = String(mins).padStart(2, '0');
    const formattedSecs = String(secs).padStart(2, '0');
    return `${formattedMins}:${formattedSecs}`;
  };

  useEffect(() => {
    // Subtle pulse animation on each second tick
    Animated.sequence([
      Animated.timing(pulseAnim, {
        toValue: 1.03,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [seconds, pulseAnim]);

  return (
    <View style={styles.container}>
      <View style={styles.timerBox}>
        <Animated.Text
          style={[
            styles.timeText,
            { transform: [{ scale: pulseAnim }] },
          ]}>
          {formatTime(seconds)}
        </Animated.Text>
      </View>
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
  },
  timerBox: {
    backgroundColor: NeubrutalismColors.dark,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: NeubrutalismColors.dark,
    shadowColor: NeubrutalismColors.dark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  timeText: {
    fontSize: 56,
    fontWeight: '800',
    color: NeubrutalismColors.primary,
    letterSpacing: 3,
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: NeubrutalismColors.dark,
    letterSpacing: 1.5,
    marginTop: 12,
    textTransform: 'uppercase',
  },
});
