import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Flame, Sparkles, BookOpen } from 'lucide-react-native';
import { useBento } from '@/context/BentoContext';
import { NeubrutalismColors } from '@/constants/theme';
import { formatHeaderDate } from '@/utils/date';
import { TaskCard } from '@/components/TaskCard';
import { CelebrationModal } from '@/components/CelebrationModal';
import { StatusBar } from 'expo-status-bar';

export default function HomeScreen() {
  const router = useRouter();
  const {
    tasks,
    isLoaded,
    startTaskTimer,
    completeTask,
    deleteTask,
    activeSession,
    streak,
    showCelebration,
    closeCelebration,
    lastCompletedTaskInfo,
  } = useBento();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const btnPressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isLoaded) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoaded, fadeAnim]);

  const isMaxTasks = tasks.length >= 3;
  const completedCount = tasks.filter((t) => t.completed).length;

  const handleAddTask = () => {
    if (isMaxTasks) return;
    router.push('/task-editor');
  };

  const handleOpenNotes = () => {
    router.push('/notes');
  };

  const handlePlay = (taskId: string) => {
    startTaskTimer(taskId);
    router.push('/focus');
  };

  const handleBtnPressIn = () => {
    Animated.timing(btnPressAnim, {
      toValue: 1,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const handleBtnPressOut = () => {
    Animated.timing(btnPressAnim, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const btnTranslateX = btnPressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2],
  });

  const btnTranslateY = btnPressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 2],
  });

  const btnShadowOpacity = btnPressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.3],
  });

  if (!isLoaded) {
    return <View style={styles.loadingContainer} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar hidden style='light' />
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}>

          {/* Top Date & Streak Header */}
          <View style={styles.topHeader}>
            <View style={styles.datePill}>
              <Text style={styles.dateText}>{formatHeaderDate().toUpperCase()}</Text>
            </View>

            {streak > 0 && (
              <View style={styles.streakBadge}>
                <Flame size={14} color={NeubrutalismColors.black} fill={NeubrutalismColors.secondary} />
                <Text style={styles.streakText}>{streak} DAY STREAK</Text>
              </View>
            )}
          </View>

          {/* Main Title Banner */}
          <View style={styles.bannerOuter}>
            <View style={styles.banner}>
              <View style={styles.bannerLeft}>
                <Text style={styles.bannerTitle}>togo focus</Text>
                <Text style={styles.bannerSubtitle}>3 TASKS. ONE DAY.</Text>
              </View>

              {/* Progress Count Badge */}
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeNum}>
                  {completedCount}/{tasks.length}
                </Text>
                <Text style={styles.progressBadgeLabel}>DONE</Text>
              </View>
            </View>
          </View>

          {/* Task Cards Section */}
          <View style={styles.taskSection}>
            {tasks.length === 0 ? (
              <View style={styles.emptyCardOuter}>
                <View style={styles.emptyCard}>
                  <View style={styles.emptyIconCircle}>
                    <Sparkles size={28} color={NeubrutalismColors.black} />
                  </View>
                  <Text style={styles.emptyTitle}>NO TASKS YET!</Text>
                  <Text style={styles.emptyDesc}>
                    Add up to 3 focus tasks for today to get into the flow state.
                  </Text>
                  <Pressable onPress={handleAddTask} style={styles.emptyAddBtn}>
                    <Plus size={18} color={NeubrutalismColors.black} strokeWidth={3} />
                    <Text style={styles.emptyAddBtnText}>CREATE FIRST TASK</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onPlay={handlePlay}
                  onToggleComplete={completeTask}
                  onDelete={deleteTask}
                  isActiveTimer={activeSession?.taskId === task.id}
                />
              ))
            )}
          </View>

          {/* Add Task Button — only shown when < 3 tasks */}
          {!isMaxTasks && tasks.length > 0 && (
            <Animated.View
              style={[
                styles.addBtnOuter,
                {
                  transform: [{ translateX: btnTranslateX }, { translateY: btnTranslateY }],
                  shadowOpacity: btnShadowOpacity,
                },
              ]}>
              <Pressable
                onPress={handleAddTask}
                onPressIn={handleBtnPressIn}
                onPressOut={handleBtnPressOut}
                style={styles.addBtn}>
                <Plus size={20} color={NeubrutalismColors.black} strokeWidth={3} />
                <Text style={styles.addBtnText}>ADD FOCUS TASK ({tasks.length}/3)</Text>
              </Pressable>
            </Animated.View>
          )}


        </ScrollView>

        {/* Floating Notes FAB — bottom-right */}
        <Pressable onPress={handleOpenNotes} style={styles.notesFab}>
          <BookOpen size={20} color={NeubrutalismColors.black} strokeWidth={2.5} />
        </Pressable>

        {/* Celebration Modal */}
        <CelebrationModal
          visible={showCelebration}
          onClose={closeCelebration}
          taskTitle={lastCompletedTaskInfo?.title || 'Focus Task'}
          durationMinutes={lastCompletedTaskInfo?.durationMinutes || 25}
          completedTasksCount={completedCount}
          totalTasksCount={tasks.length}
          streak={streak}
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NeubrutalismColors.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: NeubrutalismColors.bg,
  },
  container: {
    flex: 1,
    backgroundColor: NeubrutalismColors.bg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 110,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notesFab: {
    position: 'absolute',
    bottom: 128,
    right: 20,
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: NeubrutalismColors.lime,
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  datePill: {
    backgroundColor: NeubrutalismColors.primary, // Yellow
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.8,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  streakText: {
    fontSize: 11,
    fontWeight: '900',
    color: NeubrutalismColors.black,
  },
  bannerOuter: {
    marginBottom: 20,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: NeubrutalismColors.tertiary, // Blue
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  bannerLeft: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: NeubrutalismColors.black,
    textShadowOffset: { width: 1.5, height: 1.5 },
    textShadowRadius: 0,
  },
  bannerSubtitle: {
    fontSize: 12,
    fontWeight: '800',
    color: NeubrutalismColors.black,
    letterSpacing: 1,
    marginTop: 2,
  },
  progressBadge: {
    backgroundColor: NeubrutalismColors.primary, // Yellow
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  progressBadgeNum: {
    fontSize: 16,
    fontWeight: '900',
    color: NeubrutalismColors.black,
  },
  progressBadgeLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  taskSection: {
    marginBottom: 16,
  },
  emptyCardOuter: {
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: NeubrutalismColors.primary,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    fontWeight: '600',
    color: NeubrutalismColors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: NeubrutalismColors.primary,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  emptyAddBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  addBtnOuter: {
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 12,
    marginBottom: 24,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: NeubrutalismColors.primary, // Yellow
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  addBtnText: {
    fontSize: 15,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  footerSection: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  footerTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 1.2,
    marginBottom: 10,
    textAlign: 'center',
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  slotBlock: {
    flex: 1,
    height: 44,
    borderRadius: 8,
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
  slotBlockCompleted: {
    backgroundColor: NeubrutalismColors.lime,
  },
  slotBlockActive: {
    backgroundColor: NeubrutalismColors.primary,
  },
  slotBlockEmpty: {
    backgroundColor: '#FFFFFF',
    borderStyle: 'dashed',
  },
  slotBlockText: {
    fontSize: 11,
    fontWeight: '900',
    color: NeubrutalismColors.black,
  },
});

