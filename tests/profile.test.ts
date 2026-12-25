import { describe, it, expect } from 'vitest';
import { isValidBirthDate, validateProfile, readSharedProfile, shareProfileUrl, daysInMonth, type BirthProfile } from '../src/utils/profile';
import { analyzeDualBirth } from '../src/utils/dualBirthHarmonization';
const profile: BirthProfile = {fullName: 'Nguyễn Văn An', aliasName: 'An', day: 29, month: 2, year: 2000, hour: 22, gender: 'Nam'};
describe('Input & sharing regressions', () => {
  it('accepts leap day and rejects impossible or noninteger dates', () => {
    expect(daysInMonth(2, 2000)).toBe(29);
    expect(isValidBirthDate(profile)).toBe(true);
    expect(isValidBirthDate({...profile, year: 1900})).toBe(false);
    expect(isValidBirthDate({...profile, month: 13})).toBe(false);
    expect(isValidBirthDate({...profile, day: 2.5})).toBe(false);
    expect(isValidBirthDate({...profile, year: NaN})).toBe(false);
  });
  it('rejects an invalid second birth date', () => {
    expect(validateProfile({...profile, docBirth: {day: 31, month: 4, year: 2000}})).not.toBeNull();
  });
  it('restores Vietnamese names, hour and second date from fragment without HTTP query', () => {
    const p = {...profile, docBirth: {day: 1, month: 3, year: 2000}};
    const url = new URL(shareProfileUrl('https://example.test/?tracking=1', p));
    expect(url.search).toBe('');
    expect(readSharedProfile(url.search,url.hash)).toEqual(p);
  });
  it('does not assume a birth hour for old links', () => {
    const fromLink = readSharedProfile('?name=Nguy%E1%BB%85n%20An&d=29&m=2&y=2000&g=Nam','');
    expect(fromLink?.hour).toBeUndefined();
    expect(readSharedProfile('?name=X&d=31&m=2&y=2000','')).toBeNull();
  });
  it('does not substitute an invented birth hour in the dual report', () => {
    const p = {...profile, hour: undefined};
    const r = analyzeDualBirth(p.fullName,p,undefined,p.aliasName,p.gender);
    expect(r.tuvi.info.hasBirthHour).toBe(false);
    expect(r.tuvi.cungs.flatMap(c=>c.chinhTinh)).toHaveLength(0);
  });
});
