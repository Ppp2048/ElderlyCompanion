import * as Speech from 'expo-speech';
import type { VoiceProvider } from './types';

export class MockVoiceProvider implements VoiceProvider {
  private transcript = '';

  async startListening() {
    this.transcript = '';
  }

  async stopListening() {
    return this.transcript || 'Hello, I wanted to talk today.';
  }

  async speak(text: string) {
    await new Promise<void>((resolve) => {
      Speech.speak(text, {
        rate: 0.82,
        pitch: 1,
        onDone: () => resolve()
      });
    });
  }
}
