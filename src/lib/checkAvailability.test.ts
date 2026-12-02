import { describe, expect, it } from 'vitest';
import { checkAvailability } from './checkAvailability';
import type { Room } from './types';

const CURRENT_TIME = 540;

function makeRoom(overrides: Partial<Room> = {}): Room {
  return {
    id: 'room-test',
    name: 'Test Room',
    blocked: false,
    bookings: [{ start: 600, end: 660, label: '10:00–11:00' }],
    ...overrides,
  };
}

describe('checkAvailability: Practice 07 suite', () => {
  it('T01: 660–720 is available when it touches the booking end (AC4)', () => {
    const result = checkAvailability(makeRoom(), 660, 720, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T02: 540–570 is unavailable because start equals now (AC1)', () => {
    const result = checkAvailability(makeRoom(), 540, 570, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T03: 720–720 is unavailable because duration is zero (AC1)', () => {
    const result = checkAvailability(makeRoom(), 720, 720, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T04: 750–720 is unavailable because the interval is reversed (AC1)', () => {
    const result = checkAvailability(makeRoom(), 750, 720, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T05: 1380–1441 is unavailable because end exceeds 1440 (AC1)', () => {
    const result = checkAvailability(makeRoom(), 1380, 1441, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T06: 720–840 is available at exactly 120 minutes (AC2)', () => {
    const result = checkAvailability(makeRoom(), 720, 840, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T07: 720–841 is unavailable at 121 minutes (AC2)', () => {
    const result = checkAvailability(makeRoom(), 720, 841, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T08: 570–600 is available when it touches the booking start (AC4)', () => {
    const result = checkAvailability(makeRoom(), 570, 600, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T09: 630–690 is unavailable on partial overlap (AC4)', () => {
    const result = checkAvailability(makeRoom(), 630, 690, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toContain(
      'Overlaps an existing booking (10:00–11:00). Touching endpoints are allowed.'
    );
  });

  it('T10: 570–690 is unavailable when it contains the booking (AC4)', () => {
    const result = checkAvailability(makeRoom(), 570, 690, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T11: 615–645 is unavailable when inside the booking (AC4)', () => {
    const result = checkAvailability(makeRoom(), 615, 645, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T12: 600–660 is unavailable when identical to the booking (AC4)', () => {
    const result = checkAvailability(makeRoom(), 600, 660, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T13: 660–720 is unavailable when the room is blocked (AC3)', () => {
    const result = checkAvailability(makeRoom({ blocked: true }), 660, 720, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toContain(
      'Test Room is currently blocked and cannot be booked.'
    );
  });

  it('T14: 630–690 is available when the room has no bookings (AC4)', () => {
    const result = checkAvailability(makeRoom({ bookings: [] }), 630, 690, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T15: booking data is unchanged after accepted and rejected calls (AC5)', () => {
    const room = makeRoom({
      bookings: [
        { start: 600, end: 660, label: '10:00–11:00' },
        { start: 780, end: 840, label: '13:00–14:00' },
      ],
    });
    const original = structuredClone(room);

    const accepted = checkAvailability(room, 660, 720, CURRENT_TIME);
    expect(accepted.decision).toBe('available');
    expect(room).toEqual(original);

    const rejected = checkAvailability(room, 630, 690, CURRENT_TIME);
    expect(rejected.decision).toBe('unavailable');
    expect(room).toEqual(original);
  });

  it('T16: 1380–1440 is available as the valid end-of-day boundary (AC1)', () => {
    const result = checkAvailability(makeRoom(), 1380, 1440, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T17: 750–810 is unavailable when it overlaps only the second booking (AC4)', () => {
    const room = makeRoom({
      bookings: [
        { start: 600, end: 660, label: '10:00–11:00' },
        { start: 780, end: 840, label: '13:00–14:00' },
      ],
    });
    const result = checkAvailability(room, 750, 810, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T18: 541–551 is available when start is just after now (AC1)', () => {
    const result = checkAvailability(makeRoom(), 541, 551, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T19: 660–780 is available in a gap touching both bookings at 120 minutes (AC2, AC4)', () => {
    const room = makeRoom({
      bookings: [
        { start: 600, end: 660, label: '10:00–11:00' },
        { start: 780, end: 840, label: '13:00–14:00' },
      ],
    });
    const result = checkAvailability(room, 660, 780, CURRENT_TIME);
    expect(result.decision).toBe('available');
  });

  it('T20: 530–539 is unavailable because the request is in the past (AC1)', () => {
    const result = checkAvailability(makeRoom({ bookings: [] }), 530, 539, CURRENT_TIME);
    expect(result.decision).toBe('unavailable');
  });

  it('T21: rejection reason derives the current-time label from the value (R7)', () => {
    const result = checkAvailability(makeRoom(), 540, 570, 600);
    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toContain(
      'Start time must be strictly after the current time (600 min / 10:00).'
    );
  });
});
