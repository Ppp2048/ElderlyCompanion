import type { ConversationLog, Reminder, UserProfile } from '@elderly-companion/shared/types';

export type ConversationStatus = 'idle' | 'listening' | 'thinking' | 'speaking' | 'offline';
export type MobileScreen = 'home' | 'caregiver';

export interface MobileSessionState {
  onboardingCompleted: boolean;
  currentScreen: MobileScreen;
  status: ConversationStatus;
  profile: UserProfile;
  reminders: Reminder[];
  conversations: ConversationLog[];
  currentTranscript: string;
  latestResponse: string;
  riskLabel: 'LOW' | 'MEDIUM' | 'HIGH';
  lonelinessScore: number;
  networkAvailable: boolean;
}
