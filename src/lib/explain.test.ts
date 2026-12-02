import { describe, expect, it, vi } from 'vitest';
import { buildMockExplanation, fallbackExplanation, isMatchingResponse, parseExplanationTime } from './explainContract';
import { explainAvailability, mockAdapter } from './mockAdapter';
import { evaluateExplanation } from './reasonCode';
import { CURRENT_TIME, ROOMS } from './sampleData';
import { DEFAULT_SYSTEM_INSTRUCTION } from './systemInstructions';

describe('Practice 11 explanation', () => {
  it.each([
    [0, 660, 720, true, 'available'],
    [0, 630, 690, false, 'overlap'],
    [1, 660, 720, false, 'blocked'],
    [0, 720, 660, false, 'invalid_interval'],
    [0, 510, 570, false, 'past_time'],
    [0, 660, 781, false, 'too_long'],
    [0, 500, 650, false, 'past_time'],
  ] as const)('room %i %i–%i keeps the decision %s and reason %s', async (index, start, end, available, reasonCode) => {
    const room = ROOMS[index];
    const original = JSON.stringify(room);
    const { result, facts } = evaluateExplanation(room, start, end, CURRENT_TIME);
    const adapter = vi.fn(mockAdapter('none'));
    const response = await explainAvailability(facts, adapter);
    expect(result.decision === 'available').toBe(available);
    expect(response).toEqual({ source: 'mock', explanation: buildMockExplanation(facts), reasonCode, isAvailable: available });
    expect(adapter).toHaveBeenCalledWith({
      system: DEFAULT_SYSTEM_INSTRUCTION,
      facts: { roomLabel: room.name, start, end, reasonCode, isAvailable: available },
      approvedExplanation: response.explanation,
    }, expect.any(AbortSignal));
    expect(JSON.stringify(room)).toBe(original);
  });

  const { facts } = evaluateExplanation(ROOMS[0], 630, 690, CURRENT_TIME);

  it.each(['error', 'missing_key', 'invalid_shape', 'too_long', 'contradictory'] as const)(
    'uses grounded fallback on %s',
    async (mode) => expect(await explainAvailability(facts, mockAdapter(mode))).toEqual(fallbackExplanation(facts))
  );

  it('waits for the deadline, aborts the adapter and responds with fallback', async () => {
    vi.useFakeTimers();
    try {
      const adapter = vi.fn(mockAdapter('timeout'));
      const explained = vi.fn();
      const pending = explainAvailability(facts, adapter, 60).then(explained);
      await vi.advanceTimersByTimeAsync(59);
      expect(explained).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      await pending;
      expect(explained).toHaveBeenCalledWith(fallbackExplanation(facts));
      expect(adapter.mock.calls[0][1].aborted).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([
    { explanation: 'The room is unavailable because the building is closed.' },
    { explanation: 'The room is unavailable. One sentence. Another sentence.' },
    { explanation: '', extra: true },
  ])('rejects unsupported adapter output %j while keeping the result', async (output) => {
    expect(await explainAvailability(facts, vi.fn().mockResolvedValue(output))).toEqual(fallbackExplanation(facts));
  });

  it('rejects even matching decision metadata when response text is contradictory', () => {
    expect(isMatchingResponse({
      source: 'mock', isAvailable: false, reasonCode: 'overlap', explanation: 'Room A is available.',
    }, facts)).toBe(false);
  });

  it.each(['', ' ', '10:30', '1.5', '0'.repeat(14) + '660', '0'.repeat(17), '9999999999999999'])(
    'rejects raw invalid field text %j', (value) => expect(parseExplanationTime(value)).toBeNull()
  );
});
