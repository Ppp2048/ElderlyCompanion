const config = require('../config/default');

/**
 * Node 6: ElevenLabs Agent Invocation
 * Calls ElevenLabs agent API or falls back to simulated responses
 */
async function execute({ safe_context }) {
  if (config.elevenLabs.enabled) {
    return callElevenLabs(safe_context);
  }

  return simulateResponse(safe_context);
}

async function callElevenLabs(context) {
  try {
    const response = await fetch(config.elevenLabs.agentApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        context_summary: context.summary,
        tone: context.tone,
        conversation_goal: context.conversation_goal,
        user_input: context.user_input,
        action_type: context.action_type,
        risk_label: context.risk_label,
        loneliness_score: context.loneliness_score,
        is_proactive: context.is_proactive,
        safety_instructions: context.safety_instructions,
        response_rules: context.response_rules,
        voice_preferences: {
          rate: config.voice.rate,
          pitch: config.voice.pitch,
          volume: config.voice.volume,
          preferred_voice: config.voice.preferredVoice
        }
      })
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs returned ${response.status}`);
    }

    const data = await response.json();
    return {
      transcript: data.transcript || data.response || '',
      voice_response_url: data.audio_url || null,
      source: 'elevenlabs'
    };
  } catch (err) {
    console.error('ElevenLabs API error, falling back to simulation:', err.message);
    return simulateResponse(context);
  }
}

function simulateResponse(context) {
  const { conversation_goal, user_input, user_name, is_proactive } = context;
  const name = user_name || 'friend';
  const input = (user_input || '').toLowerCase().trim();

  if (conversation_goal.includes('immediate safety')) {
    const urgent = [
      `I am here with you, ${name}. Are you safe right now? Please tell me if you are in pain or having trouble breathing.`,
      `${name}, I am concerned. Can you tell me if you have fallen, if you are hurt, or if you need urgent help right now?`,
      `Please stay with me, ${name}. I want to make sure you are safe. Are you able to speak comfortably right now?`
    ];
    return pick(urgent);
  }

  if (!input && isProactive) {
    const proactive = [
      `I was just checking in, ${name}. How are you feeling today?`,
      `I wanted to spend a little time with you, ${name}. How has your day been going?`,
      `I was thinking about you, ${name}. Would you like to chat for a moment?`
    ];
    return pick(proactive);
  }

  if (!input || /^(hi|hello|hey|good\s*(morning|afternoon|evening))$/.test(input)) {
    const greetings = [
      `Hello ${name}. It is lovely to hear from you. How are you feeling today?`,
      `Hi ${name}. I am glad we are talking. What has your day been like so far?`,
      `Hello ${name}. I am here with you. What would you like to talk about today?`
    ];
    return pick(greetings);
  }

  if (conversation_goal === 'support reminders') {
    const reminderHelp = [
      `Of course, ${name}. I can help you stay on track. Tell me what reminder you need and when you want it.`,
      `That sounds important, ${name}. Let us make sure you do not miss it. What time should I remind you?`
    ];
    return pick(reminderHelp);
  }

  if (conversation_goal === 'provide emotional support' || /(sad|lonely|alone|tired|nobody|no one|bored)/.test(input)) {
    const comforting = [
      `I am sorry you are feeling that way, ${name}. I am here with you, and we can take this one step at a time.`,
      `That sounds hard, ${name}. You do not have to sit with that feeling alone. Would you like to talk about what is weighing on you?`,
      `I hear you, ${name}. Thank you for telling me. I am here to listen and keep you company.`
    ];
    return pick(comforting);
  }

  if (/(good|happy|great|wonderful|fine|well)/.test(input)) {
    const positive = [
      `That is lovely to hear, ${name}. What has been the nicest part of your day?`,
      `I am happy to hear that, ${name}. Tell me more about what is going well today.`,
      `That is wonderful, ${name}. I would love to hear more.`
    ];
    return pick(positive);
  }

  const defaults = [
    `Thank you for sharing that with me, ${name}. Tell me a little more.`,
    `I am listening, ${name}. What else would you like to talk about?`,
    `I appreciate hearing from you, ${name}. How have things been for you lately?`
  ];
  return pick(defaults);
}

function pick(options) {
  return {
    transcript: options[Math.floor(Math.random() * options.length)],
    voice_response_url: null,
    source: 'simulated'
  };
}

module.exports = { execute };
