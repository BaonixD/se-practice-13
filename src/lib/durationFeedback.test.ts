import { describe, expect, it } from 'vitest';
import { checkAvailability } from './checkAvailability';
import type { Room } from './types';

function makeRoom(): Room {
  return {
    id: 'duration-feedback-test',
    name: 'Fictional Room',
    blocked: false,
    bookings: [{ start: 600, end: 660, label: '10:00–11:00' }],
  };
}

describe('Practice 13: duration feedback regression', () => {
  it('rejects 121 minutes with actionable feedback and preserves bookings', () => {
    const room = makeRoom();
    const original = structuredClone(room);

    const result = checkAvailability(room, 720, 841, 540);

    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toEqual([
      'Requested duration: 121 minutes. Maximum allowed: 120 minutes. Shorten the interval and try again.',
    ]);
    expect(room).toEqual(original);
  });

  it('still accepts the 120-minute boundary without changing bookings', () => {
    const room = makeRoom();
    const original = structuredClone(room);

    const result = checkAvailability(room, 720, 840, 540);

    expect(result.decision).toBe('available');
    expect(result.reasons).toEqual([]);
    expect(room).toEqual(original);
  });
});
