import { describe, expect, it } from 'vitest';
import { parseMinutes } from './time';

describe('parseMinutes', () => {
  it('returns null for an empty string', () => {
    expect(parseMinutes('')).toBeNull();
  });

  it('returns null for whitespace only', () => {
    expect(parseMinutes('   ')).toBeNull();
  });

  it('parses a whole number', () => {
    expect(parseMinutes('660')).toBe(660);
  });

  it('trims surrounding whitespace before parsing', () => {
    expect(parseMinutes(' 660 ')).toBe(660);
  });

  it('parses an explicit zero as 0', () => {
    expect(parseMinutes('0')).toBe(0);
  });

  it('parses negative integers', () => {
    expect(parseMinutes('-1')).toBe(-1);
  });

  it('returns null when letters are mixed into the number', () => {
    expect(parseMinutes('660abc')).toBeNull();
  });

  it('returns null for a decimal value', () => {
    expect(parseMinutes('660.5')).toBeNull();
  });
});
