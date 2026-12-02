import { Clock } from 'lucide-react';
import { minutesToLabel } from '@/lib/time';
import { MAX_INPUT_LENGTH } from '@/lib/explainContract';

interface TimeRangeInputProps {
  startText: string;
  endText: string;
  startMin: number | null;
  endMin: number | null;
  startInvalid: boolean;
  endInvalid: boolean;
  currentTime: number;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
}

export function TimeRangeInput({
  startText,
  endText,
  startMin,
  endMin,
  startInvalid,
  endInvalid,
  currentTime,
  onStartChange,
  onEndChange,
}: TimeRangeInputProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">Proposed booking time</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="start-minutes" className="text-xs font-medium text-slate-500">Start (minutes)</label>
            <span className="text-xs font-semibold text-slate-700">
              {startMin !== null ? minutesToLabel(startMin) : '—'}
            </span>
          </div>
          <div className="relative">
            <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="start-minutes"
              aria-invalid={startInvalid}
              aria-describedby={startInvalid ? 'start-error' : undefined}
              type="text"
              inputMode="numeric"
              value={startText}
              onChange={(e) => onStartChange(e.target.value)}
              placeholder="e.g. 660"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30"
            />
          </div>
          {startInvalid && (
            <p className="mt-1.5 text-xs text-rose-700" id="start-error">
              Enter whole minutes using at most {MAX_INPUT_LENGTH} characters.
            </p>
          )}
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="end-minutes" className="text-xs font-medium text-slate-500">End (minutes)</label>
            <span className="text-xs font-semibold text-slate-700">
              {endMin !== null ? minutesToLabel(endMin) : '—'}
            </span>
          </div>
          <div className="relative">
            <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="end-minutes"
              aria-invalid={endInvalid}
              aria-describedby={endInvalid ? 'end-error' : undefined}
              type="text"
              inputMode="numeric"
              value={endText}
              onChange={(e) => onEndChange(e.target.value)}
              placeholder="e.g. 720"
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30"
            />
          </div>
          {endInvalid && (
            <p className="mt-1.5 text-xs text-rose-700" id="end-error">
              Enter whole minutes using at most {MAX_INPUT_LENGTH} characters.
            </p>
          )}
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Current time is {currentTime} minutes ({minutesToLabel(currentTime)}). Start must be later than this, end must be
        after start, and the interval can be at most 120 minutes.
      </p>
    </div>
  );
}
