export interface VoiceResponseContext {
  userName: string;
  summary: string;
  transcript: string;
  riskLabel: 'LOW' | 'MEDIUM' | 'HIGH';
  distressDetected: boolean;
}

export interface VoiceProvider {
  generateResponse(context: VoiceResponseContext): Promise<{ text: string; audioUrl?: string }>;
}
