import { describe, expect, it, vi } from 'vitest';
import { generateFullNumerology } from '../src/utils/numerology';
import { calculateTuViChart } from '../src/utils/tuvi';
import { analyzeDualBirth } from '../src/utils/dualBirthHarmonization';
import { buildAiPayload, parseAiPayload, FOCUS_AREAS } from '../src/utils/aiPayload';
import { interpret } from '../src/server/interpretService';
const fullName = 'Hồ Sơ Kiểm Thử';
const real = {day: 15,month: 8,year: 1990,hour: 22};
const dual = analyzeDualBirth(fullName,real,{day: 16,month: 8,year: 1990},'Biệt Danh','Nam');
const payload = () => buildAiPayload(dual.realNumerology,dual.tuvi,FOCUS_AREAS[0],dual);
describe('Privacy and shared AI endpoint', () => {
  it('sends derived indicators and dual results, not names, raw DOB or detailed letters', () => {
    const p = payload();
    const json = JSON.stringify(p);
    expect(json).not.toContain(fullName);
    expect(json).not.toContain('Biệt Danh');
    expect(json).not.toContain('1990');
    expect(json).not.toContain('letterDetails');
    expect(p.dual).toBeDefined();
    expect(parseAiPayload(p)).toEqual(p);
  });
  it('validates diverse valid reports and unknown-hour chart data', () => {
    for(const year of [1900,1977,2000,2026]) for (const hour of [undefined,0,12,22]){
      const n=generateFullNumerology(fullName,1,11,year);
      const t=calculateTuViChart(fullName,1,11,year,hour,'Nữ');
      const p=buildAiPayload(n,t,FOCUS_AREAS[2]);
      expect(parseAiPayload(p)).toEqual(p);
      if(hour===undefined) expect(p.chart.houses).toBeUndefined();
    }
  });
  it('strips unexpected identifying keys and rejects malformed inputs', () => {
    const p=payload();
    expect(parseAiPayload({...p,fullName:'Không gửi đi'})).toEqual(p);
    expect(parseAiPayload({...p,numbers:['invalid']})).toBeNull();
    expect(parseAiPayload(null)).toBeNull();
  });
  it('does not call the provider for bad requests', async () => {
    const generate=vi.fn().mockResolvedValue('Test');
    expect((await interpret({},generate)).status).toBe(400);
    expect(generate).not.toHaveBeenCalled();
  });
  it('uses only whitelisted data and handles provider outcomes', async () => {
    const generate=vi.fn().mockResolvedValue('Tóm tắt tham khảo.');
    const result=await interpret({...payload(),name:fullName},generate);
    expect(result.status).toBe(200);
    expect(generate).toHaveBeenCalledWith(payload());
    expect((await interpret(payload(),vi.fn().mockRejectedValue(new Error('do-not-leak')))).data.error).not.toContain('do-not-leak');
    expect((await interpret(payload(),vi.fn().mockResolvedValue(''))).status).toBe(502);
  });
});
