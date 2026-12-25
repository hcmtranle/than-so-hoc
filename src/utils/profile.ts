export interface BirthDate {
  day: number;
  month: number;
  year: number;
}
export interface BirthProfile extends BirthDate {
  fullName: string;
  aliasName: string;
  gender: 'Nam' | 'Nữ';
  hour?: number;
  docBirth?: BirthDate;
}
export function daysInMonth(month: number, year: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year)) return 0;
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
export function isValidBirthDate(date: BirthDate): boolean {
  return Number.isInteger(date.year) && date.year >= 1900 && date.year <= 2030 &&
    Number.isInteger(date.day) && date.day >= 1 && date.day <= daysInMonth(date.month, date.year);
}
export function validateProfile(profile: BirthProfile): string | null {
  if (typeof profile.fullName !== 'string' || profile.fullName.trim().length < 2 || profile.fullName.trim().length > 120 || !/\p{L}/u.test(profile.fullName)) return 'Vui lòng nhập họ và tên khai sinh hợp lệ (2–120 ký tự).';
  if (typeof profile.aliasName !== 'string' || profile.aliasName.length > 120) return 'Tên thường gọi dài tối đa 120 ký tự.';
  if (!isValidBirthDate(profile)) return 'Ngày sinh thực tế không hợp lệ (năm 1900–2030).';
  if (profile.gender !== 'Nam' && profile.gender !== 'Nữ') return 'Vui lòng chọn giới tính.';
  if (profile.hour !== undefined && (!Number.isInteger(profile.hour) || profile.hour < 0 || profile.hour > 23)) return 'Giờ sinh không hợp lệ.';
  if (profile.docBirth && !isValidBirthDate(profile.docBirth)) return 'Ngày sinh trên giấy tờ không hợp lệ.';
  return null;
}
export function shareProfileUrl(base: string, profile: BirthProfile): string {
  const url = new URL(base);
  url.search = '';
  const params = new URLSearchParams({
    name: profile.fullName, alias: profile.aliasName, d: String(profile.day), m: String(profile.month),
    y: String(profile.year), g: profile.gender, h: profile.hour === undefined ? 'unknown' : String(profile.hour)
  });
  if (profile.docBirth) {
    params.set('dd', String(profile.docBirth.day));
    params.set('dm', String(profile.docBirth.month));
    params.set('dy', String(profile.docBirth.year));
  }
  url.hash = params.toString();
  return url.toString();
}
/** Supports legacy query links. New links keep profile data out of the HTTP request URL. */
export function readSharedProfile(search: string, hash: string): BirthProfile | null {
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  const params = fragment.has('name') ? fragment : new URLSearchParams(search);
  if (!params.has('name') || !params.has('d') || !params.has('m') || !params.has('y')) return null;
  const hour = params.get('h');
  const hasDoc = params.has('dd') || params.has('dm') || params.has('dy');
  const profile: BirthProfile = {
    fullName: params.get('name') || '', aliasName: params.get('alias') || '',
    day: Number(params.get('d')), month: Number(params.get('m')), year: Number(params.get('y')),
    gender: params.get('g') === 'Nữ' ? 'Nữ' : 'Nam',
    // Legacy links never contained the actual hour: unknown is safer than guessing.
    hour: hour === null || hour === 'unknown' ? undefined : Number(hour),
    docBirth: hasDoc ? {day: Number(params.get('dd')), month: Number(params.get('dm')), year: Number(params.get('dy'))} : undefined,
  };
  return validateProfile(profile) ? null : profile;
}
