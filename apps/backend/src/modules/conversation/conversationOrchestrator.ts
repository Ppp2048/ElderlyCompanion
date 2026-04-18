import { v4 as uuidv4 } from 'uuid';
import { calculateLonelinessScore } from '@elderly-companion/shared/domain/loneliness';
import { detectDistress } from '@elderly-companion/shared/domain/distress';
import type { ConversationLog } from '@elderly-companion/shared/types';
import { MemoryService } from '../memory/memoryService.js';
import { decideOutreach } from '../outreach/outreachService.js';
import { CaregiverEscalationService } from '../escalation/caregiverEscalationService.js';
import type { VoiceProvider } from '../../services/voice/VoiceProvider.js';

export class ConversationOrchestrator {
  constructor(
    private readonly memoryService: MemoryService,
    private readonly voiceProvider: VoiceProvider,
    private readonly escalationService: CaregiverEscalationService
  ) {}

  async respond(userId: string, transcript: string) {
    const session = this.memoryService.getSession(userId);
    const distress = detectDistress(transcript);
    const loneliness = calculateLonelinessScore({
      hoursSinceLastInteraction: 48,
      historicalInteractionCount: Math.max(session.conversations.length, 1),
      recentInteractionCount: Math.max(Math.floor(session.conversations.length / 2), 1),
      negativeTranscriptSamples: [transcript, ...session.conversations.slice(0, 2).map((item) => item.transcript)],
      missedReminders: session.reminders.filter((reminder) => !reminder.acknowledgedAt).length,
      totalReminders: session.reminders.length,
      shortResponses: transcript.trim().split(/\s+/).length <= 4 ? 1 : 0,
      totalResponses: 1,
      disengagementMarkers: transcript.trim().length === 0 ? 3 : 0
    });

    const summary = distress.detected
      ? 'I want to make sure you are safe.'
      : 'I am here with you and ready to listen.';

    const generated = await this.voiceProvider.generateResponse({
      userName: session.profile.name,
      summary,
      transcript,
      riskLabel: loneliness.riskLabel,
      distressDetected: distress.detected
    });

    const conversationLog: ConversationLog = {
      id: uuidv4(),
      userId,
      transcript,
      response: generated.text,
      sentimentScore: distress.detected ? -0.8 : loneliness.score > 0.5 ? -0.3 : 0.2,
      createdAt: new Date().toISOString(),
      distressDetected: distress.detected
    };

    session.conversations = [conversationLog, ...session.conversations].slice(0, 50);
    this.memoryService.saveSession(session);

    const escalation = await this.escalationService.escalateIfNeeded({
      caregiverName: session.profile.caregiverName,
      caregiverPhone: session.profile.caregiverPhone,
      distressDetected: distress.detected,
      riskLabel: loneliness.riskLabel
    });

    return {
      transcript,
      responseText: generated.text,
      lonelinessScore: loneliness.score,
      riskLabel: loneliness.riskLabel,
      reminders: session.reminders,
      profile: session.profile,
      conversationLog,
      distress,
      outreach: decideOutreach(loneliness.riskLabel),
      escalation
    };
  }
}
