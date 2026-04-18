const config = require('../config/default');

const POSITIVE_WORDS = [
  'happy','good','great','wonderful','love','nice','thank','thanks',
  'fine','well','better','enjoy','glad','pleased','cheerful','blessed',
  'grateful','amazing','beautiful','lovely','delightful','excellent'
];
const NEGATIVE_WORDS = [
  ...config.negativePhrases,
  'bad','terrible','awful','hate','angry','scared','worry','worried',
  'pain','sick','ill','hurts','crying','cry'
];

function analyzeSentiment(text) {
  if (!text) return { score: 0, label: 'neutral' };
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let pos = 0, neg = 0;
  words.forEach(w => {
    if (POSITIVE_WORDS.includes(w)) pos++;
    if (NEGATIVE_WORDS.includes(w)) neg++;
  });
  // Also check multi-word phrases
  config.negativePhrases.forEach(phrase => {
    if (lower.includes(phrase)) neg += 2;
  });
  const total = pos + neg || 1;
  const score = (pos - neg) / Math.max(total, 3);
  const clamped = Math.max(-1, Math.min(1, score));
  let label = 'neutral';
  if (clamped > 0.2) label = 'positive';
  else if (clamped < -0.2) label = 'negative';
  return { score: Math.round(clamped * 100) / 100, label };
}

function detectDistress(text) {
  if (!text) return { isDistress: false, keywords: [] };
  const lower = text.toLowerCase();
  const found = config.escalation.distressKeywords.filter(kw => lower.includes(kw));
  return { isDistress: found.length > 0, keywords: found };
}

function computeEngagement(text) {
  if (!text) return { length: 0, wordCount: 0, questionAsked: false };
  return {
    length: text.length,
    wordCount: text.split(/\s+/).length,
    questionAsked: text.includes('?')
  };
}

module.exports = { analyzeSentiment, detectDistress, computeEngagement };
