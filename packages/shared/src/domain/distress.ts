import { DISTRESS_KEYWORDS } from '../config';
import type { DistressResult } from '../types';

export function detectDistress(transcript: string): DistressResult {
  const normalized = transcript.toLowerCase();
  const matchedKeywords = DISTRESS_KEYWORDS.filter((keyword) => normalized.includes(keyword));

  if (matchedKeywords.length >= 2) {
    return { detected: true, matchedKeywords: [...matchedKeywords], urgency: 'URGENT' };
  }

  if (matchedKeywords.length === 1) {
    return { detected: true, matchedKeywords: [...matchedKeywords], urgency: 'WATCH' };
  }

  return { detected: false, matchedKeywords: [], urgency: 'NONE' };
}
