import { describe, expect, it } from 'vitest';
import { analyzeDualBirth } from '../src/utils/dualBirthHarmonization';
import { buildReportPeriods, dateLabel, vietnamToday } from '../src/utils/reportPeriods';
import { calculateTimeNumbers } from '../src/utils/numerology';

const fixture = analyzeDualBirth('Nguyễn Minh Anh', {day:10, month:3, year:1985, hour:8}, undefined,'','Nữ');
const get = (d:Date) => buildReportPeriods(fixture.realNumerology, fixture.tuvi,d);

describe('Temporal report uses existing calculations and concrete dates',()=>{
  it('uses chosen date and preserves personal indicators',()=>{
    const d=new Date(2026,11,25), r=get(d);
    expect(r.day.dateString).toBe('25/12/2026');
    expect(r.day.personalDay).toBe(calculateTimeNumbers(10,3,d).personalDayNumber);
    expect(r.time.personalWeekNumber).toBe(r.week[0].personalWeek);
  });
  it('correctly crosses a calendar year in the seven-day window',()=>{
    const r=get(new Date(2026,11,29));
    expect(r.week.map(x=>x.dateString)).toEqual(['29/12/2026','30/12/2026','31/12/2026','01/01/2027','02/01/2027','03/01/2027','04/01/2027']);
    expect(r.week[3].personalYear).toBe(calculateTimeNumbers(10,3,new Date(2027,0,1)).personalYearNumber);
  });
  it('handles leap and non-leap February and leap-day labels',()=>{
    expect(get(new Date(2028,1,29)).month.length).toBe(29);
    expect(get(new Date(2027,1,28)).month.length).toBe(28);
    expect(get(new Date(2028,1,29)).month.at(-1)?.dateString).toBe('29/02/2028');
  });
  it('covers all twelve calendar months and exact 3/6/9 year windows',()=>{
    const r=get(new Date(2026,11,25));
    expect(r.months.map(x=>x.month)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12]);
    expect(r.threeYears.map(x=>x.year)).toEqual([2026,2027,2028]);
    expect(r.sixYears.map(x=>x.year)).toEqual([2026,2027,2028,2029,2030,2031]);
    expect(r.years.map(x=>x.year)).toEqual([2026,2027,2028,2029,2030,2031,2032,2033,2034]);
    expect(new Set(r.years.map(x=>x.personalYearNumber)).size).toBe(9);
    for(const y of r.years) expect(y.personalYearNumber).toBe(calculateTimeNumbers(10,3,new Date(y.year,0,1)).personalYearNumber);
  });
  it('sets the default calendar date in Vietnam even near UTC midnight',()=>{
    expect(dateLabel(vietnamToday(new Date('2026-12-24T18:00:00Z')))).toBe('25/12/2026');
  });
  it('rejects invalid time selection',()=>expect(()=>get(new Date(NaN))).toThrow());
});
