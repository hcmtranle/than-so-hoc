import { calculateDailyAlignment, getSevenDaysEnergyRhythm } from './dailyEnergy';
import { calculateTimeNumbers, FullNumerologyReport } from './numerology';
import type { TuViChartReport } from './tuvi';

/** Calendar date in Vietnam, represented locally so existing calendar calculations
 * receive the same year/month/day regardless of the browser's time zone. */
export function vietnamToday(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(now);
  const get = (key: string) => Number(parts.find(p => p.type === key)?.value);
  return new Date(get('year'), get('month') - 1, get('day'));
}

export function dateLabel(date: Date): string {
  return `${String(date.getDate()).padStart(2,'0')}/${String(date.getMonth()+1).padStart(2,'0')}/${date.getFullYear()}`;
}

export const cycleThemes: Record<number, { theme: string; practice: string }> = {
  1: {theme:'Khởi đầu', practice:'Chọn một mục tiêu rõ ràng và bắt đầu bằng bước nhỏ có thể đo lường.'},
  2: {theme:'Hợp tác', practice:'Lắng nghe, thống nhất kỳ vọng và kiên nhẫn với tiến độ chung.'},
  3: {theme:'Học hỏi và biểu đạt', practice:'Dành thời gian học, viết, trao đổi ý tưởng và phản hồi.'},
  4: {theme:'Nền tảng và kỷ luật', practice:'Sắp xếp công việc, chọn thói quen bền vững và đánh giá tiến độ.'},
  5: {theme:'Thích nghi', practice:'Thử nghiệm nhỏ, đánh giá kết quả rồi điều chỉnh cách làm.'},
  6: {theme:'Trách nhiệm và chăm sóc', practice:'Cân bằng thời gian cho bản thân, gia đình và các cam kết.'},
  7: {theme:'Chiêm nghiệm', practice:'Ôn lại kinh nghiệm, học tập sâu và dành thời gian tĩnh lặng.'},
  8: {theme:'Tổ chức nguồn lực', practice:'Rà soát mục tiêu, nguồn lực và những việc có thể thực hiện.'},
  9: {theme:'Hoàn tất và tổng kết', practice:'Hoàn thiện việc dang dở, ghi lại bài học và chuẩn bị chu kỳ tiếp.'},
};

export function buildReportPeriods(numerology: FullNumerologyReport, tuvi: TuViChartReport, selectedDate: Date) {
  if (!Number.isFinite(selectedDate.getTime())) throw new Error('Ngày soi chiếu không hợp lệ.');
  const y = selectedDate.getFullYear(), m = selectedDate.getMonth();
  const date = new Date(y, m, selectedDate.getDate());
  const time = (d: Date) => calculateTimeNumbers(numerology.input.day, numerology.input.month, d);
  const day = calculateDailyAlignment(numerology, tuvi, date);
  const week = getSevenDaysEnergyRhythm(numerology, tuvi, date).map(d => ({ ...d, personalWeek: time(d.targetDate).personalWeekNumber }));
  const monthDays = new Date(y, m + 1, 0).getDate();
  const month = Array.from({length: monthDays}, (_, i) => calculateDailyAlignment(numerology, tuvi, new Date(y, m, i+1)));
  const months = Array.from({length:12}, (_, i) => {
    const d = new Date(y,i,1);
    return {month:i+1, year:y, ...time(d)};
  });
  const years = Array.from({length:9}, (_, i) => ({ year:y+i, ...time(new Date(y+i,0,1)) }));
  return { date, time:time(date), day, week, month, months, years, threeYears: years.slice(0,3), sixYears:years.slice(0,6) };
}
