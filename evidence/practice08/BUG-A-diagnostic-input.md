# BUG-A Diagnostic Input

## Acceptance criteria

- AC1: The interval must satisfy 0 <= start < end <= 1440, and start must be strictly after the current time.
- AC2: An interval longer than 120 minutes is rejected.
- AC3: Booking is rejected when the selected room is blocked.
- AC4: Booking is rejected when it overlaps an existing booking. Touching endpoints are allowed.
- AC5: Booking data is unchanged after accepted and rejected calls.

## Function signature

```ts
checkAvailability(room: Room, start: number, end: number, currentTime: number): CheckResult
```

`CheckResult` is `{ decision: 'available' | 'unavailable'; reasons: string[]; warnings: string[] }`.
`Room` is `{ id: string; name: string; blocked: boolean; bookings: Booking[] }`, where `Booking` is `{ start: number; end: number; label: string }`.

## Buggy source (src/lib/checkAvailability.ts, copied module)

```ts
import type { CheckResult, IntervalInput, Room } from './types';
import { DAY_BOUND } from './time';

const MAX_DURATION = 120;

// Two intervals [aStart, aEnd) and [bStart, bEnd) overlap iff they share a
// non-zero-length span. Touching endpoints (aEnd === bStart) are allowed.
function intervalsOverlap(a: IntervalInput, b: IntervalInput): boolean {
  return a.start <= b.end && b.start <= a.end;
}

export function checkAvailability(
  room: Room,
  start: number,
  end: number,
  currentTime: number
): CheckResult {
  const reasons: string[] = [];
  const warnings: string[] = [];

  // AC1: 0 <= start < end <= 1440 and start strictly after current time.
  if (start < 0 || end > DAY_BOUND || start >= end) {
    reasons.push(
      'Invalid interval. Enter a start that is earlier than end, within 00:00–24:00 (0–1440 minutes).'
    );
  }
  if (start <= currentTime) {
    reasons.push(
      `Start time must be strictly after the current time (${currentTime} min / 09:00).`
    );
  }

  // AC2: Reject an interval longer than 120 minutes.
  if (end - start > MAX_DURATION) {
    reasons.push(
      `Interval is ${end - start} minutes long, which exceeds the 120-minute maximum.`
    );
  }

  // AC3: Reject when the selected room is blocked.
  if (room.blocked) {
    reasons.push(`${room.name} is currently blocked and cannot be booked.`);
  }

  // AC4: Reject overlapping an existing booking (touching endpoints allowed).
  if (start < end && start >= 0 && end <= DAY_BOUND) {
    const overlap = room.bookings.find((b) => intervalsOverlap({ start, end }, b));
    if (overlap) {
      reasons.push(
        `Overlaps an existing booking (${overlap.label}). Touching endpoints are allowed.`
      );
    }
  }

  const decision = reasons.length === 0 ? 'available' : 'unavailable';
  return { decision, reasons, warnings };
}
```

## Relevant failing tests (src/lib/checkAvailability.test.ts, unchanged)

Test setup: `CURRENT_TIME = 540`; default room is unblocked with one booking `{ start: 600, end: 660, label: '10:00–11:00' }`.

- T01: `checkAvailability(makeRoom(), 660, 720, 540)` expects `decision` to be `'available'` (AC4).
- T08: `checkAvailability(makeRoom(), 570, 600, 540)` expects `decision` to be `'available'` (AC4).
- T15: room with bookings `600–660` and `780–840`. `checkAvailability(room, 660, 720, 540)` expects `'available'`, and the room is unchanged; then `checkAvailability(room, 630, 690, 540)` expects `'unavailable'`, and the room is unchanged (AC5).
- T19: room with bookings `600–660` and `780–840`. `checkAvailability(room, 660, 780, 540)` expects `'available'` (AC2, AC4).

## Actual failure output (evidence/practice08/BUG-A-failing-output.txt, excerpt)

```
 ❯ tmp-bugA-run/src/lib/checkAvailability.test.ts (19 tests | 4 failed) 93ms
   × checkAvailability: Practice 07 suite > T01: 660–720 is available when it touches the booking end (AC4) 6ms
     → expected 'unavailable' to be 'available' // Object.is equality
   × checkAvailability: Practice 07 suite > T08: 570–600 is available when it touches the booking start (AC4) 14ms
     → expected 'unavailable' to be 'available' // Object.is equality
   × checkAvailability: Practice 07 suite > T15: booking data is unchanged after accepted and rejected calls (AC5) 0ms
     → expected 'unavailable' to be 'available' // Object.is equality
   × checkAvailability: Practice 07 suite > T19: 660–780 is available in a gap touching both bookings at 120 minutes (AC2, AC4) 1ms
     → expected 'unavailable' to be 'available' // Object.is equality

 Test Files  1 failed (1)
      Tests  4 failed | 15 passed (19)
```
