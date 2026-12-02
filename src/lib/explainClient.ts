import { isMatchingResponse } from './explainContract';
import type { ExplainFacts, ExplainResponse } from './explainTypes';

export async function fetchExplanation(facts: ExplainFacts, signal: AbortSignal): Promise<ExplainResponse> {
  const { start, end } = facts;
  const response = await fetch('/api/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ start, end }),
    signal,
  });
  if (!response.ok) throw new Error('Explanation unavailable');
  const explanation: unknown = await response.json();
  if (!isMatchingResponse(explanation, facts)) throw new Error('Explanation disagrees with the rules');
  return explanation;
}
