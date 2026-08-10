import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FocusTask } from '@/types/focus';
import { NeubrutalismColors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface TaskItemProps {
  task: FocusTask;
  onToggle?: (id: string) => void;
  onEdit?: (task: FocusTask) => void;
  readOnly?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onEdit,
  readOnly = false,
}) => {
  return (
    <View style={styles.container}>
      <Pressable
        disabled={readOnly || !onToggle}
        onPress={() => onToggle && onToggle(task.id)}
        style={styles.toggleRow}>
        <View
          style={[
            styles.checkbox,
            task.completed && styles.checkboxCompleted,
          ]}>
          {task.completed && (
            <IconSymbol size={14} name="checkmark" color="#FFFFFF" />
          )}
        </View>
        <Text
          style={[
            styles.title,
            task.completed && styles.titleCompleted,
          ]}
          numberOfLines={1}>
          {task.title}
        </Text>
      </Pressable>

      {!readOnly && onEdit && (
        <Pressable
          onPress={() => onEdit(task)}
          hitSlop={8}
          style={styles.editButton}>
          <IconSymbol size={18} name="pencil" color={NeubrutalismColors.dark} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: NeubrutalismColors.dark,
    shadowColor: NeubrutalismColors.dark,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 2,
    marginVertical: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: NeubrutalismColors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#FFFFFF',
  },
  checkboxCompleted: {
    backgroundColor: NeubrutalismColors.success,
    borderColor: NeubrutalismColors.dark,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: NeubrutalismColors.dark,
    flex: 1,
  },
  titleCompleted: {
    color: NeubrutalismColors.textMuted,
    textDecorationLine: 'line-through',
  },
  editButton: {
    padding: 4,
  },
});
