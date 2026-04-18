import type { ConversationLog, Reminder, UserProfile } from '@elderly-companion/shared/types';
import { postJson } from '../api/apiClient';
import type { VoiceProvider } from '../voice/types';

export interface ConversationEngineResponse {
  transcript: string;
  responseText: string;
  lonelinessScore: number;
  riskLabel: 'LOW' | 'MEDIUM' | 'HIGH';
  reminders: Reminder[];
  profile: UserProfile;
  conversationLog: ConversationLog;
}

export class ConversationEngine {
  constructor(private readonly voiceProvider: VoiceProvider) {}

  async beginTurn() {
    await this.voiceProvider.startListening();
  }

  async completeTurn(profile: UserProfile): Promise<ConversationEngineResponse> {
    const transcript = await this.voiceProvider.stopListening();
    const result = await postJson<ConversationEngineResponse>('/api/conversation/respond', {
      userId: profile.id,
      transcript
    });
    await this.voiceProvider.speak(result.responseText);
    return result;
  }
}
