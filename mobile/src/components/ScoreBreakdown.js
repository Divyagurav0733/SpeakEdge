import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './ui';
import { colors, scoreLabel } from '../theme';

const ROWS = [
  ['Clarity', 'clarity'],
  ['Pace', 'pace'],
  ['Fluency', 'fluency'],
];

export default function ScoreBreakdown({ scores }) {
  return (
    <Card>
      <Text style={styles.overall} accessibilityLabel={`Speaking score ${scores.overall} out of 100`}>
        Speaking score: {scores.overall}/100 ({scoreLabel(scores.overall)})
      </Text>
      {ROWS.map(([label, key]) => (
        <View key={key} style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>
            {scores[key] === null ? 'Not measured (typed answer)' : `${scores[key]} · ${scoreLabel(scores[key])}`}
          </Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  overall: { color: colors.text, fontSize: 20, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.text, fontSize: 15 },
  value: { color: colors.muted, fontSize: 15 },
});
