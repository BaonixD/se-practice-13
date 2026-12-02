import type { CheckResult, IntervalInput, ReasonCode, Room } from './types';
import { DAY_BOUND, minutesToLabel } from './time';

const MAX_DURATION = 120;

// Two intervals [aStart, aEnd) and [bStart, bEnd) overlap iff they share a
// non-zero-length span. Touching endpoints (aEnd === bStart) are allowed.
function intervalsOverlap(a: IntervalInput, b: IntervalInput): boolean {
  return a.start < b.end && b.start < a.end;
}

export function checkAvailability(
  room: Room,
  start: number,
  end: number,
  currentTime: number
): CheckResult {
  const { result } = evaluateAvailability(room, start, end, currentTime);
  return result;
}

export function evaluateAvailability(room: Room, start: number, end: number, currentTime: number): {
  result: CheckResult;
  reasonCode: ReasonCode;
} {
  const reasons: string[] = [];
  const warnings: string[] = [];
  let firstReason: ReasonCode | undefined;
  const addReason = (code: ReasonCode, message: string) => {
    firstReason ??= code;
    reasons.push(message);
  };

  // AC1: 0 <= start < end <= 1440 and start strictly after current time.
  if (start < 0 || end > DAY_BOUND || start >= end) {
    addReason('invalid_interval',
      'Invalid interval. Enter a start that is earlier than end, within 00:00–24:00 (0–1440 minutes).'
    );
  }
  if (start <= currentTime) {
    addReason('past_time',
      `Start time must be strictly after the current time (${currentTime} min / ${minutesToLabel(currentTime)}).`
    );
  }

  // AC2: Reject an interval longer than 120 minutes.
  if (end - start > MAX_DURATION) {
    addReason('too_long',
      `Requested duration: ${end - start} minutes. Maximum allowed: ${MAX_DURATION} minutes. Shorten the interval and try again.`
    );
  }

  // AC3: Reject when the selected room is blocked.
  if (room.blocked) {
    addReason('blocked', `${room.name} is currently blocked and cannot be booked.`);
  }

  // AC4: Reject overlapping an existing booking (touching endpoints allowed).
  if (start < end && start >= 0 && end <= DAY_BOUND) {
    const overlap = room.bookings.find((b) => intervalsOverlap({ start, end }, b));
    if (overlap) {
      addReason('overlap',
        `Overlaps an existing booking (${overlap.label}). Touching endpoints are allowed.`
      );
    }
  }

  const decision = reasons.length === 0 ? 'available' : 'unavailable';
  return { result: { decision, reasons, warnings }, reasonCode: firstReason ?? 'available' };
}
