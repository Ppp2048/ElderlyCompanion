import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppState } from '../state/AppProvider';
import { theme } from '../theme';

export function CaregiverSetupScreen() {
  const { state, dispatch } = useAppState();
  const [name, setName] = useState(state.profile.caregiverName || '');
  const [phone, setPhone] = useState(state.profile.caregiverPhone || '');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Caregiver setup</Text>
      <Text style={styles.description}>
        Add a trusted person so the app can alert them if you need help.
      </Text>
      <TextInput placeholder="Caregiver name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Phone number" value={phone} onChangeText={setPhone} style={styles.input} />
      <Pressable
        style={styles.saveButton}
        onPress={() => dispatch({ type: 'SAVE_CAREGIVER', caregiverName: name, caregiverPhone: phone })}
      >
        <Text style={styles.saveText}>Save caregiver</Text>
      </Pressable>
      <Pressable onPress={() => dispatch({ type: 'SET_SCREEN', screen: 'home' })}>
        <Text style={styles.link}>Back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.text
  },
  description: {
    fontSize: 20,
    color: theme.colors.textMuted,
    lineHeight: 28
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 18,
    fontSize: 22
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.pill,
    paddingVertical: 18,
    alignItems: 'center'
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700'
  },
  link: {
    fontSize: 20,
    color: theme.colors.primary,
    textAlign: 'center'
  }
});
