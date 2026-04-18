import { LONELINESS_WEIGHTS, NEGATIVE_PHRASES } from '../config';
import type { LonelinessResult, LonelinessSignals, RiskLabel } from '../types';

export interface LonelinessInputs {
  hoursSinceLastInteraction: number;
  historicalInteractionCount: number;
  recentInteractionCount: number;
  negativeTranscriptSamples: string[];
  missedReminders: number;
  totalReminders: number;
  shortResponses: number;
  totalResponses: number;
  disengagementMarkers: number;
}

export function calculateLonelinessScore(input: LonelinessInputs): LonelinessResult {
  const negativeMatches = input.negativeTranscriptSamples.filter((sample) =>
    NEGATIVE_PHRASES.some((phrase) => sample.toLowerCase().includes(phrase))
  ).length;

  const signals: LonelinessSignals = {
    hoursSinceLastInteraction: clamp01(input.hoursSinceLastInteraction / 72),
    frequencyDropRatio: clamp01(
      input.historicalInteractionCount === 0
        ? 0
        : 1 - input.recentInteractionCount / input.historicalInteractionCount
    ),
    negativeSentimentRatio: clamp01(
      input.negativeTranscriptSamples.length === 0
        ? 0
        : negativeMatches / input.negativeTranscriptSamples.length
    ),
    missedReminderRatio: clamp01(
      input.totalReminders === 0 ? 0 : input.missedReminders / input.totalReminders
    ),
    shortResponseRatio: clamp01(
      input.totalResponses === 0 ? 0 : input.shortResponses / input.totalResponses
    ),
    disengagementRatio: clamp01(input.disengagementMarkers / 5)
  };

  const score = round2(
    signals.hoursSinceLastInteraction * LONELINESS_WEIGHTS.timeSinceLastInteraction +
      signals.frequencyDropRatio * LONELINESS_WEIGHTS.frequencyDrop +
      signals.negativeSentimentRatio * LONELINESS_WEIGHTS.negativeSentiment +
      signals.missedReminderRatio * LONELINESS_WEIGHTS.missedReminders +
      signals.shortResponseRatio * LONELINESS_WEIGHTS.shortResponses +
      signals.disengagementRatio * LONELINESS_WEIGHTS.disengagementMarkers
  );

  const riskLabel: RiskLabel = score >= 0.7 ? 'HIGH' : score >= 0.35 ? 'MEDIUM' : 'LOW';

  return { score, riskLabel, signals };
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}
