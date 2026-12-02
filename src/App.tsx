import { useMemo, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { ExplainPanel } from '@/components/ExplainPanel';
import { TimeRangeInput } from '@/components/TimeRangeInput';
import { ResultPanel } from '@/components/ResultPanel';
import { Timeline } from '@/components/Timeline';
import { CURRENT_TIME, ROOMS } from '@/lib/sampleData';
import { evaluateExplanation } from '@/lib/reasonCode';
import { MAX_INPUT_LENGTH, parseExplanationTime } from '@/lib/explainContract';
import { minutesToLabel } from '@/lib/time';

const room = ROOMS[0];

function App() {
  const [startText, setStartText] = useState('660'); // 11:00 — touches the existing booking end
  const [endText, setEndText] = useState('720'); // 12:00

  const start = parseExplanationTime(startText);
  const end = parseExplanationTime(endText);
  const evaluation = useMemo(
    () => start !== null && end !== null ? evaluateExplanation(room, start, end, CURRENT_TIME) : null,
    [start, end]
  );
  const result = evaluation?.result ?? null;
  const invalid = (raw: string, parsed: number | null) =>
    raw.length > MAX_INPUT_LENGTH || (raw.trim() !== '' && parsed === null);
  const startInvalid = invalid(startText, start);
  const endInvalid = invalid(endText, end);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <CalendarCheck size={22} />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Smart Campus Room Availability
              </h1>
              <p className="text-sm text-slate-500">
                Check whether a room is free for your proposed time. No booking is saved.
              </p>
            </div>
          </div>
        </header>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="space-y-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800">
              {room.name}
            </div>
            <TimeRangeInput
              startText={startText}
              endText={endText}
              startMin={start}
              endMin={end}
              startInvalid={startInvalid}
              endInvalid={endInvalid}
              currentTime={CURRENT_TIME}
              onStartChange={setStartText}
              onEndChange={setEndText}
            />
            <Timeline
              room={room}
              start={start}
              end={end}
              currentTime={CURRENT_TIME}
              decision={result?.decision ?? null}
            />
            {!startInvalid && !endInvalid && <ResultPanel result={result} start={start} end={end} />}
            {evaluation && (
              <ExplainPanel
                key={JSON.stringify([startText, endText])}
                facts={evaluation.facts}
              />
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          Sample data · Current time {CURRENT_TIME} min ({minutesToLabel(CURRENT_TIME)}) · Times are minutes from midnight
        </p>
      </div>
    </div>
  );
}

export default App;
