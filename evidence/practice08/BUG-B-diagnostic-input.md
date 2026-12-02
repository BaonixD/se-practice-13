# BUG-B Diagnostic Input

## Acceptance criteria

Source comments and test titles in the function and suite:

- AC1: 0 <= start < end <= 1440 and start strictly after current time.
- AC2: Reject an interval longer than 120 minutes.
- AC3: Reject when the selected room is blocked.
- AC4: Reject overlapping an existing booking (touching endpoints allowed).
- AC5: booking data is unchanged after accepted and rejected calls.

## Types

```ts
export interface Booking {
  start: number; // minutes from midnight
  end: number; // minutes from midnight
  label: string;
}

export interface Room {
  id: string;
  name: string;
  blocked: boolean;
  bookings: Booking[];
}

export type AvailabilityDecision = 'available' | 'unavailable';

export interface CheckResult {
  decision: AvailabilityDecision;
  reasons: string[];
  warnings: string[];
}

export interface IntervalInput {
  start: number;
  end: number;
}
```

## Buggy source (src/lib/checkAvailability.ts)

```ts
import type { CheckResult, IntervalInput, Room } from './types';
import { DAY_BOUND } from './time';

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
  room.bookings.reverse();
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

## Complete T15 source (src/lib/checkAvailability.test.ts)

```ts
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
```

## Actual failure output

Command: run the copied 19-test suite. Process exit code: 1.

```
 RUN  v2.1.9 /tmp/cc-agent/71805084/project

 ❯ tmp-bugB/src/lib/checkAvailability.test.ts (19 tests | 1 failed) 17ms
   × checkAvailability: Practice 07 suite > T15: booking data is unchanged after accepted and rejected calls (AC5) 11ms
     → expected { id: 'room-test', …(3) } to deeply equal { id: 'room-test', …(3) }

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯ 

 FAIL  tmp-bugB/src/lib/checkAvailability.test.ts > checkAvailability: Practice 07 suite > T15: booking data is unchanged after accepted and rejected calls (AC5)
AssertionError: expected { id: 'room-test', …(3) } to deeply equal { id: 'room-test', …(3) }

- Expected
+ Received

  Object {
    "blocked": false,
    "bookings": Array [
      Object {
-       "end": 660,
-       "label": "10:00–11:00",
-       "start": 600,
-     },
-     Object {
        "end": 840,
        "label": "13:00–14:00",
        "start": 780,
+     },
+     Object {
+       "end": 660,
+       "label": "10:00–11:00",
+       "start": 600,
      },
    ],
    "id": "room-test",
    "name": "Test Room",
  }

 ❯ tmp-bugB/src/lib/checkAvailability.test.ts:99:18
     97|     const accepted = checkAvailability(room, 660, 720, CURRENT_TIME);
     98|     expect(accepted.decision).toBe('available');
     99|     expect(room).toEqual(original);
       |                  ^
    100| 
    101|     const rejected = checkAvailability(room, 630, 690, CURRENT_TIME);
    ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

 Test Files  1 failed (1)
      Tests  1 failed | 18 passed (19)
   Start at  18:17:44
   Duration  2.02s (transform 178ms, setup 0ms, collect 110ms, tests 2.02s, environment 0ms, prepare 1.5s)
```
