const config = require('../config/default');
const { analyzeSentiment } = require('../services/sentimentService');

/**
 * Node 2: Loneliness Detection
 * Computes a loneliness score (0-1) from multiple signals
 */
function execute({ pastConversations, lastInteractionTimestamp, stats, reminders }) {
  const w = config.loneliness.weights;
  const scores = {};

  // Factor 1: Time since last interaction (0-1)
  const hoursSince = lastInteractionTimestamp
    ? (Date.now() - new Date(lastInteractionTimestamp).getTime()) / 3600000
    : 48; // assume 48h if never interacted
  scores.timeSince = Math.min(1, hoursSince / config.loneliness.silenceHoursCritical);

  // Factor 2: Frequency drop (0-1)
  if (stats.interactionTimestamps && stats.interactionTimestamps.length >= 4) {
    const ts = stats.interactionTimestamps.map(t => new Date(t).getTime());
    const mid = Math.floor(ts.length / 2);
    const recentHalf = ts.slice(mid);
    const olderHalf = ts.slice(0, mid);
    const recentFreq = recentHalf.length / Math.max(1, (recentHalf[recentHalf.length - 1] - recentHalf[0]) / 86400000);
    const olderFreq = olderHalf.length / Math.max(1, (olderHalf[olderHalf.length - 1] - olderHalf[0]) / 86400000);
    scores.frequencyDrop = olderFreq > 0 ? Math.min(1, Math.max(0, 1 - (recentFreq / olderFreq))) : 0;
  } else {
    scores.frequencyDrop = 0.3;
  }

  // Factor 3: Shorter responses (0-1)
  if (pastConversations.length >= 3) {
    const lengths = pastConversations.map(c => (c.userMessage || '').length);
    const recent3 = lengths.slice(-3);
    const avgRecent = recent3.reduce((a, b) => a + b, 0) / 3;
    const avgAll = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    scores.shorterResponses = avgAll > 0 ? Math.min(1, Math.max(0, 1 - (avgRecent / avgAll))) : 0;
  } else {
    scores.shorterResponses = 0;
  }

  // Factor 4: Negative phrases (0-1)
  const recentTexts = pastConversations.slice(-5).map(c => c.userMessage || '').join(' ');
  const negCount = config.negativePhrases.filter(p => recentTexts.toLowerCase().includes(p)).length;
  scores.negativePhrases = Math.min(1, negCount / 5);

  // Factor 5: Missed reminders (0-1)
  if (reminders && reminders.length > 0) {
    const missed = reminders.filter(r => !r.acknowledged && new Date(r.time) < new Date()).length;
    scores.missedReminders = Math.min(1, missed / reminders.length);
  } else {
    scores.missedReminders = 0;
  }

  // Factor 6: Sentiment trend from recent conversation history (0-1)
  const recentSentiments = pastConversations
    .slice(-5)
    .map(c => typeof c.sentiment === 'number' ? c.sentiment : analyzeSentiment(c.userMessage || '').score);

  if (recentSentiments.length > 0) {
    const avgSentiment = recentSentiments.reduce((sum, value) => sum + value, 0) / recentSentiments.length;
    scores.sentimentTrend = Math.min(1, Math.max(0, (avgSentiment * -1 + 1) / 2));
  } else {
    scores.sentimentTrend = 0.25;
  }

  // Weighted sum
  const loneliness_score = Math.round((
    scores.timeSince * w.timeSinceLastInteraction +
    scores.frequencyDrop * w.frequencyDrop +
    scores.shorterResponses * w.shorterResponses +
    scores.negativePhrases * w.negativePhrases +
    scores.missedReminders * w.missedReminders +
    scores.sentimentTrend * w.sentimentTrend
  ) * 100) / 100;

  let risk_label = 'LOW';
  if (loneliness_score >= config.loneliness.thresholds.medium) risk_label = 'HIGH';
  else if (loneliness_score >= config.loneliness.thresholds.low) risk_label = 'MEDIUM';

  return { loneliness_score, risk_label, factors: scores };
}

module.exports = { execute };
