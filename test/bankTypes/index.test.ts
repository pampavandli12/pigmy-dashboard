import { describe, expect, it } from 'vitest';
import { banksoftHandler } from '../../src/bankTypes/banksoft';
import { peocitHandler } from '../../src/bankTypes/peocit';
import { getBankTypeHandler } from '../../src/bankTypes';

describe('getBankTypeHandler', () => {
  it('returns the handler for a known bank type', () => {
    expect(getBankTypeHandler('banksoft')).toBe(banksoftHandler);
  });

  it('returns the peocit handler for the peocit bank type', () => {
    expect(getBankTypeHandler('peocit')).toBe(peocitHandler);
  });

  it('uses the banksoft handler for banksoft_offline for now', () => {
    expect(getBankTypeHandler('banksoft_offline')).toBe(banksoftHandler);
  });

  it('falls back to banksoft when bank type is missing', () => {
    expect(getBankTypeHandler(null)).toBe(banksoftHandler);
  });

  it('throws for an unsupported bank type', () => {
    expect(() => getBankTypeHandler('unknown')).toThrow(
      'Unsupported bank type: unknown',
    );
  });
});
