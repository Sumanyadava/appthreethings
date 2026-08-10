import { useBento } from '@/context/BentoContext';
import { formatTimerSeconds } from '@/utils/date';
import { CelebrationModal } from '@/components/CelebrationModal';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BookOpen, Check, Flame, Pause, Play, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Circle as SvgCircle } from 'react-native-svg';

const RING_SIZE = 260;
const RING_STROKE = 12;
const RING_RADIUS = (RING_SIZE - RING_STROKE * 2) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const GLASS = {
  bg: 'rgba(255,255,255,0.15)',
  border: 'rgba(255,255,255,0.35)',
  text: '#FFFFFF',
  textDim: 'rgba(255,255,255,0.65)',
  track: 'rgba(255,255,255,0.12)',
  arcPaused: 'rgba(255,255,255,0.35)',
};

function GlassCard({ children, style, intensity = 40 }: { children: React.ReactNode; style?: object; intensity?: number }) {
  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={intensity} tint="light" style={[styles.glassCard, style]}>
        <View style={styles.glassTopEdge} pointerEvents="none" />
        <View style={styles.glassLeftEdge} pointerEvents="none" />
        {children}
      </BlurView>
    );
  }
  return (
    <View style={[styles.glassCard, styles.glassCardAndroid, style]}>
      <View style={styles.glassTopEdge} pointerEvents="none" />
      <View style={styles.glassLeftEdge} pointerEvents="none" />
      {children}
    </View>
  );
}

export default function FocusScreen() {
  const router = useRouter();
  const {
    activeSession,
    pauseTimer,
    resumeTimer,
    completeCurrentTask,
    cancelTimer,
    showCelebration,
    closeCelebration,
    lastCompletedTaskInfo,
    tasks,
    streak,
    startTaskTimer,
  } = useBento();

  const lastSessionRef = useRef(activeSession);
  useEffect(() => {
    if (activeSession) {
      lastSessionRef.current = activeSession;
    }
  }, [activeSession]);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!activeSession) return 0;
    if (activeSession.isPaused) return activeSession.remainingSeconds;
    return Math.max(0, Math.ceil((activeSession.endTime - Date.now()) / 1000));
  });

  const celebrateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.6)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!activeSession || activeSession.isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((activeSession.endTime - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining <= 0) { clearInterval(timerRef.current!); completeCurrentTask(); }
    }, 500);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSession?.endTime, activeSession?.isPaused]);

  useEffect(() => {
    if (activeSession?.isPaused) setRemainingSeconds(activeSession.remainingSeconds);
  }, [activeSession?.isPaused, activeSession?.remainingSeconds]);

  useEffect(() => {
    if (!activeSession?.isPaused) {
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.025, duration: 180, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start();
    }
  }, [remainingSeconds]);

  useEffect(() => {
    if (!activeSession?.isPaused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 2200, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0.5, duration: 2200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      glowAnim.stopAnimation();
      Animated.timing(glowAnim, { toValue: 0.35, duration: 400, useNativeDriver: true }).start();
    }
  }, [activeSession?.isPaused]);

  const handleBack = () => { cancelTimer(); router.replace('/'); };
  const handleOpenNotes = () => router.push('/notes');
  const handlePauseResume = () => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch { }
    if (activeSession?.isPaused) resumeTimer(); else pauseTimer();
  };
  const handleManualComplete = () => {
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch { }
    completeCurrentTask();
  };

  const sessionToDisplay = activeSession || lastSessionRef.current;
  if (!sessionToDisplay && !showCelebration) return null;

  const totalSeconds = (sessionToDisplay?.durationMinutes || 25) * 60;
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const isPaused = sessionToDisplay?.isPaused || false;
  const taskName = (sessionToDisplay?.taskTitle || 'FOCUS TASK').toUpperCase();

  const nextTask = tasks.find((t) => !t.completed && t.id !== sessionToDisplay?.taskId);
  const hasNextTask = !!nextTask;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar hidden style="light" />
      <ImageBackground source={require('../assets/bgcovers/Dm.jpg')} style={styles.bg} resizeMode="cover">
        <View style={styles.scrim} pointerEvents="none" />
        <View style={styles.layout}>

          {/* Top bar */}
          <View style={styles.topBar}>
            <Pressable onPress={handleBack} hitSlop={12} style={styles.iconBtn}>
              <X size={20} color={GLASS.text} strokeWidth={2.2} />
            </Pressable>
            {/* <GlassCard style={styles.statusPill} intensity={55}>
              <View style={[styles.statusDot, isPaused && styles.statusDotPaused]} />
              <Text style={styles.statusText}>{isPaused ? 'PAUSED' : 'FOCUSING'}</Text>
            </GlassCard> */}
            <Pressable onPress={handleOpenNotes} hitSlop={12} style={styles.iconBtn}>
              <BookOpen size={20} color={GLASS.text} strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Task card */}
          {/* <GlassCard style={styles.taskCard} intensity={35}> */}
          {/* <Text style={styles.taskLabel}>FOCUS TASK</Text> */}
          {/* </GlassCard> */}
          <Text style={styles.taskName} numberOfLines={2}>{taskName}</Text>

          {/* Timer ring */}
          <View style={styles.ringContainer}>
            {/* Breathing outer glow */}
            <Animated.View style={[styles.glowRing, { opacity: glowAnim }]} pointerEvents="none" />

            {/* Explicit circle — blur as absolute background, SVG on top, digits centered */}
            <View style={styles.timerCircle}>
              {/* Glass blur fill */}
              {Platform.OS === 'ios' ? (
                <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFillObject} />
              ) : (
                <View style={[StyleSheet.absoluteFillObject, styles.timerCircleAndroidBg]} />
              )}
              {/* White highlight edges */}
              <View style={styles.glassTopEdge} pointerEvents="none" />
              <View style={styles.glassLeftEdge} pointerEvents="none" />
              {/* Border overlay (drawn as absolute ring so it doesn't affect layout) */}
              <View style={styles.timerCircleBorder} pointerEvents="none" />

              {/* SVG ring — sized exactly RING_SIZE, centered */}
              <Svg
                width={RING_SIZE}
                height={RING_SIZE}
                style={styles.svgRing}
              >
                <Defs>
                  <LinearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="rgba(255,255,255,1)" />
                    <Stop offset="100%" stopColor="rgba(255,255,255,0.4)" />
                  </LinearGradient>
                </Defs>
                <SvgCircle
                  cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS}
                  stroke={GLASS.track} strokeWidth={RING_STROKE} fill="none"
                />
                <SvgCircle
                  cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS}
                  stroke={isPaused ? GLASS.arcPaused : 'url(#arcGrad)'}
                  strokeWidth={RING_STROKE} fill="none"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round" rotation="-90"
                  origin={`${RING_SIZE / 2},${RING_SIZE / 2}`}
                />
              </Svg>

              {/* Digits — absolutely centered over SVG */}
              <Animated.View
                style={[styles.timerDigitsWrap, { transform: [{ scale: pulseAnim }] }]}
              >
                <Text style={[styles.timerDigits, isPaused && styles.timerDigitsPaused]}>
                  {formatTimerSeconds(remainingSeconds)}
                </Text>
                <Text style={styles.timerSubLabel}>
                  {isPaused ? 'tap to resume' : 'remaining'}
                </Text>
              </Animated.View>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            <Pressable onPress={handlePauseResume}>
              <GlassCard style={styles.controlBtnLarge} intensity={55}>
                {isPaused
                  ? <Play size={28} color={GLASS.text} fill={GLASS.text} />
                  : <Pause size={28} color={GLASS.text} strokeWidth={2.5} />}
              </GlassCard>
            </Pressable>
            <Pressable onPress={handleManualComplete}>
              <GlassCard style={styles.controlBtnSmall} intensity={55}>
                <Check size={22} color={GLASS.text} strokeWidth={3} />
              </GlassCard>
            </Pressable>
          </View>

        </View>

        {/* Celebration Modal */}
        <CelebrationModal
          visible={showCelebration}
          onClose={() => {
            closeCelebration();
            router.replace('/');
          }}
          onStartNextTask={() => {
            if (nextTask) {
              closeCelebration();
              startTaskTimer(nextTask.id);
            }
          }}
          taskTitle={lastCompletedTaskInfo?.title || sessionToDisplay?.taskTitle || 'Focus Task'}
          durationMinutes={lastCompletedTaskInfo?.durationMinutes || sessionToDisplay?.durationMinutes || 25}
          completedTasksCount={completedCount}
          totalTasksCount={tasks.length}
          streak={streak}
          hasNextTask={hasNextTask}
          nextTaskTitle={nextTask?.title}
        />
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  bg: { flex: 1 },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,10,30,0.4)' },
  layout: { flex: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, alignItems: 'center', justifyContent: 'space-between' },

  glassCard: {
    backgroundColor: GLASS.bg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: GLASS.border,
    overflow: 'hidden',
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
  },
  glassCardAndroid: { backgroundColor: 'rgba(255,255,255,0.22)', elevation: 10 },
  glassTopEdge: { position: 'absolute', top: 0, left: 16, right: 16, height: 1, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 1 },
  glassLeftEdge: { position: 'absolute', top: 8, left: 0, width: 1, bottom: 8, backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: 1 },

  topBar: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 30, gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#4ADE80' },
  statusDotPaused: { backgroundColor: '#FBBF24' },
  statusText: { color: GLASS.text, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },

  taskCard: { width: '100%', paddingVertical: 16, paddingHorizontal: 20, alignItems: 'center', borderRadius: 18 },
  taskLabel: { fontSize: 10, fontWeight: '700', color: GLASS.textDim, letterSpacing: 2, marginBottom: 5 },
  taskName: { fontSize: 19, fontWeight: '800', color: GLASS.text, letterSpacing: 0.2, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },

  ringContainer: { alignItems: 'center', justifyContent: 'center' },
  glowRing: {
    position: 'absolute',
    width: RING_SIZE + 56,
    height: RING_SIZE + 56,
    borderRadius: (RING_SIZE + 56) / 2,
    borderWidth: 22,
    borderColor: 'rgba(255,255,255,0.07)',
    backgroundColor: 'transparent',
  },
  // Explicit circle container — blur/border drawn as absolute layers inside
  timerCircle: {
    width: RING_SIZE + 32,
    height: RING_SIZE + 32,
    borderRadius: (RING_SIZE + 32) / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerCircleAndroidBg: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: (RING_SIZE + 32) / 2,
  },
  timerCircleBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: (RING_SIZE + 32) / 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  // SVG positioned absolutely and centered
  svgRing: {
    position: 'absolute',
  },
  // Digits sit on top of SVG, absolutely centered
  timerDigitsWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerDigits: { fontSize: 54, fontWeight: '900', color: GLASS.text, letterSpacing: -2, fontVariant: ['tabular-nums'], textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  timerDigitsPaused: { color: 'rgba(255,255,255,0.4)' },
  timerSubLabel: { fontSize: 11, fontWeight: '600', color: GLASS.textDim, letterSpacing: 1.5, marginTop: 4, textTransform: 'uppercase' },

  controls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  controlBtnLarge: { width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  controlBtnSmall: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },

  celebOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 24, zIndex: 999 },
  celebCard: { width: '100%', padding: 30, alignItems: 'center', borderRadius: 24 },
  celebIconRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
  celebBadge: { fontSize: 12, fontWeight: '800', color: '#FFD700', letterSpacing: 1 },
  celebCheck: { width: 78, height: 78, borderRadius: 39, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  celebTitle: { fontSize: 28, fontWeight: '900', color: GLASS.text, marginBottom: 6 },
  celebSub: { fontSize: 14, fontWeight: '600', color: GLASS.textDim, textAlign: 'center' },
});
