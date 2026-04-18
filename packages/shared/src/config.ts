export const DISTRESS_KEYWORDS = [
  'help',
  'pain',
  'fall',
  'fell',
  "can't breathe",
  'breathing trouble',
  'dizzy',
  'chest pain',
  'emergency'
] as const;

export const NEGATIVE_PHRASES = [
  'alone',
  'lonely',
  'nobody',
  'no one',
  'tired',
  'sad',
  'forgotten',
  'hopeless',
  'bored'
] as const;

export const LONELINESS_WEIGHTS = {
  timeSinceLastInteraction: 0.24,
  frequencyDrop: 0.18,
  negativeSentiment: 0.18,
  missedReminders: 0.14,
  shortResponses: 0.14,
  disengagementMarkers: 0.12
} as const;
