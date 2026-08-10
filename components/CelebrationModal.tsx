import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Flame, Trophy, Check, ArrowRight, Zap, RefreshCw } from 'lucide-react-native';
import { NeubrutalismColors } from '@/constants/theme';
import { ConfettiEffect } from '@/components/ConfettiEffect';
import * as Haptics from 'expo-haptics';

interface CelebrationModalProps {
  visible: boolean;
  onClose: () => void;
  onStartNextTask?: () => void;
  taskTitle?: string;
  durationMinutes?: number;
  completedTasksCount?: number;
  totalTasksCount?: number;
  streak?: number;
  hasNextTask?: boolean;
  nextTaskTitle?: string;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  visible,
  onClose,
  onStartNextTask,
  taskTitle = 'Focus Session',
  durationMinutes = 25,
  completedTasksCount = 1,
  totalTasksCount = 3,
  streak = 1,
  hasNextTask = false,
  nextTaskTitle,
}) => {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.5)).current;

  const isAllDone = completedTasksCount >= totalTasksCount && totalTasksCount > 0;

  useEffect(() => {
    if (visible) {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(0.7);
      fadeAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim, glowAnim]);

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        {/* Particle Confetti */}
        <ConfettiEffect />

        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}>
          {/* Top Edge Highlight */}
          <View style={styles.topEdgeHighlight} />

          {/* Badge Icon */}
          <View style={styles.iconContainer}>
            <Animated.View
              style={[
                styles.iconGlow,
                {
                  opacity: glowAnim,
                  transform: [{ scale: glowAnim.interpolate({ inputRange: [0.4, 1], outputRange: [0.9, 1.25] }) }],
                },
              ]}
            />
            <View style={[styles.iconCircle, isAllDone && styles.iconCircleAllDone]}>
              {isAllDone ? (
                <Trophy size={42} color="#000" strokeWidth={2.5} />
              ) : (
                <Flame size={40} color="#FFD700" fill="#FFD700" strokeWidth={1} />
              )}
            </View>
          </View>

          {/* Header Tag */}
          <View style={[styles.badgeTag, isAllDone && styles.badgeTagAllDone]}>
            <Text style={styles.badgeTagText}>
              {isAllDone ? '🏆 GRAND VICTORY' : '🔥 TASK COMPLETED'}
            </Text>
          </View>

          {/* Title & Subtitle */}
          <Text style={styles.title}>
            {isAllDone ? 'ALL TASKS CRUSHED!' : 'GREAT JOB!'}
          </Text>
          <Text style={styles.taskTitleText} numberOfLines={2}>
            "{taskTitle}"
          </Text>
          <Text style={styles.subtitle}>
            You completed {durationMinutes} min of deep focus.
          </Text>

          {/* Stats Bar */}
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Zap size={14} color="#FBBF24" fill="#FBBF24" />
              <Text style={styles.statPillText}>{durationMinutes}m Focused</Text>
            </View>
            {streak > 0 && (
              <View style={styles.statPill}>
                <Flame size={14} color="#F87171" fill="#F87171" />
                <Text style={styles.statPillText}>{streak} Day Streak</Text>
              </View>
            )}
            <View style={styles.statPill}>
              <Check size={14} color="#4ADE80" strokeWidth={3} />
              <Text style={styles.statPillText}>
                {completedTasksCount}/{totalTasksCount} Done
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {hasNextTask && onStartNextTask && (
              <Pressable
                onPress={() => {
                  try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
                  onStartNextTask();
                }}
                style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>START NEXT TASK</Text>
                <ArrowRight size={18} color="#000" strokeWidth={3} />
              </Pressable>
            )}

            <Pressable
              onPress={() => {
                try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
                onClose();
              }}
              style={hasNextTask ? styles.secondaryBtn : styles.primaryBtn}>
              <Text style={hasNextTask ? styles.secondaryBtnText : styles.primaryBtnText}>
                {isAllDone ? 'FINISH & BACK TO DASHBOARD' : 'BACK TO DASHBOARD'}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 5, 15, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: 'rgba(25, 25, 40, 0.95)',
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 20,
    overflow: 'hidden',
  },
  topEdgeHighlight: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  iconGlow: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 215, 0, 0.25)',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleAllDone: {
    backgroundColor: '#FFD700',
    borderColor: '#FFF',
  },
  badgeTag: {
    backgroundColor: 'rgba(255, 215, 0, 0.18)',
    borderWidth: 1,
    borderColor: '#FFD700',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeTagAllDone: {
    backgroundColor: '#FFD700',
    borderColor: '#FFF',
  },
  badgeTagText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 4,
  },
  taskTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.9)',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 6,
    paddingHorizontal: 10,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.65)',
    textAlign: 'center',
    marginBottom: 18,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
    width: '100%',
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  statPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonContainer: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFD700',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFF',
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.5,
  },
});
