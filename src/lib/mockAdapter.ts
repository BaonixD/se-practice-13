import { buildMockExplanation, fallbackExplanation, MAX_EXPLANATION_LENGTH } from './explainContract';
import type { AdapterFailureMode, ExplainFacts, ExplainResponse } from './explainTypes';
import { DEFAULT_SYSTEM_INSTRUCTION } from './systemInstructions';

interface AdapterInput {
  system: string;
  facts: Readonly<ExplainFacts>;
  approvedExplanation: string;
}

export type Adapter = (input: AdapterInput, signal: AbortSignal) => Promise<unknown>;

export function mockAdapter(mode: AdapterFailureMode): Adapter {
  return async ({ approvedExplanation, facts }, signal) => {
    switch (mode) {
      case 'timeout':
        return new Promise((_, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });
      case 'error':
      case 'missing_key':
        throw new Error('Simulated adapter failure');
      case 'invalid_shape':
        return { text: approvedExplanation };
      case 'too_long':
        return { explanation: approvedExplanation + ' '.repeat(MAX_EXPLANATION_LENGTH) };
      case 'contradictory':
        return { explanation: facts.isAvailable ? 'The room is unavailable.' : 'The room is available.' };
      case 'none':
        return { explanation: approvedExplanation };
    }
  };
}

export function validateAdapterOutput(value: unknown, approved: string): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const keys = Object.keys(value);
  return keys.length === 1 && keys[0] === 'explanation' &&
    'explanation' in value && typeof value.explanation === 'string' &&
    value.explanation.length > 0 && value.explanation.length <= MAX_EXPLANATION_LENGTH &&
    value.explanation === approved;
}

export async function explainAvailability(
  facts: Readonly<ExplainFacts>,
  adapter: Adapter,
  deadlineMs = 700
): Promise<ExplainResponse> {
  const approvedExplanation = buildMockExplanation(facts);
  const input = { system: DEFAULT_SYSTEM_INSTRUCTION, facts, approvedExplanation };
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error('Explanation deadline exceeded'));
      }, deadlineMs);
    });
    const output = await Promise.race([adapter(input, controller.signal), deadline]);
    if (validateAdapterOutput(output, approvedExplanation)) {
      return { explanation: approvedExplanation, source: 'mock', reasonCode: facts.reasonCode, isAvailable: facts.isAvailable };
    }
  } catch {
    // The explanation is optional. Use the fallback for the computed reason.
  } finally {
    clearTimeout(timer);
  }
  return fallbackExplanation(facts);
}
