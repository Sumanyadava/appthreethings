import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Flame, Clock, CheckCheck, Award } from 'lucide-react-native';
import { useBento } from '@/context/BentoContext';
import { NeubrutalismColors } from '@/constants/theme';
import { MonthlyGrid } from '@/components/MonthlyGrid';
import { StatusBar } from 'expo-status-bar';

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
];

export default function ProgressScreen() {
  const {
    streak,
    monthlyGridData,
    totalFocusedMinutes,
    totalCompletedTasks,
  } = useBento();

  const currentMonthName = MONTH_NAMES[new Date().getMonth()];
  const focusedHours = (totalFocusedMinutes / 60).toFixed(1);

  return (
    <SafeAreaView style={styles.safeArea}>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>

        {/* Top Header Banner */}
        <View style={styles.headerOuter}>
          <View style={styles.headerCard}>
            <View>
              <Text style={styles.headerTitle}>PROGRESS & STREAKS</Text>
              <Text style={styles.headerSubtitle}>YOUR FOCUS JOURNEY</Text>
            </View>
            <View style={styles.headerBadge}>
              <Award size={20} color={NeubrutalismColors.black} />
            </View>
          </View>
        </View>

        {/* Streak Hero Card */}
        <View style={styles.streakCardOuter}>
          <View style={styles.streakCard}>
            <View style={styles.streakHeaderRow}>
              <View style={styles.flameCircle}>
                <Flame size={24} color={NeubrutalismColors.black} fill={NeubrutalismColors.secondary} />
              </View>
              <View style={styles.streakLabelPill}>
                <Text style={styles.streakLabelText}>CURRENT STREAK</Text>
              </View>
            </View>

            <View style={styles.streakNumRow}>
              <Text style={styles.streakNumber}>{streak}</Text>
              <Text style={styles.streakDaysUnit}>DAYS</Text>
            </View>

            <Text style={styles.streakFootnote}>
              {streak > 0
                ? "🔥 Keep the momentum going! Don't break the chain today."
                : "Complete all 3 daily tasks to start your streak!"}
            </Text>
          </View>
        </View>

        {/* Monthly Activity Grid Card */}
        <View style={styles.gridCardOuter}>
          <View style={styles.gridCard}>
            <View style={styles.monthHeaderRow}>
              <Text style={styles.monthLabelText}>{currentMonthName} ACTIVITY</Text>
              <View style={styles.monthBadge}>
                <Text style={styles.monthBadgeText}>30 DAYS</Text>
              </View>
            </View>

            <View style={styles.gridContainer}>
              <MonthlyGrid data={monthlyGridData} />
            </View>

            {/* Grid legend */}
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: '#FFFFFF' }]} />
                <Text style={styles.legendText}>0</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: NeubrutalismColors.primary }]} />
                <Text style={styles.legendText}>1</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: NeubrutalismColors.tertiary }]} />
                <Text style={styles.legendText}>2</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: NeubrutalismColors.lime }]} />
                <Text style={styles.legendText}>3</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Stats Row Cards */}
        <View style={styles.statsGrid}>
          {/* Hours Card */}
          <View style={styles.statBoxOuter}>
            <View style={[styles.statBox, { backgroundColor: NeubrutalismColors.tertiary }]}>
              <View style={styles.statIconPill}>
                <Clock size={16} color={NeubrutalismColors.black} />
              </View>
              <Text style={styles.statNumberText}>{focusedHours}h</Text>
              <Text style={styles.statLabelText}>FOCUSED HOURS</Text>
            </View>
          </View>

          {/* Tasks Completed Card */}
          <View style={styles.statBoxOuter}>
            <View style={[styles.statBox, { backgroundColor: NeubrutalismColors.lime }]}>
              <View style={styles.statIconPill}>
                <CheckCheck size={16} color={NeubrutalismColors.black} />
              </View>
              <Text style={styles.statNumberText}>{totalCompletedTasks}</Text>
              <Text style={styles.statLabelText}>TASKS COMPLETED</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NeubrutalismColors.bg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 110,
  },
  headerOuter: {
    marginBottom: 20,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: NeubrutalismColors.primary, // Yellow
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '800',
    color: NeubrutalismColors.black,
    letterSpacing: 1,
    marginTop: 2,
  },
  headerBadge: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: NeubrutalismColors.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  streakCardOuter: {
    marginBottom: 20,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  streakCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    padding: 20,
  },
  streakHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  flameCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: NeubrutalismColors.primary,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  streakLabelPill: {
    backgroundColor: '#F4F4F5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  streakLabelText: {
    fontSize: 11,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  streakNumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 8,
  },
  streakNumber: {
    fontSize: 64,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: -2,
    lineHeight: 70,
  },
  streakDaysUnit: {
    fontSize: 20,
    fontWeight: '900',
    color: NeubrutalismColors.black,
  },
  streakFootnote: {
    fontSize: 12,
    fontWeight: '700',
    color: NeubrutalismColors.textMuted,
    lineHeight: 16,
  },
  gridCardOuter: {
    marginBottom: 20,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    padding: 18,
  },
  monthHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthLabelText: {
    fontSize: 14,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  monthBadge: {
    backgroundColor: NeubrutalismColors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  monthBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: NeubrutalismColors.black,
  },
  gridContainer: {
    alignItems: 'center',
    marginBottom: 14,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingTop: 10,
    borderTopWidth: 1.5,
    borderColor: '#E4E4E7',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendBox: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '800',
    color: NeubrutalismColors.black,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 14,
  },
  statBoxOuter: {
    flex: 1,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  statBox: {
    borderRadius: 14,
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    padding: 16,
    alignItems: 'flex-start',
  },
  statIconPill: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: NeubrutalismColors.black,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumberText: {
    fontSize: 28,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: -0.5,
  },
  statLabelText: {
    fontSize: 10,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
    marginTop: 2,
  },
});

