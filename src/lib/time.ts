const DAY_MINUTES = 1440;

export function minutesToLabel(minutes: number): string {
  const clamped = Math.max(0, Math.min(DAY_MINUTES, Math.round(minutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function clampToDay(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(DAY_MINUTES, Math.round(value)));
}

export const DAY_BOUND = DAY_MINUTES;

// A field counts as "present" only when it holds a complete, parseable integer.
// An empty string is a missing value, not 0; an explicitly typed "0" is 0.
export function parseMinutes(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  // Only accept fully-numeric input (no stray letters or partial edits).
  if (!/^-?\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}
