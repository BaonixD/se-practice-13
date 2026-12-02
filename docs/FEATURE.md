# Explain availability

## User story

As a student, I want a short explanation of room availability so I understand the decision.

## Feature contract

The classroom UI shows one fictional room, Room A. Room B stays in the historical fixtures and is used to exercise blocked-room behavior. The application checks an interval against a fixed demo clock and does not create bookings.

The browser accepts two integer minute values as text, with a maximum of 16 characters per field. The request is a JSON object with exactly `start` and `end` as safe integers. The API's only room is selected on the server. The existing checker retains responsibility for day bounds, interval ordering, the fixed current time, duration, blocked rooms and overlaps.

The adapter context contains `{ roomLabel, start, end, isAvailable, reasonCode }`. For multiple denials, the explanation uses the first reason in the existing rule order. The existing result panel still shows every deterministic reason. The adapter response must be exactly `{ explanation: string }`. The explanation is short, plain text and contains no more than two sentences. The HTTP response includes a server-assigned `source` of `mock` or `fallback`, plus the original `reasonCode` and `isAvailable` fields for the client agreement check. The payload limit is 256 bytes.

## Request flow

1. Browser fields → validate text → run the deterministic checker → display the availability decision.
2. Explain button → POST the normalized interval → server validates it and evaluates the same checker against the same fictional room and clock.
3. Server builds the structured context → server-side mock adapter → validate the output against approved text for the selected reason → return the labeled explanation.
4. Adapter timeout, error, missing key or rejected output → deterministic fallback. The browser can also use that fallback if the explanation endpoint cannot be reached.

The adapter receives no booking records, free-text user messages or personal information. Only the browser's deterministic result controls the availability panel.

## Acceptance criteria

| ID | Observable behavior |
| --- | --- |
| AC1 | Existing availability and overlap behavior passes all baseline tests, including endpoint contact. |
| AC2 | The explanation agrees with the deterministic decision and contains only supported facts. |
| AC3 | Empty, malformed and overlong inputs are rejected before the adapter can run. An integer interval with invalid ordering is explained as a rule rejection. |
| AC4 | Timeout, adapter error and unavailable credentials yield a safe deterministic explanation. |
| AC5 | The UI labels the mock or fallback explanation separately from the availability decision. Availability checking is read-only. |
