import type { VoiceProvider, VoiceResponseContext } from './VoiceProvider.js';

export class ElevenLabsVoiceProvider implements VoiceProvider {
  constructor(private readonly apiUrl: string) {}

  async generateResponse(_context: VoiceResponseContext) {
    // TODO: connect the real ElevenLabs custom agent API here.
    return {
      text: `TODO: connect ElevenLabs custom agent at ${this.apiUrl}`
    };
  }
}
