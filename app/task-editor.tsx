import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X, Check, Clock, Edit3 } from 'lucide-react-native';
import { useBento } from '@/context/BentoContext';
import { NeubrutalismColors } from '@/constants/theme';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';

const QUICK_DURATIONS = [
  { label: '15m', value: 15 },
  { label: '30m', value: 30 },
  { label: '45m', value: 45 },
  { label: '1h', value: 60 },
  { label: '1h 30m', value: 90 },
  { label: '2h', value: 120 },
];

export default function TaskEditorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    durationMinutes?: string;
  }>();
  const { addTask, editTask } = useBento();

  const isEditing = Boolean(params.id);
  const [taskTitle, setTaskTitle] = useState<string>(params.title ?? '');
  const [selectedMinutes, setSelectedMinutes] = useState<number>(
    params.durationMinutes ? parseInt(params.durationMinutes, 10) : 30
  );
  const [error, setError] = useState<string>('');

  const handleSave = () => {
    const trimmed = taskTitle.trim();
    if (!trimmed) {
      setError('Task name is required!');
      return;
    }

    if (isEditing && params.id) {
      editTask(params.id, trimmed, selectedMinutes);
    } else {
      const success = addTask(trimmed, selectedMinutes);
      if (!success) {
        setError('Maximum 3 daily tasks reached!');
        return;
      }
    }

    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
    router.back();
  };

  const handleClose = () => router.back();

  const formattedDuration = selectedMinutes < 60
    ? `${selectedMinutes} MINS`
    : `${Math.floor(selectedMinutes / 60)} HOUR${Math.floor(selectedMinutes / 60) > 1 ? 'S' : ''}${selectedMinutes % 60 > 0 ? ` ${selectedMinutes % 60} MINS` : ''}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar hidden />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kav}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* Top Header Bar */}
          <View style={styles.topBar}>
            <Pressable onPress={handleClose} style={styles.closeBtn} hitSlop={10}>
              <X size={20} color={NeubrutalismColors.black} strokeWidth={2.5} />
            </Pressable>

            <View style={styles.titleBadge}>
              <Text style={styles.titleBadgeText}>
                {isEditing ? 'EDIT FOCUS TASK' : 'NEW FOCUS TASK'}
              </Text>
            </View>

            <Pressable onPress={handleSave} style={styles.saveBtnTop} hitSlop={10}>
              <Check size={20} color={NeubrutalismColors.black} strokeWidth={3} />
            </Pressable>
          </View>

          {/* Task Name Label */}
          <View style={styles.inputSection}>
            <View style={styles.labelRow}>
              <Edit3 size={14} color={NeubrutalismColors.black} />
              <Text style={styles.sectionLabelText}>TASK NAME</Text>
            </View>

            <View style={styles.inputBoxOuter}>
              <View style={[styles.inputBox, error ? styles.inputBoxError : null]}>
                <TextInput
                  style={styles.titleInput}
                  placeholder="What are you working on?"
                  placeholderTextColor="#A1A1AA"
                  value={taskTitle}
                  onChangeText={(text) => {
                    setTaskTitle(text);
                    if (error) setError('');
                  }}
                  autoFocus
                  maxLength={60}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {error ? (
              <View style={styles.errorPill}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}
          </View>

          {/* Duration Section */}
          <View style={styles.durationSection}>
            <View style={styles.labelRow}>
              <Clock size={14} color={NeubrutalismColors.black} />
              <Text style={styles.sectionLabelText}>SELECT DURATION</Text>
            </View>

            {/* Quick duration chips */}
            <View style={styles.durationGrid}>
              {QUICK_DURATIONS.map((d) => {
                const isSelected = selectedMinutes === d.value;
                return (
                  <Pressable
                    key={d.value}
                    onPress={() => {
                      setSelectedMinutes(d.value);
                      try { Haptics.selectionAsync(); } catch {}
                    }}
                    style={[
                      styles.chipOuter,
                      isSelected && styles.chipOuterSelected,
                    ]}>
                    <View
                      style={[
                        styles.chip,
                        isSelected ? styles.chipSelected : styles.chipUnselected,
                      ]}>
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {d.label}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* Selected Duration Banner */}
            <View style={styles.selectedDurationOuter}>
              <View style={styles.selectedDurationCard}>
                <Text style={styles.selectedDurationLabel}>FOCUS TIME</Text>
                <Text style={styles.selectedDurationText}>{formattedDuration}</Text>
              </View>
            </View>
          </View>

          {/* Save Action Button */}
          <View style={styles.actionBtnOuter}>
            <Pressable onPress={handleSave} style={styles.actionBtn}>
              <Check size={20} color={NeubrutalismColors.black} strokeWidth={3} />
              <Text style={styles.actionBtnText}>
                {isEditing ? 'UPDATE TASK' : 'SAVE FOCUS TASK'}
              </Text>
            </Pressable>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NeubrutalismColors.bg,
  },
  kav: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  titleBadge: {
    backgroundColor: NeubrutalismColors.primary, // Yellow
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  titleBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.8,
  },
  saveBtnTop: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
    backgroundColor: NeubrutalismColors.lime, // Lime
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  inputSection: {
    marginBottom: 24,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  sectionLabelText: {
    fontSize: 12,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 1,
  },
  inputBoxOuter: {
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 12,
  },
  inputBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputBoxError: {
    borderColor: NeubrutalismColors.secondary, // Red
  },
  titleInput: {
    fontSize: 18,
    fontWeight: '800',
    color: NeubrutalismColors.black,
    padding: 0,
  },
  errorPill: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: NeubrutalismColors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  durationSection: {
    marginBottom: 28,
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  chipOuter: {
    borderRadius: 10,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
  },
  chipOuterSelected: {
    shadowOffset: { width: 3, height: 3 },
  },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: NeubrutalismColors.black,
  },
  chipUnselected: {
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    backgroundColor: NeubrutalismColors.primary, // Yellow
  },
  chipText: {
    fontSize: 14,
    fontWeight: '900',
    color: NeubrutalismColors.black,
  },
  chipTextSelected: {
    color: NeubrutalismColors.black,
  },
  selectedDurationOuter: {
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  selectedDurationCard: {
    backgroundColor: NeubrutalismColors.tertiary, // Blue
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
  },
  selectedDurationLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  selectedDurationText: {
    fontSize: 24,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: -0.5,
  },
  actionBtnOuter: {
    marginTop: 'auto',
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: NeubrutalismColors.primary, // Yellow
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
});

