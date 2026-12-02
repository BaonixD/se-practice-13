import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { fallbackExplanation } from '@/lib/explainContract';
import { fetchExplanation } from '@/lib/explainClient';
import type { ExplainFacts, ExplainResponse } from '@/lib/explainTypes';

interface Props {
  facts: ExplainFacts;
}

export function ExplainPanel({ facts }: Props) {
  const [result, setResult] = useState<ExplainResponse | null>(null);
  const [pending, setPending] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => () => {
    activeRequest.current?.abort();
    activeRequest.current = null;
  }, []);

  async function requestExplanation() {
    const controller = new AbortController();
    activeRequest.current = controller;
    setPending(true);
    setResult(null);
    const timeout = setTimeout(() => controller.abort(), 3000);

    try {
      const explanation = await fetchExplanation(facts, controller.signal);
      if (activeRequest.current === controller) setResult(explanation);
    } catch {
      if (activeRequest.current === controller) setResult(fallbackExplanation(facts));
    } finally {
      clearTimeout(timeout);
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setPending(false);
      }
    }
  }

  return (
    <section aria-label="Availability explanation" className="border-t border-slate-200 pt-4">
      <button
        type="button"
        onClick={requestExplanation}
        disabled={pending}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-200 px-3 text-sm font-semibold text-sky-800 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-60"
      >
        <Sparkles size={16} aria-hidden="true" />
        Explain availability
      </button>
      <div role="status">
        {pending && <p className="mt-2 text-sm text-slate-600">Preparing explanation…</p>}
        {result && (
          <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">
              {result.source === 'mock' ? 'Mock explanation' : 'Rule-based fallback'}
            </p>
            <p className="mt-1">{result.explanation}</p>
          </div>
        )}
      </div>
    </section>
  );
}
