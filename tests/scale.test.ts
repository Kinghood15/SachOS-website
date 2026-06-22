import { describe, it, expect } from 'vitest';
import { computeScale } from '../src/components/scale';

describe('computeScale', () => {
  const DESIGN = 896;
  it('returns 1 when container is wider than design', () => {
    expect(computeScale(1000, DESIGN)).toBe(1);
  });
  it('scales down proportionally when narrower', () => {
    expect(computeScale(448, DESIGN)).toBeCloseTo(0.5, 5);
  });
  it('never returns 0 for a zero/negative container', () => {
    expect(computeScale(0, DESIGN)).toBe(1);
  });
});
