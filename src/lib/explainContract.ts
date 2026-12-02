import type { ExplainFacts, ExplainResponse, ReasonCode } from './explainTypes';
import { minutesToLabel, parseMinutes } from './time';

export const MAX_INPUT_LENGTH = 16;
export const MAX_EXPLANATION_LENGTH = 180;

export function parseExplanationTime(text: string): number | null {
  if (text.length > MAX_INPUT_LENGTH) return null;
  const value = parseMinutes(text);
  return value !== null && Number.isSafeInteger(value) ? value : null;
}

const FALLBACK_EXPLANATIONS: Record<ReasonCode, string> = {
  available: 'The room is free for the requested time.',
  invalid_interval: 'The requested interval is invalid.',
  past_time: 'The start time is not after the current time.',
  too_long: 'The requested interval exceeds the 120-minute maximum.',
  blocked: 'The room is blocked and cannot be booked.',
  overlap: 'The requested time overlaps an existing booking.',
};

export function fallbackExplanation(facts: ExplainFacts): ExplainResponse {
  return {
    explanation: FALLBACK_EXPLANATIONS[facts.reasonCode],
    source: 'fallback',
    reasonCode: facts.reasonCode,
    isAvailable: facts.isAvailable,
  };
}

export function buildMockExplanation(facts: ExplainFacts): string {
  const timeLabel = `${minutesToLabel(facts.start)}–${minutesToLabel(facts.end)}`;
  switch (facts.reasonCode) {
    case 'available':
      return `${facts.roomLabel} is available from ${timeLabel}. No existing booking conflicts with this interval.`;
    case 'invalid_interval':
      return 'The interval is invalid. Check the time order and day bounds.';
    case 'past_time':
      return `${facts.roomLabel} cannot be booked from ${timeLabel} because the start time is not after the current time.`;
    case 'too_long':
      return `${facts.roomLabel} cannot be booked from ${timeLabel} because the interval exceeds 120 minutes.`;
    case 'blocked':
      return `${facts.roomLabel} is blocked and cannot be booked at ${timeLabel}.`;
    case 'overlap':
      return `${facts.roomLabel} is not available from ${timeLabel} because it overlaps an existing booking.`;
    default:
      return fallbackExplanation(facts).explanation;
  }
}

export function isMatchingResponse(value: unknown, facts: ExplainFacts): value is ExplainResponse {
  if (typeof value !== 'object' || value === null) return false;
  const response = value as Record<string, unknown>;
  if (Object.keys(response).length !== 4 ||
      response.isAvailable !== facts.isAvailable || response.reasonCode !== facts.reasonCode) return false;
  return (response.source === 'mock' && response.explanation === buildMockExplanation(facts)) ||
    (response.source === 'fallback' && response.explanation === fallbackExplanation(facts).explanation);
}
