import type { VoiceProvider, VoiceResponseContext } from './VoiceProvider.js';

export class MockVoiceProvider implements VoiceProvider {
  async generateResponse(context: VoiceResponseContext) {
    if (context.distressDetected) {
      return {
        text: `I am here with you, ${context.userName}. Are you safe right now? If you need urgent help, please call emergency services or a trusted caregiver immediately.`
      };
    }

    if (context.riskLabel === 'HIGH') {
      return {
        text: `I wanted to check in with you, ${context.userName}. You matter, and I am here to listen. How are you feeling right now?`
      };
    }

    return {
      text: `It is good to hear from you, ${context.userName}. ${context.summary || 'Tell me how your day is going.'}`
    };
  }
}
