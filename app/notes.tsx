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
import { useRouter } from 'expo-router';
import { X, Check, FileText, Trash2, Sparkles } from 'lucide-react-native';
import { useBento } from '@/context/BentoContext';
import { NeubrutalismColors } from '@/constants/theme';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';

const QUICK_SNIPPETS = [
  '💡 Idea: ',
  '📌 Task: ',
  '🧠 Thought: ',
  '🎯 Goal: ',
];

export default function NotesScreen() {
  const router = useRouter();
  const { notes, updateNotes } = useBento();

  const [text, setText] = useState<string>(notes ?? '');
  const [savedStatus, setSavedStatus] = useState<string>('AUTO-SAVED');

  const handleChangeText = (val: string) => {
    setText(val);
    updateNotes(val);
    setSavedStatus('SAVING...');
    setTimeout(() => {
      setSavedStatus('SAVED');
    }, 400);
  };

  const handleSave = () => {
    updateNotes(text);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    router.back();
  };

  const handleClear = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    setText('');
    updateNotes('');
  };

  const handleInsertSnippet = (snippet: string) => {
    try {
      Haptics.selectionAsync();
    } catch {}
    const newText = text ? `${text}\n${snippet}` : snippet;
    setText(newText);
    updateNotes(newText);
  };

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
            <Pressable onPress={() => router.back()} style={styles.closeBtn} hitSlop={10}>
              <X size={20} color={NeubrutalismColors.black} strokeWidth={2.5} />
            </Pressable>

            {/* <View style={styles.titleBadge}>
              <FileText size={14} color={NeubrutalismColors.black} strokeWidth={2.5} />
              <Text style={styles.titleBadgeText}>THOUGHTS & NOTES</Text>
            </View> */}

            <Pressable onPress={handleSave} style={styles.saveBtnTop} hitSlop={10}>
              <Check size={20} color={NeubrutalismColors.black} strokeWidth={3} />
            </Pressable>
          </View>

          {/* Subheader Status / Action bar */}
          <View style={styles.statusRow}>
            <View style={styles.statusPill}>
              <Sparkles size={12} color={NeubrutalismColors.black} />
              <Text style={styles.statusPillText}>{savedStatus}</Text>
            </View>

            <View style={styles.rightHeaderActions}>
              <Text style={styles.charCount}>{text.length} CHARS</Text>

              {text.length > 0 && (
                <Pressable onPress={handleClear} style={styles.clearBtn} hitSlop={6}>
                  <Trash2 size={13} color={NeubrutalismColors.black} strokeWidth={2.5} />
                  <Text style={styles.clearBtnText}>CLEAR</Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Quick Snippet Chips */}
          <View style={styles.snippetRow}>
            <Text style={styles.snippetLabel}>QUICK INSERT:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.snippetScroll}>
              {QUICK_SNIPPETS.map((snippet) => (
                <Pressable
                  key={snippet}
                  onPress={() => handleInsertSnippet(snippet)}
                  style={styles.snippetChip}>
                  <Text style={styles.snippetChipText}>{snippet.trim()}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Main Text Editor Box */}
          <View style={styles.editorCardOuter}>
            <View style={styles.editorCard}>
              <TextInput
                style={styles.notesInput}
                placeholder="Jot down your daily thoughts, ideas, or task notes here..."
                placeholderTextColor="#A1A1AA"
                value={text}
                onChangeText={handleChangeText}
                multiline
                autoFocus
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Save Action Button */}
          <View style={styles.actionBtnOuter}>
            <Pressable onPress={handleSave} style={styles.actionBtn}>
              <Check size={20} color={NeubrutalismColors.black} strokeWidth={3} />
              <Text style={styles.actionBtnText}>SAVE THOUGHTS</Text>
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
    marginBottom: 20,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  rightHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  charCount: {
    fontSize: 11,
    fontWeight: '800',
    color: NeubrutalismColors.black,
    letterSpacing: 0.5,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: NeubrutalismColors.secondary, // Red
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: NeubrutalismColors.black,
  },
  clearBtnText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  snippetRow: {
    marginBottom: 16,
  },
  snippetLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: NeubrutalismColors.black,
    letterSpacing: 1,
    marginBottom: 6,
  },
  snippetScroll: {
    gap: 8,
  },
  snippetChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: NeubrutalismColors.black,
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 1.5, height: 1.5 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  snippetChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: NeubrutalismColors.black,
  },
  editorCardOuter: {
    shadowColor: NeubrutalismColors.black,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    borderRadius: 14,
    marginBottom: 24,
    flex: 1,
  },
  editorCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: NeubrutalismColors.black,
    borderRadius: 14,
    padding: 16,
    minHeight: 280,
    flex: 1,
  },
  notesInput: {
    fontSize: 16,
    fontWeight: '600',
    color: NeubrutalismColors.black,
    lineHeight: 24,
    flex: 1,
    minHeight: 250,
  },
  actionBtnOuter: {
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
