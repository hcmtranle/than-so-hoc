import type { FullNumerologyReport } from './numerology';
import type { TuViChartReport } from './tuvi';
import type { DualBirthHarmonizationReport } from './dualBirthHarmonization';

export const FOCUS_AREAS = [
  'Toàn diện cuộc sống & Sự nghiệp',
  'Tài chính, Kinh doanh & Đầu tư',
  'Tình cảm, Hôn nhân & Gia đình',
  'Sức khỏe, Bình an nội tâm & Tu tập',
  'Chuyển hóa Nợ nghiệp & Hóa giải thế trống',
] as const;

export interface AiPayload {
  focus: string;
  numbers: number[];
  missing: number[];
  debts: string[];
  arrows: { key: string; name: string; type: 'present' | 'absent' }[];
  peaks: { age: number; value: number; challenge: number }[];
  cycle: { year: number; month: number; day: number };
  chart: { hasBirthHour: boolean; element: string; yearSign: string; bureau?: string; houses?: { name: string; stars: string[] }[] };
  dual?: { real: string; document: string; score: number; bridging: number[] };
}

/** Explicit allowlist, not a copy of the user's report. No name, raw birth date, location,
 * contact info, letter-by-letter name analysis, or years inferred from ages are sent. */
export function buildAiPayload(n: FullNumerologyReport, t: TuViChartReport, focus: string, dual?: DualBirthHarmonizationReport): AiPayload {
  const i = t.info;
  const numbers = [n.lifePath, n.dayNumber, n.nameAnalysis.soulNumber, n.nameAnalysis.personalityNumber, n.nameAnalysis.destinyNumber, n.attitudeNumber, n.maturityNumber].map(x => x.finalNumber);
  return {
    focus: FOCUS_AREAS.includes(focus as typeof FOCUS_AREAS[number]) ? focus : FOCUS_AREAS[0],
    numbers, missing: n.nameAnalysis.karmicLessons, debts: n.allKarmicDebts,
    arrows: n.arrows.map(a => ({key: a.key, name: a.name, type: a.type})),
    peaks: n.pyramids.map(p => ({age: p.age, value: p.value, challenge: p.challengeValue})),
    cycle: {year: n.timeNumbers.personalYearNumber, month: n.timeNumbers.personalMonthNumber, day: n.timeNumbers.personalDayNumber},
    chart: {
      hasBirthHour: i.hasBirthHour, element: i.banMenh, yearSign: i.canChiYear,
      ...(i.hasBirthHour ? { bureau: i.cuc, houses: t.cungs.map(c => ({name: c.cungName, stars: c.chinhTinh.map(s => s.name)})) } : {}),
    },
    ...(dual?.hasDualBirth && dual.harmonyAnalysis.docLifePath ? {dual: {
      real: dual.harmonyAnalysis.realLifePath, document: dual.harmonyAnalysis.docLifePath,
      score: dual.harmonyAnalysis.harmonyScore, bridging: dual.harmonyAnalysis.bridgingNumbers,
    }} : {}),
  };
}

// Runtime validation at the server boundary. Whitelisted keys are reconstructed rather
// than forwarding the caller's arbitrary JSON.
export function parseAiPayload(input: unknown): AiPayload | null {
  try {
    const object = (v: unknown): Record<string, unknown> => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('object');
      return v as Record<string, unknown>;
    };
    const number = (v: unknown, max = 120): number => {
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > max) throw new Error('number');
      return v;
    };
    const label = (v: unknown, max = 80): string => {
      if (typeof v !== 'string' || v.length > max || !/^[\p{L}\p{N}\p{M} ()/\-,.]+$/u.test(v)) throw new Error('label');
      return v;
    };
    const list = <T>(v: unknown, max: number, map: (v: unknown) => T): T[] => {
      if (!Array.isArray(v) || v.length > max) throw new Error('array');
      return v.map(map);
    };
    const p = object(input);
    if (!FOCUS_AREAS.includes(p.focus as typeof FOCUS_AREAS[number])) return null;
    const numbers = list(p.numbers, 7, v => number(v, 99));
    if (numbers.length !== 7) return null;
    const c = object(p.cycle), chart = object(p.chart);
    if (typeof chart.hasBirthHour !== 'boolean') return null;
    const output: AiPayload = {
      focus: p.focus as string, numbers,
      missing: list(p.missing, 9, v => number(v, 9)),
      debts: list(p.debts, 8, v => label(v, 12)),
      arrows: list(p.arrows, 16, v => { const a = object(v); if(a.type !== 'present' && a.type !== 'absent') throw new Error('type'); return {key: label(a.key), name: label(a.name), type: a.type}; }),
      peaks: list(p.peaks, 4, v => { const a = object(v); return {age: number(a.age), value: number(a.value, 99), challenge: number(a.challenge, 99)}; }),
      cycle: {year: number(c.year, 99), month: number(c.month, 99), day: number(c.day, 99)},
      chart: {hasBirthHour: chart.hasBirthHour, element: label(chart.element), yearSign: label(chart.yearSign)},
    };
    if (chart.hasBirthHour) {
      output.chart.bureau = label(chart.bureau);
      output.chart.houses = list(chart.houses, 12, v => { const h = object(v); return {name: label(h.name), stars: list(h.stars, 6, v => label(v))}; });
    }
    if (p.dual !== undefined) {
      const d = object(p.dual);
      output.dual = {real: label(d.real, 20), document: label(d.document, 20), score: number(d.score, 100), bridging: list(d.bridging, 9, v=>number(v,9))};
    }
    return output;
  } catch { return null; }
}
