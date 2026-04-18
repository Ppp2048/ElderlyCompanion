const test = require('node:test');
const assert = require('node:assert/strict');

const lonelinessDetectionNode = require('../nodes/lonelinessDetectionNode');
const safetyGuardrailNode = require('../nodes/safetyGuardrailNode');
const outreachDecisionNode = require('../nodes/outreachDecisionNode');

test('loneliness detection raises risk for negative history and missed reminders', () => {
  const result = lonelinessDetectionNode.execute({
    pastConversations: [
      { userMessage: 'I feel alone today', sentiment: -0.8 },
      { userMessage: 'Nobody came to visit me', sentiment: -0.9 },
      { userMessage: 'I am tired and sad', sentiment: -0.7 }
    ],
    lastInteractionTimestamp: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    stats: {
      interactionTimestamps: [
        new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(),
        new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      ]
    },
    reminders: [
      { acknowledged: false, time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
    ]
  });

  assert.equal(result.risk_label, 'HIGH');
  assert.ok(result.loneliness_score >= 0.7);
  assert.ok(result.factors.sentimentTrend > 0);
});

test('outreach decision schedules medium risk check-ins', () => {
  const result = outreachDecisionNode.execute({
    loneliness_score: 0.52,
    risk_label: 'MEDIUM'
  });

  assert.equal(result.action_type, 'SCHEDULE');
  assert.ok(result.schedule_after_minutes >= 1);
});

test('safety guardrail escalates on distress language', () => {
  const result = safetyGuardrailNode.execute({
    tone: 'friendly',
    summary: 'User summary',
    conversation_goal: 'casual talk',
    user_input: 'I fell and I am in pain',
    user_name: 'Sam',
    action_type: 'INITIATE_CALL',
    risk_label: 'HIGH',
    loneliness_score: 0.9,
    is_proactive: false
  });

  assert.equal(result.requires_escalation, true);
  assert.equal(result.safe_context.tone, 'urgent-calm');
  assert.match(result.safe_context.conversation_goal, /immediate safety/i);
});
