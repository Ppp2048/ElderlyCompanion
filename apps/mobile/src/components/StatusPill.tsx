import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ConversationStatus } from '../types';
import { theme } from '../theme';

const LABELS: Record<ConversationStatus, string> = {
  idle: 'Ready to talk',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  offline: 'Trying again soon'
};

export function StatusPill({ status }: { status: ConversationStatus }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.text}>{LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 16
  },
  text: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '600'
  }
});
