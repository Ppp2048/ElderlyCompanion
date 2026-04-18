require('dotenv').config();

module.exports = {
  server: { port: process.env.PORT || 3000 },
  jwt: {
    secret: process.env.JWT_SECRET || 'elderly-companion-secret-dev-key',
    expiresIn: '7d'
  },
  elevenLabs: {
    agentApi: process.env.ELEVENLABS_AGENT_API || '',
    enabled: !!process.env.ELEVENLABS_AGENT_API && process.env.ELEVENLABS_AGENT_API !== '<ADD_YOUR_AGENT_API_HERE>'
  },
  loneliness: {
    weights: {
      timeSinceLastInteraction: 0.30,
      frequencyDrop: 0.20,
      shorterResponses: 0.15,
      negativePhrases: 0.15,
      missedReminders: 0.10,
      sentimentTrend: 0.10
    },
    thresholds: { low: 0.3, medium: 0.7 },
    silenceHoursWarning: 12,
    silenceHoursCritical: 24,
    highRiskEscalationScore: 0.85
  },
  escalation: {
    distressKeywords: [
      'help','pain','hurt','fell','fall','emergency',
      "can't breathe",'breathing','chest','dizzy','faint',
      'bleed','bleeding','broken','accident','ambulance',
      "can't move",'unconscious','dying','die'
    ],
    maxPromptsBeforeEscalation: 3,
    persistentHighRiskChecks: 2
  },
  negativePhrases: [
    'alone','lonely','no one','nobody','tired','sad',
    'depressed','hopeless','worthless','forgotten',
    'nobody calls','nobody visits','miss','lost',
    "don't care",'give up','bored','useless'
  ],
  memory: { shortTermWindow: 10, dataDir: './memory/data' },
  proactive: {
    checkIntervalHours: 4,
    frequencyAnalysisTime: '0 9 * * *',
    defaultReminderRetries: 3,
    mediumRiskDelayMinutes: 60,
    inactivityDaysTrigger: 2
  },
  voice: { rate: 0.85, pitch: 1.0, volume: 1.0, preferredVoice: 'female' }
};
