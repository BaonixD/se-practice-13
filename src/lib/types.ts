export interface Booking {
  start: number; // minutes from midnight
  end: number; // minutes from midnight
  label: string;
}

export interface Room {
  id: string;
  name: string;
  blocked: boolean;
  bookings: Booking[];
}

export type AvailabilityDecision = 'available' | 'unavailable';

export type ReasonCode =
  | 'available'
  | 'invalid_interval'
  | 'past_time'
  | 'too_long'
  | 'blocked'
  | 'overlap';

export interface CheckResult {
  decision: AvailabilityDecision;
  reasons: string[];
  warnings: string[];
}

export interface IntervalInput {
  start: number;
  end: number;
}
