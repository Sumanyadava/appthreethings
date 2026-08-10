import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NeubrutalismColors } from '@/constants/theme';

interface MonthlyGridProps {
  data: { date: string; intensity: 0 | 1 | 2 | 3 }[];
}

const CELL_SIZE = 15;
const CELL_GAP = 5;

const INTENSITY_COLORS = [
  '#FFFFFF',                   // 0 – empty
  NeubrutalismColors.primary,  // 1 – yellow
  NeubrutalismColors.tertiary, // 2 – blue
  NeubrutalismColors.lime,     // 3 – lime
];

export const MonthlyGrid: React.FC<MonthlyGridProps> = ({ data }) => {
  // Split into rows of 7
  const rows: { date: string; intensity: 0 | 1 | 2 | 3 }[][] = [];
  for (let i = 0; i < data.length; i += 7) {
    rows.push(data.slice(i, i + 7));
  }

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIdx) => (
        <View key={rowIdx} style={styles.row}>
          {row.map((cell) => (
            <View
              key={cell.date}
              style={[
                styles.cell,
                {
                  backgroundColor: INTENSITY_COLORS[cell.intensity],
                },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    gap: CELL_GAP,
  },
  row: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 4,
    borderWidth: 1.8,
    borderColor: NeubrutalismColors.black,
  },
});

