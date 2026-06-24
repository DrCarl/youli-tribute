import { describe, it, expect } from 'vitest';
import { getSymptoms, getSymptom, resolveResult } from '../src/lib/diagnose.js';

describe('diagnose', () => {
  it('lists all 10 symptoms', () => {
    expect(getSymptoms()).toHaveLength(10);
  });

  it('getSymptom returns the symptom with its followup', () => {
    const s = getSymptom('highbreak');
    expect(s?.label).toContain('高音');
    expect(s?.followup?.options).toHaveLength(3);
  });

  it('resolveResult follows a followup answer to the right result', () => {
    const r = resolveResult('highbreak', 'cant');
    expect(r?.title).toContain('气息支撑不足');
    expect(r?.practice[0].file).toBe('qipao.m4a');
  });

  it('resolveResult handles direct (no-followup) symptoms', () => {
    const r = resolveResult('diction');
    expect(r?.title).toContain('咬字');
    expect(r?.maps).toContain('08-唱歌中的咬字思维导图.png');
  });

  it('returns undefined for unknown symptom or missing followup answer', () => {
    expect(resolveResult('nope')).toBeUndefined();
    expect(resolveResult('highbreak')).toBeUndefined(); // followup needs an answer
  });
});
