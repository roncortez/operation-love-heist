import {describe,expect,it} from 'vitest';
import {signalFrequency} from './soundCues';

describe('signalFrequency',()=>{
  it('maps every memory cell to a stable tone and safely falls back for invalid cells',()=>{
    expect(new Set(Array.from({length:9},(_,cell)=>signalFrequency(cell))).size).toBe(9);
    expect(signalFrequency(-1)).toBe(signalFrequency(0));
    expect(signalFrequency(9)).toBe(signalFrequency(0));
  });
});