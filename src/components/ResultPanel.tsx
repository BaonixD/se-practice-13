import { CheckCircle2, XCircle, Info, Clock } from 'lucide-react';
import type { CheckResult } from '@/lib/types';
import { minutesToLabel } from '@/lib/time';

interface ResultPanelProps {
  result: CheckResult | null;
  start: number | null;
  end: number | null;
}

export function ResultPanel({ result, start, end }: ResultPanelProps) {
  // While either value is missing, do not show an Available/Unavailable decision.
  if (result === null || start === null || end === null) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-300 text-white">
            <Clock size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-slate-700">Enter both times</p>
            <p className="text-sm text-slate-600">
              Please fill in both start and end times (in minutes from midnight) to check
              availability.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const available = result.decision === 'available';

  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        available ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            available ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
          }`}
        >
          {available ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`text-base font-bold ${
              available ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {available ? 'Available' : 'Unavailable'}
          </p>
          <p className="text-sm text-slate-600">
            Requested interval {minutesToLabel(start)}–{minutesToLabel(end)} ({end - start} min)
            {' — '}
            {available
              ? 'no conflicts found. This is a check only; no booking has been saved.'
              : 'cannot be booked due to the reasons below.'}
          </p>
        </div>
      </div>

      {!available && result.reasons.length > 0 && (
        <ul className="mt-3 space-y-1.5 pl-1">
          {result.reasons.map((reason, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-rose-700">
              <Info size={15} className="mt-0.5 shrink-0 text-rose-500" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
