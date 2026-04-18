import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryTalkButton } from '../components/PrimaryTalkButton';
import { ReminderSummaryCard } from '../components/ReminderSummaryCard';
import { StatusPill } from '../components/StatusPill';
import { useAppState } from '../state/AppProvider';
import { theme } from '../theme';

export function HomeScreen() {
  const { state, engine, dispatch } = useAppState();

  async function handleTalkPress() {
    try {
      dispatch({ type: 'SET_STATUS', status: 'listening' });
      await engine.beginTurn();
      dispatch({ type: 'SET_STATUS', status: 'thinking' });
      const result = await engine.completeTurn(state.profile);
      dispatch({ type: 'SET_STATUS', status: 'speaking' });
      dispatch({
        type: 'UPDATE_SESSION',
        latestResponse: result.responseText,
        transcript: result.transcript,
        riskLabel: result.riskLabel,
        lonelinessScore: result.lonelinessScore,
        reminders: result.reminders,
        conversation: result.conversationLog
      });
      dispatch({ type: 'SET_STATUS', status: 'idle' });
    } catch (_error) {
      dispatch({ type: 'SET_STATUS', status: 'offline' });
      Alert.alert('Connection issue', "I'm having trouble connecting right now. I'll try again shortly.");
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {state.profile.name || 'friend'}.</Text>
        <StatusPill status={state.status} />
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Talk with your companion</Text>
        <Text style={styles.heroBody}>
          Tap the big button when you want to speak. I will listen, think, and answer clearly.
        </Text>
        <PrimaryTalkButton
          label={state.status === 'idle' ? 'Tap to talk' : 'Working'}
          onPress={handleTalkPress}
          disabled={state.status !== 'idle'}
        />
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Mood watch</Text>
          <Text style={styles.infoValue}>{state.riskLabel}</Text>
          <Text style={styles.infoMeta}>Score {state.lonelinessScore.toFixed(2)}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Need help?</Text>
          <Pressable onPress={() => dispatch({ type: 'SET_SCREEN', screen: 'caregiver' })}>
            <Text style={styles.infoLink}>Call caregiver setup</Text>
          </Pressable>
        </View>
      </View>

      <ReminderSummaryCard reminders={state.reminders} />

      <View style={styles.responseCard}>
        <Text style={styles.responseTitle}>Latest conversation</Text>
        <Text style={styles.responseLabel}>You said</Text>
        <Text style={styles.responseText}>{state.currentTranscript || 'Nothing yet.'}</Text>
        <Text style={styles.responseLabel}>Companion said</Text>
        <Text style={styles.responseText}>
          {state.latestResponse || 'I am here whenever you want to talk.'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg
  },
  header: {
    gap: theme.spacing.sm
  },
  greeting: {
    fontSize: 34,
    fontWeight: '800',
    color: theme.colors.text
  },
  heroCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.colors.text
  },
  heroBody: {
    fontSize: 20,
    lineHeight: 28,
    color: theme.colors.textMuted
  },
  infoRow: {
    flexDirection: 'row',
    gap: theme.spacing.md
  },
  infoCard: {
    flex: 1,
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: 8
  },
  infoTitle: {
    fontSize: 18,
    color: theme.colors.textMuted,
    fontWeight: '600'
  },
  infoValue: {
    fontSize: 28,
    color: theme.colors.text,
    fontWeight: '800'
  },
  infoMeta: {
    fontSize: 16,
    color: theme.colors.textMuted
  },
  infoLink: {
    fontSize: 20,
    color: theme.colors.primary,
    fontWeight: '700'
  },
  responseCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: 10,
    borderWidth: 1,
    borderColor: theme.colors.border
  },
  responseTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text
  },
  responseLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textMuted
  },
  responseText: {
    fontSize: 20,
    lineHeight: 28,
    color: theme.colors.text
  }
});
