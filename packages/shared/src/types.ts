export type RiskLabel = 'LOW' | 'MEDIUM' | 'HIGH';
export type ReminderType = 'medication' | 'wellbeing' | 'hydration';
export type SyncActionType = 'UPSERT_PROFILE' | 'LOG_CONVERSATION' | 'ACK_REMINDER' | 'CREATE_REMINDER';

export interface UserProfile {
  id: string;
  name: string;
  preferredTimesToTalk: string[];
  caregiverName?: string;
  caregiverPhone?: string;
  notes: string[];
}

export interface Reminder {
  id: string;
  type: ReminderType;
  label: string;
  scheduledFor: string;
  acknowledgedAt?: string;
  createdAt: string;
}

export interface ConversationLog {
  id: string;
  userId: string;
  transcript: string;
  response: string;
  sentimentScore: number;
  createdAt: string;
  distressDetected: boolean;
}

export interface LonelinessSignals {
  hoursSinceLastInteraction: number;
  frequencyDropRatio: number;
  negativeSentimentRatio: number;
  missedReminderRatio: number;
  shortResponseRatio: number;
  disengagementRatio: number;
}

export interface LonelinessResult {
  score: number;
  riskLabel: RiskLabel;
  signals: LonelinessSignals;
}

export interface DistressResult {
  detected: boolean;
  matchedKeywords: string[];
  urgency: 'NONE' | 'WATCH' | 'URGENT';
}

export interface OfflineQueueItem<TPayload = unknown> {
  id: string;
  type: SyncActionType;
  payload: TPayload;
  createdAt: string;
  retryCount: number;
  lastAttemptAt?: string;
}
