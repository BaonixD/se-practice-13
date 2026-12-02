import type { AvailabilityDecision, Room } from '@/lib/types';
import { minutesToLabel } from '@/lib/time';

interface TimelineProps {
  room: Room;
  start: number | null;
  end: number | null;
  currentTime: number;
  decision: AvailabilityDecision | null;
}

// Visualizes a single day (0–1440 min) for the selected room.
export function Timeline({ room, start, end, currentTime, decision }: TimelineProps) {
  const pct = (m: number) => `${(m / 1440) * 100}%`;

  const markers = [0, 180, 360, 540, 720, 900, 1080, 1260, 1440];

  const candidateVisible =
    start !== null && end !== null && start < end && start >= 0 && end <= 1440;
  const candidateRejected = decision === 'unavailable';

  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">Day timeline</label>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative h-14 rounded-lg bg-slate-100">
          {/* existing bookings */}
          {room.bookings.map((b, i) => (
            <div
              key={i}
              className="absolute top-0 h-full rounded bg-slate-400/70"
              style={{ left: pct(b.start), width: `${((b.end - b.start) / 1440) * 100}%` }}
              title={b.label}
            />
          ))}

          {/* candidate interval — only when a complete, in-range interval is present.
              Color follows the overall availability decision, so any rejected
              interval (overlap, too long, blocked room, before current time, etc.)
              is drawn in the invalid style. */}
          {candidateVisible && start !== null && end !== null && (
            <div
              className={`absolute top-0 h-full rounded border-2 ${
                candidateRejected
                  ? 'border-rose-500 bg-rose-400/40'
                  : 'border-sky-500 bg-sky-400/40'
              }`}
              style={{ left: pct(start), width: `${((end - start) / 1440) * 100}%` }}
            />
          )}

          {/* current time marker */}
          <div
            className="absolute top-0 h-full w-0.5 bg-amber-500"
            style={{ left: pct(currentTime) }}
            title={`Now · ${minutesToLabel(currentTime)}`}
          />
        </div>

        {/* hour markers */}
        <div className="relative mt-1 h-4 text-[10px] text-slate-400">
          {markers.map((m) => (
            <span
              key={m}
              className="absolute -translate-x-1/2 tabular-nums"
              style={{ left: pct(m) }}
            >
              {minutesToLabel(m)}
            </span>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-slate-400/70" /> Existing booking
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border-2 border-sky-500 bg-sky-400/40" /> Available
            candidate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border-2 border-rose-500 bg-rose-400/40" /> Rejected
            candidate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-1 bg-amber-500" /> Current time
          </span>
        </div>
      </div>
    </div>
  );
}
