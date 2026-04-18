import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { summarizeReminders } from '@elderly-companion/shared/domain/reminders';
import type { Reminder } from '@elderly-companion/shared/types';
import { theme } from '../theme';

export function ReminderSummaryCard({ reminders }: { reminders: Reminder[] }) {
  const summary = summarizeReminders(reminders, new Date().toISOString());

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Today&apos;s reminders</Text>
      <Text style={styles.meta}>Missed: {summary.missed}</Text>
      {summary.upcoming.length === 0 ? (
        <Text style={styles.body}>No upcoming reminders right now.</Text>
      ) : (
        summary.upcoming.map((reminder) => (
          <Text key={reminder.id} style={styles.body}>
            {reminder.label} at {new Date(reminder.scheduledFor).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
          </Text>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8
  },
  meta: {
    fontSize: 18,
    color: theme.colors.textMuted,
    marginBottom: 8
  },
  body: {
    fontSize: 18,
    color: theme.colors.text
  }
});
