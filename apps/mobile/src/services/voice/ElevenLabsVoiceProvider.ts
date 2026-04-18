import type { VoiceProvider } from './types';

export class ElevenLabsVoiceProvider implements VoiceProvider {
  async startListening(): Promise<void> {
    // TODO: connect a real STT microphone provider.
  }

  async stopListening(): Promise<string> {
    // TODO: return a real transcript from streaming or batch STT.
    return '';
  }

  async speak(_text: string): Promise<void> {
    // TODO: connect ElevenLabs generated audio playback here.
  }
}
