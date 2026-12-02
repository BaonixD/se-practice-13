import type { ReasonCode } from './types';

export type { ReasonCode };

export interface ExplainFacts {
  roomLabel: string;
  start: number;
  end: number;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export interface ExplainResponse {
  explanation: string;
  source: 'mock' | 'fallback';
  reasonCode: ReasonCode;
  isAvailable: boolean;
}

export type AdapterFailureMode =
  | 'none'
  | 'timeout'
  | 'error'
  | 'missing_key'
  | 'invalid_shape'
  | 'too_long'
  | 'contradictory';
