const { detectDistress } = require('../services/sentimentService');

/**
 * Node 5: Safety Guardrail
 * Ensures no medical diagnosis, no harmful content, flags distress
 */
function execute({ tone, summary, conversation_goal, user_input, user_name, action_type, risk_label, loneliness_score, is_proactive }) {
  const distressCheck = detectDistress(user_input);

  const safetyInstructions = [
    'Never provide a medical diagnosis or prescribe treatment.',
    'Never suggest changing, skipping, or stopping medication.',
    'Use short, calm, reassuring sentences.',
    'Confirm important statements with the user before taking action.',
    'If distress or danger is mentioned, ask one or two clear safety questions and prepare escalation.'
  ];

  let safeGoal = conversation_goal;
  let safeTone = tone;
  let escalationReason = null;

  if (distressCheck.isDistress) {
    safeGoal = 'check immediate safety and confirm emergency details';
    safeTone = 'urgent-calm';
    escalationReason = 'distress_detected';
  }

  return {
    safe_context: {
      tone: safeTone,
      summary,
      conversation_goal: safeGoal,
      user_input,
      user_name,
      action_type,
      risk_label,
      loneliness_score,
      is_proactive,
      safety_instructions: safetyInstructions,
      response_rules: distressCheck.isDistress
        ? [
            'Acknowledge concern immediately.',
            'Ask if the user is safe right now.',
            'Ask one direct follow-up about pain, breathing, or falling if relevant.'
          ]
        : [
            'Be warm and conversational.',
            'Keep the exchange simple and easy to follow.'
          ]
    },
    requires_escalation: distressCheck.isDistress,
    distress_keywords: distressCheck.keywords,
    escalation_reason: escalationReason
  };
}

module.exports = { execute };
