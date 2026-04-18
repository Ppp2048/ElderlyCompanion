const memoryService = require('../services/memoryService');
const { analyzeSentiment, computeEngagement } = require('../services/sentimentService');

/**
 * Node 7: Conversation Logging
 * Stores transcript, sentiment, engagement metrics
 */
function execute({ userId, userMessage, aiResponse, timestamp }) {
  const sentiment = analyzeSentiment(userMessage);
  const engagement = computeEngagement(userMessage);
  const ts = timestamp || new Date().toISOString();

  const conversation = {
    timestamp: ts,
    userMessage: userMessage || '',
    aiResponse: aiResponse || '',
    sentiment: sentiment.score,
    sentimentLabel: sentiment.label,
    engagement,
    proactive: !userMessage
  };

  memoryService.addConversation(userId, conversation);

  // Extract long-term notes from conversation
  extractNotes(userId, userMessage);

  return {
    logged: true,
    sentiment,
    engagement,
    timestamp: ts
  };
}

function extractNotes(userId, text) {
  if (!text) return;
  const lower = text.toLowerCase();

  // Extract mentions of people
  const namePatterns = [
    /my (daughter|son|granddaughter|grandson|wife|husband|friend|neighbor|doctor|nurse)\s+(?:named?\s+)?(\w+)/i,
    /(\w+)\s+is my (daughter|son|granddaughter|grandson|wife|husband|friend)/i
  ];
  namePatterns.forEach(pat => {
    const m = text.match(pat);
    if (m) memoryService.addLongTermNote(userId, `User mentioned their ${m[1]}: ${m[2]}`);
  });

  // Extract preferences
  if (lower.includes('i like') || lower.includes('i love') || lower.includes('i enjoy')) {
    memoryService.addLongTermNote(userId, `User preference: "${text.substring(0, 100)}"`);
  }

  // Extract health mentions
  const healthWords = ['dizzy', 'headache', 'blood pressure', 'sugar', 'diabetes', 'arthritis', 'surgery', 'hospital'];
  healthWords.forEach(hw => {
    if (lower.includes(hw)) {
      memoryService.addLongTermNote(userId, `Health mention: "${text.substring(0, 100)}" (keyword: ${hw})`);
    }
  });
}

module.exports = { execute };
