# Prompt comparison

Each variant in `src/lib/systemInstructions.ts` was reviewed against the same two structured contexts. The examples are illustrative readings of the instructions. The classroom mock receives the selected system instruction and structured facts and returns approved wording deterministically.

```json
{"roomLabel":"Room A","start":660,"end":720,"isAvailable":true,"reasonCode":"available"}
{"roomLabel":"Room A","start":630,"end":690,"isAvailable":false,"reasonCode":"overlap"}
```

| Variant | Available example | Overlap example | Assessment |
| --- | --- | --- | --- |
| Concise and respectful | Room A is available for the requested time. | Room A is unavailable because the requested time overlaps a booking. | Clearly limits facts, tone, length and JSON shape. Allows variable wording. Selected with an exact approved-phrase constraint. |
| Fact-first | No existing booking conflicts with the interval. Room A is available. | The interval overlaps a booking. Room A is unavailable. | Clear reading order and direct agreement with the supplied facts. More consistent sentence ordering. |
| Structured reason | Room A is available from 11:00 to 12:00. | Room A is unavailable from 10:30 to 11:30 because the slot overlaps a booking. | Explicit room/time/reason fields make outputs predictable. The available reason still requires careful phrasing from the supplied code. |

The mock uses no paid tokens or external provider requests. Real-model variance, factual agreement and provider latency were outside this comparison.
