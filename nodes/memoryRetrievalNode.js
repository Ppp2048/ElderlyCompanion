const memoryService = require('../services/memoryService');
const config = require('../config/default');

/**
 * Node 1: Memory Retrieval
 * Input: { userId }
 * Output: { pastConversations, userProfile, lastInteractionTimestamp, stats, longTermNotes, reminders }
 */
function execute({ userId }) {
  const memory = memoryService.getMemory(userId);
  const recent = memory.conversations.slice(-config.memory.shortTermWindow);
  return {
    pastConversations: recent,
    userProfile: memory.profile,
    lastInteractionTimestamp: memory.stats.lastInteraction,
    interactionFrequency: memory.stats.interactionTimestamps.length,
    stats: memory.stats,
    longTermNotes: memory.longTermNotes,
    reminders: memory.reminders
  };
}

module.exports = { execute };
