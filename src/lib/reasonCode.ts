import { evaluateAvailability } from './checkAvailability';
import type { ExplainFacts } from './explainTypes';
import type { Room } from './types';

export function evaluateExplanation(room: Room, start: number, end: number, clock: number) {
  const { result, reasonCode } = evaluateAvailability(room, start, end, clock);
  const facts: ExplainFacts = {
    roomLabel: room.name,
    start,
    end,
    isAvailable: result.decision === 'available',
    reasonCode,
  };
  return { result, facts };
}
