import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppState } from '../state/AppProvider';
import { theme } from '../theme';

export function OnboardingScreen() {
  const { dispatch } = useAppState();
  const [name, setName] = useState('');
  const [preferredTime, setPreferredTime] = useState('09:00');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>Welcome</Text>
      <Text style={styles.title}>Your voice companion is here to help.</Text>
      <Text style={styles.description}>
        We will keep this simple. You can talk, hear reminders, and reach help quickly.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>What should I call you?</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Your name" style={styles.input} />
        <Text style={styles.label}>When do you like to talk?</Text>
        <TextInput value={preferredTime} onChangeText={setPreferredTime} placeholder="09:00" style={styles.input} />
        <Text style={styles.permissions}>
          The app will ask for microphone and notification permission on your phone.
        </Text>
        <Pressable
          style={styles.button}
          onPress={() =>
            dispatch({
              type: 'COMPLETE_ONBOARDING',
              profile: {
                id: 'local-user',
                name: name || 'Friend',
                preferredTimesToTalk: [preferredTime || '09:00'],
                notes: []
              }
            })
          }
        >
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg
  },
  eyebrow: {
    fontSize: 20,
    color: theme.colors.primary,
    fontWeight: '700'
  },
  title: {
    fontSize: 34,
    lineHeight: 42,
    color: theme.colors.text,
    fontWeight: '800'
  },
  description: {
    fontSize: 20,
    lineHeight: 28,
    color: theme.colors.textMuted
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md
  },
  label: {
    fontSize: 22,
    fontWeight: '600',
    color: theme.colors.text
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    backgroundColor: '#FAFCFB',
    paddingHorizontal: 16,
    paddingVertical: 18,
    fontSize: 22
  },
  permissions: {
    fontSize: 18,
    lineHeight: 26,
    color: theme.colors.textMuted
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
    paddingVertical: 18,
    alignItems: 'center'
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700'
  }
});
