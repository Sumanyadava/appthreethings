import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Play, Check, Trash2, Zap } from 'lucide-react-native';
import { FocusTask } from '@/types/focus';
import { NeubrutalismColors } from '@/constants/theme';
import { formatDurationMinutes } from '@/utils/date';
import * as Haptics from 'expo-haptics';

interface TaskCardProps {
  task: FocusTask;
  onPlay: (taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  isActiveTimer?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPlay,
  onToggleComplete,
  onDelete,
  isActiveTimer = false,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (task.completed) {
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 250, useNativeDriver: false }),
        Animated.timing(glowAnim, { toValue: 0.6, duration: 300, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.timing(glowAnim, { toValue: 0, duration: 150, useNativeDriver: false }).start();
    }
  }, [task.completed]);

  const handlePressIn = () => {
    Animated.timing(pressAnim, {
      toValue: 1,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(pressAnim, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handlePlay = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    onPlay(task.id);
  };

  const handleComplete = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    onToggleComplete(task.id);
  };

  const handleDelete = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {}
    onDelete(task.id);
  };

  const translateX = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2],
  });

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2],
  });

  const shadowOpacity = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.4],
  });

  // Background color based on task state
  const cardBg = task.completed
    ? '#F4F4F5'
    : isActiveTimer
    ? '#FFFBEB'
    : NeubrutalismColors.cardBg;

  return (
    <Animated.View
      style={[
        styles.cardOuter,
        {
          transform: [{ translateX }, { translateY }],
          shadowOpacity,
        },
      ]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderColor: NeubrutalismColors.black,
          },
        ]}>
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onLongPress={handleDelete}
          delayLongPress={600}
          style={styles.cardInner}>
          
          {/* Left: Custom Checkbox */}
          <Pressable onPress={handleComplete} style={styles.leftSection} hitSlop={8}>
            <View
              style={[
                styles.checkbox,
                task.completed && styles.checkboxCompleted,
              ]}>
              {task.completed && (
                <Check size={16} color={NeubrutalismColors.black} strokeWidth={3.5} />
              )}
            </View>
          </Pressable>

          {/* Middle: Title & Duration Pill */}
          <View style={styles.taskInfo}>
            <View style={styles.titleRow}>
              <Text
                style={[
                  styles.taskTitle,
                  task.completed && styles.taskTitleCompleted,
                ]}
                numberOfLines={1}>
                {task.title}
              </Text>
              {isActiveTimer && !task.completed && (
                <View style={styles.activeTag}>
                  <Zap size={10} color={NeubrutalismColors.black} fill={NeubrutalismColors.black} />
                  <Text style={styles.activeTagText}>ACTIVE</Text>
                </View>
              )}
            </View>

            <View style={styles.durationPill}>
              <Text style={[styles.durationText, task.completed && styles.durationCompleted]}>
                ⏱ {formatDurationMinutes(task.durationMinutes)}
              </Text>
            </View>
          </View>

          {/* Right: Actions */}
          {!task.completed && (
            <Pressable
              onPress={handlePlay}
              style={[
                styles.playBtn,
                isActiveTimer ? styles.playBtnActive : styles.playBtnInactive,
              ]}
              hitSlop={6}>
              <Play
                size={16}
                color={NeubrutalismColors.black}
                fill={NeubrutalismColors.black}
                strokeWidth={1}
              />
            </Pressable>
          )}

          {task.completed && (
            <Pressable
              onPress={handleDelete}
              style={styles.deleteBtn}
              hitSlop={8}>
              <Trash2 size={16} color={NeubrutalismColors.black} strokeWidth={2.2} />
            </Pressable>
          )}
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardOuter: {
    marginBottom: 16,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 12,
  },
  card: {
    borderRadius: 12,
    borderWidth: 3,
    overflow: 'hidden',
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  leftSection: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: NeubrutalismColors.lime,
  },
  taskInfo: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: NeubrutalismColors.black,
    letterSpacing: -0.2,
  },
  taskTitleCompleted: {
    color: '#71717A',
    textDecorationLine: 'line-through',
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: NeubrutalismColors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  activeTagText: {
    fontSize: 9,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  durationPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F4F4F5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  durationText: {
    fontSize: 11,
    fontWeight: '700',
    color: NeubrutalismColors.black,
  },
  durationCompleted: {
    color: '#71717A',
  },
  playBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  playBtnInactive: {
    backgroundColor: NeubrutalismColors.primary, // Yellow
  },
  playBtnActive: {
    backgroundColor: NeubrutalismColors.tertiary, // Blue
  },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: NeubrutalismColors.black,
    backgroundColor: NeubrutalismColors.secondary, // Red
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
});

