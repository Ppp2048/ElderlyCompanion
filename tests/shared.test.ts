import { describe, expect, it } from 'vitest';
import { detectDistress } from '../packages/shared/src/domain/distress';
import { calculateLonelinessScore } from '../packages/shared/src/domain/loneliness';
import { countMissedReminders, summarizeReminders } from '../packages/shared/src/domain/reminders';
import { enqueue, markAttempt, nextRetryDelayMs, removeQueuedItem } from '../packages/shared/src/domain/offlineQueue';

describe('loneliness scoring', () => {
  it('returns high risk when multiple negative signals exist', () => {
    const result = calculateLonelinessScore({
      hoursSinceLastInteraction: 96,
      historicalInteractionCount: 10,
      recentInteractionCount: 2,
      negativeTranscriptSamples: ['I feel alone', 'Nobody called today', 'I am tired'],
      missedReminders: 3,
      totalReminders: 4,
      shortResponses: 4,
      totalResponses: 5,
      disengagementMarkers: 4
    });

    expect(result.riskLabel).toBe('HIGH');
    expect(result.score).toBeGreaterThanOrEqual(0.7);
  });
});

describe('distress detection', () => {
  it('detects urgent distress', () => {
    const result = detectDistress("help I fell and I can't breathe");
    expect(result.detected).toBe(true);
    expect(result.urgency).toBe('URGENT');
  });
});

describe('reminder logic', () => {
  it('counts missed reminders and keeps upcoming reminders', () => {
    const reminders = [
      {
        id: '1',
        type: 'medication' as const,
        label: 'Morning medicine',
        scheduledFor: '2026-04-18T08:00:00.000Z',
        createdAt: '2026-04-17T10:00:00.000Z'
      },
      {
        id: '2',
        type: 'wellbeing' as const,
        label: 'Drink water',
        scheduledFor: '2026-04-18T12:00:00.000Z',
        createdAt: '2026-04-17T10:00:00.000Z'
      }
    ];

    expect(countMissedReminders(reminders, '2026-04-18T10:00:00.000Z')).toBe(1);
    expect(summarizeReminders(reminders, '2026-04-18T10:00:00.000Z').upcoming).toHaveLength(1);
  });
});

describe('offline queue behavior', () => {
  it('enqueues, retries, and removes items', () => {
    const initial = { items: [] as Array<{ id: string; type: 'LOG_CONVERSATION'; payload: { text: string }; createdAt: string; retryCount: number }> };
    const queued = enqueue(initial, {
      id: 'queue-1',
      type: 'LOG_CONVERSATION',
      payload: { text: 'hello' },
      createdAt: '2026-04-18T10:00:00.000Z',
      retryCount: 0
    });

    const retried = markAttempt(queued, 'queue-1', '2026-04-18T10:01:00.000Z');
    const cleaned = removeQueuedItem(retried, 'queue-1');

    expect(queued.items).toHaveLength(1);
    expect(retried.items[0]?.retryCount).toBe(1);
    expect(nextRetryDelayMs(2)).toBe(8_000);
    expect(cleaned.items).toHaveLength(0);
  });
});
