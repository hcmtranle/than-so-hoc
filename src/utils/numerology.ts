/**
 * Module 1 - Thần số học Pythagoras
 * Nguồn: "Thay đổi cuộc sống với Nhân số học" - Lê Đỗ Quỳnh Hương & David A. Phillips
 * Phép tính 100% bằng code thuần túy, cố định và xác định.
 */

import numerologyKnowledge from '../data/numerologyKnowledge.json';

// Bảng quy đổi chữ cái chuẩn Pythagoras
export const LETTER_TO_NUMBER: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const STANDARD_VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/**
 * Chuẩn hóa tên tiếng Việt: bỏ dấu, Đ -> D, loại ký tự không phải chữ cái, viết hoa.
 */
export function normalizeVietnameseName(name: string): string {
  if (!name) return '';
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Phân tích âm tiết để xác định chữ cái nào là nguyên âm (Vowel) hay phụ âm (Consonant).
 * Quy tắc chữ Y:
 * - Theo PDF trang 316: "Trong tiếng Việt, chữ Y luôn được đọc là /i/, nên chữ Y được xếp vào nhóm nguyên âm"
 * - Tuy nhiên, theo quy chuẩn âm tiết Thần số học quốc tế và yêu cầu đề bài: "coi Y là nguyên âm khi không có nguyên âm nào khác trong âm tiết"
 *   hoặc khi Y đóng vai trò âm sắc nguyên âm chính (như QUỲNH, Y, MY, THỦY).
 * Hàm này kiểm tra âm tiết: nếu có chữ Y, kiểm tra xem âm tiết có các nguyên âm A, E, I, O, U không.
 * Nếu không có -> Y chắc chắn là nguyên âm.
 * Nếu có chữ Q đứng trước U (như QUYNH, QUANG): 'QU' tính Q phụ âm, U đi cùng, nếu sau đó là Y thì Y là nguyên âm chính.
 */
export function analyzeVowelsAndConsonants(word: string): { letter: string; isVowel: boolean; value: number }[] {
  const letters = word.split('');
  const hasStandardVowels = letters.some((c) => STANDARD_VOWELS.has(c));

  return letters.map((char, index) => {
    const val = LETTER_TO_NUMBER[char] || 0;
    if (STANDARD_VOWELS.has(char)) {
      return { letter: char, isVowel: true, value: val };
    }
    if (char === 'Y') {
      // Nếu âm tiết không có A, E, I, O, U -> Y là nguyên âm (ví dụ: MY, LY, VY, Y)
      if (!hasStandardVowels) {
        return { letter: char, isVowel: true, value: val };
      }
      // Trường hợp như QUỲNH (Q-U-Y-N-H): U sau Q thường là bán âm, Y là nguyên âm chính (theo PDF trang 315)
      const prevChar = index > 0 ? letters[index - 1] : '';
      if (prevChar === 'U' && index > 1 && letters[index - 2] === 'Q') {
        return { letter: char, isVowel: true, value: val };
      }
      // Nếu âm tiết đã có nguyên âm khác đứng cạnh mà Y đóng vai trò bán âm phụ âm cuối (như NGUYEN, MAY): Y tính là phụ âm
      return { letter: char, isVowel: false, value: val };
    }
    return { letter: char, isVowel: false, value: val };
  });
}

export interface ReductionResult {
  finalNumber: number;
  intermediateSteps: number[];
  karmicDebt?: string; // 13/4, 14/5, 16/7, 19/1
  masterNumber?: number; // 11, 22, 33
  formatted: string;
}

/**
 * Rút gọn số theo nguyên tắc Thần số học Pythagoras.
 * Lưu lại các bước trung gian để phát hiện Nợ nghiệp (13, 14, 16, 19).
 * Giữ lại số Bậc thầy 11, 22, 33 nếu keepMaster = true.
 */
export function reduceNumber(
  num: number,
  options: { keepMaster?: boolean; keepTen?: boolean; isLifePath?: boolean; isDayNumber?: boolean } = {}
): ReductionResult {
  const keepMaster = options.keepMaster !== false;
  const keepTen = options.keepTen === true; // Chỉ giữ 10 khi được yêu cầu rõ ràng
  const steps: number[] = [num];
  let current = num;
  let detectedDebt: string | undefined;

  // Kiểm tra nợ nghiệp ngay từ số ban đầu
  if ([13, 14, 16, 19].includes(current)) {
    const targetMap: Record<number, string> = { 13: '13/4', 14: '14/5', 16: '16/7', 19: '19/1' };
    detectedDebt = targetMap[current];
  }

  while (current > 9) {
    if (keepMaster && (current === 11 || current === 22 || current === 33)) {
      break;
    }
    if (keepTen && current === 10) {
      break;
    }
    const sumDigits = String(current)
      .split('')
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    steps.push(sumDigits);

    if (!detectedDebt && [13, 14, 16, 19].includes(sumDigits)) {
      const targetMap: Record<number, string> = { 13: '13/4', 14: '14/5', 16: '16/7', 19: '19/1' };
      detectedDebt = targetMap[sumDigits];
    }
    current = sumDigits;
  }

  let formatted = String(current);
  if (current === 22 && (options.isLifePath || options.isDayNumber)) {
    formatted = '22/4';
  }

  return {
    finalNumber: current,
    intermediateSteps: steps,
    karmicDebt: detectedDebt,
    masterNumber: [11, 22, 33].includes(current) ? current : undefined,
    formatted,
  };
}

/**
 * Tính Con số chủ đạo (Life Path Number) theo công thức chuẩn:
 * Rút gọn riêng ngày, riêng tháng, riêng năm rồi cộng lại và rút gọn tiếp;
 * giữ các số Bậc thầy 11, 22 (ghi 22/4), 33.
 * Kiểm tra chuẩn: ngày 10/03/1985 -> Ngày 10 (1+0=1) + Tháng 3 (3) + Năm 1985 (1+9+8+5=23 -> 5) = 1 + 3 + 5 = 9.
 */
export function calculateLifePath(day: number, month: number, year: number): ReductionResult {
  const rDay = reduceNumber(day, { keepMaster: true, keepTen: false });
  const rMonth = reduceNumber(month, { keepMaster: true, keepTen: false });
  const rYear = reduceNumber(year, { keepMaster: true, keepTen: false });

  const total = rDay.finalNumber + rMonth.finalNumber + rYear.finalNumber;
  const result = reduceNumber(total, { keepMaster: true, keepTen: true, isLifePath: true });

  // Kiểm tra nếu nợ nghiệp xuất hiện ở rDay, rMonth, rYear hoặc total
  if (!result.karmicDebt) {
    for (const step of [rDay.finalNumber, rMonth.finalNumber, rYear.finalNumber, total, ...result.intermediateSteps]) {
      if ([13, 14, 16, 19].includes(step)) {
        const debtMap: Record<number, string> = { 13: '13/4', 14: '14/5', 16: '16/7', 19: '19/1' };
        result.karmicDebt = debtMap[step];
        break;
      }
    }
  }

  return result;
}

/**
 * Tính Con số ngày sinh (Day Number):
 * - Ngày 1 đến 11: giữ nguyên
 * - Ngày 22: ghi 22/4
 * - Ngày >= 12 khác: cộng các chữ số lại (12 -> 3, 23 -> 5, 29 -> 11, ...)
 */
export function calculateDayNumber(day: number): ReductionResult {
  if (day >= 1 && day <= 11) {
    return {
      finalNumber: day,
      intermediateSteps: [day],
      karmicDebt: undefined,
      formatted: String(day),
    };
  }
  if (day === 22) {
    return {
      finalNumber: 22,
      intermediateSteps: [22],
      karmicDebt: undefined,
      masterNumber: 22,
      formatted: '22/4',
    };
  }
  return reduceNumber(day, { keepMaster: true, keepTen: true, isDayNumber: true });
}

export interface NameAnalysisResult {
  normalizedFullName: string;
  soulNumber: ReductionResult;       // Số linh hồn (nguyên âm)
  personalityNumber: ReductionResult; // Số nhân cách / biểu đạt (phụ âm)
  destinyNumber: ReductionResult;    // Số sứ mệnh (tổng họ tên)
  karmicLessons: number[];           // Các số thiếu từ 1 đến 9 trong tên
  letterDetails: { word: string; letters: { letter: string; isVowel: boolean; value: number }[] }[];
}

/**
 * Tính các chỉ số theo tên: Linh hồn, Nhân cách, Sứ mệnh và Bài học nghiệp quả.
 */
export function analyzeName(fullName: string): NameAnalysisResult {
  const normalized = normalizeVietnameseName(fullName);
  const words = normalized.split(/\s+/).filter(Boolean);

  let totalSoul = 0;
  let totalPersonality = 0;
  const presentNumbers = new Set<number>();
  const letterDetails: NameAnalysisResult['letterDetails'] = [];

  for (const w of words) {
    const analysis = analyzeVowelsAndConsonants(w);
    letterDetails.push({ word: w, letters: analysis });
    for (const item of analysis) {
      if (item.value > 0) {
        presentNumbers.add(item.value);
        if (item.isVowel) {
          totalSoul += item.value;
        } else {
          totalPersonality += item.value;
        }
      }
    }
  }

  const soulNumber = reduceNumber(totalSoul, { keepMaster: true, keepTen: true });
  const personalityNumber = reduceNumber(totalPersonality, { keepMaster: true, keepTen: true });
  const totalDestiny = totalSoul + totalPersonality;
  const destinyNumber = reduceNumber(totalDestiny, { keepMaster: true, keepTen: true, isLifePath: false });

  // Bài học nghiệp quả: Các số 1..9 không có trong tên
  const karmicLessons: number[] = [];
  for (let i = 1; i <= 9; i++) {
    if (!presentNumbers.has(i)) {
      karmicLessons.push(i);
    }
  }

  return {
    normalizedFullName: normalized,
    soulNumber,
    personalityNumber,
    destinyNumber,
    karmicLessons,
    letterDetails,
  };
}

/**
 * Lập biểu đồ ngày sinh 3x3 và đếm tần suất từng số (1-9).
 * Vị trí cố định:
 * 3  6  9
 * 2  5  8
 * 1  4  7
 */
export interface BirthChartMatrix {
  counts: Record<number, number>;
  matrix: number[][]; // [ [3,6,9], [2,5,8], [1,4,7] ]
  isolatedNumbers: number[]; // Các số bị cô lập (1, 3, 7, 9)
}

export function buildBirthChart(day: number, month: number, year: number): BirthChartMatrix {
  const dateStr = `${day}${month}${year}`;
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };

  for (const ch of dateStr) {
    const digit = parseInt(ch, 10);
    if (digit >= 1 && digit <= 9) {
      counts[digit] = (counts[digit] || 0) + 1;
    }
  }

  const matrix = [
    [counts[3], counts[6], counts[9]],
    [counts[2], counts[5], counts[8]],
    [counts[1], counts[4], counts[7]],
  ];

  // Phát hiện số bị cô lập (ốc đảo 1, 3, 7, 9):
  // - Số 1 cô lập khi counts[1] > 0 và thiếu 2, 4, 5 (counts[2]===0 && counts[4]===0 && counts[5]===0)
  // - Số 3 cô lập khi counts[3] > 0 và thiếu 2, 5, 6 (counts[2]===0 && counts[5]===0 && counts[6]===0)
  // - Số 7 cô lập khi counts[7] > 0 và thiếu 4, 5, 8 (counts[4]===0 && counts[5]===0 && counts[8]===0)
  // - Số 9 cô lập khi counts[9] > 0 và thiếu 5, 6, 8 (counts[5]===0 && counts[6]===0 && counts[8]===0)
  const isolatedNumbers: number[] = [];
  if (counts[1] > 0 && counts[2] === 0 && counts[4] === 0 && counts[5] === 0) isolatedNumbers.push(1);
  if (counts[3] > 0 && counts[2] === 0 && counts[5] === 0 && counts[6] === 0) isolatedNumbers.push(3);
  if (counts[7] > 0 && counts[4] === 0 && counts[5] === 0 && counts[8] === 0) isolatedNumbers.push(7);
  if (counts[9] > 0 && counts[5] === 0 && counts[6] === 0 && counts[8] === 0) isolatedNumbers.push(9);

  return { counts, matrix, isolatedNumbers };
}

/**
 * Nhận diện 15 mũi tên chỉ đặc điểm (7 cặp mạnh/trống + 1-2-3)
 */
export interface ArrowStatus {
  key: string;
  name: string;
  type: 'present' | 'absent';
  description: string;
  action?: string;
  pages: string;
}

export function detectArrows(counts: Record<number, number>): ArrowStatus[] {
  const arrows: ArrowStatus[] = [];
  const knowledge = numerologyKnowledge.arrows as Record<string, any>;

  const checkTriplet = (key: string, a: number, b: number, c: number) => {
    const k = knowledge[key];
    if (!k) return;
    const hasA = counts[a] > 0;
    const hasB = counts[b] > 0;
    const hasC = counts[c] > 0;

    if (hasA && hasB && hasC) {
      if (k.present) {
        arrows.push({
          key,
          name: k.present.name,
          type: 'present',
          description: k.present.description,
          pages: k.present.pages,
        });
      }
    } else if (!hasA && !hasB && !hasC) {
      if (k.absent) {
        arrows.push({
          key,
          name: k.absent.name,
          type: 'absent',
          description: k.absent.description,
          action: k.absent.action,
          pages: k.absent.pages,
        });
      }
    }
  };

  checkTriplet('1-5-9', 1, 5, 9);
  checkTriplet('3-5-7', 3, 5, 7);
  checkTriplet('3-6-9', 3, 6, 9);
  checkTriplet('2-5-8', 2, 5, 8);
  checkTriplet('1-4-7', 1, 4, 7);
  checkTriplet('4-5-6', 4, 5, 6);
  checkTriplet('7-8-9', 7, 8, 9);

  // Mũi tên 1-2-3 (chỉ có chiều hiện diện)
  if (counts[1] > 0 && counts[2] > 0 && counts[3] > 0) {
    const k = knowledge['1-2-3'];
    if (k && k.present) {
      arrows.push({
        key: '1-2-3',
        name: k.present.name,
        type: 'present',
        description: k.present.description,
        pages: k.present.pages,
      });
    }
  }

  return arrows;
}

/**
 * Tính 4 đỉnh cao Kim tự tháp và 4 thử thách cuộc đời (PDF Phần 11).
 * Công thức tuổi:
 * Đỉnh 1 = 36 - [Số chủ đạo]
 * Đỉnh 2 = Đỉnh 1 + 9
 * Đỉnh 3 = Đỉnh 2 + 9
 * Đỉnh 4 = Đỉnh 3 + 9
 */
export interface PyramidPeak {
  peakNumber: number; // 1, 2, 3, 4
  age: number;
  targetYear: number;
  value: number;
  formatted: string;
  meaning: string;
  challengeValue: number;
}

export function calculatePyramids(
  day: number,
  month: number,
  year: number,
  lifePathNumber: number
): PyramidPeak[] {
  // Bước 1: Rút gọn ngày, tháng, năm về 1 chữ số (1-9) làm chân đế
  const rDay = reduceNumber(day, { keepMaster: false }).finalNumber;
  const rMonth = reduceNumber(month, { keepMaster: false }).finalNumber;
  const rYear = reduceNumber(year, { keepMaster: false }).finalNumber;

  // Bước 2: 3 chân đế: Chân 1 = Tháng, Chân 2 = Ngày, Chân 3 = Năm
  const base1 = rMonth;
  const base2 = rDay;
  const base3 = rYear;

  // Bước 3: Đỉnh 1 và 2 (cộng thành 1 chữ số 1-9)
  const peak1Val = reduceNumber(base1 + base2, { keepMaster: false }).finalNumber;
  const peak2Val = reduceNumber(base2 + base3, { keepMaster: false }).finalNumber;

  // Bước 4: Đỉnh 3 và 4 (giữ nguyên 10, 11 nếu đạt được theo PDF trang 291)
  const sum3 = peak1Val + peak2Val;
  const peak3Val = (sum3 === 10 || sum3 === 11) ? sum3 : reduceNumber(sum3, { keepMaster: false }).finalNumber;

  const sum4 = base1 + base3;
  const peak4Val = (sum4 === 10 || sum4 === 11) ? sum4 : reduceNumber(sum4, { keepMaster: false }).finalNumber;

  // 4 Thử thách cuộc đời
  const chal1 = Math.abs(base1 - base2);
  const chal2 = Math.abs(base2 - base3);
  const chal3 = Math.abs(chal1 - chal2);
  const chal4 = Math.abs(base1 - base3);

  // Mốc tuổi
  const numForAge = lifePathNumber === 22 ? 4 : lifePathNumber;
  const age1 = 36 - numForAge;
  const age2 = age1 + 9;
  const age3 = age2 + 9;
  const age4 = age3 + 9;

  const peakMeanings = (numerologyKnowledge.pyramids as any).peakMeanings;

  return [
    {
      peakNumber: 1,
      age: age1,
      targetYear: year + age1,
      value: peak1Val,
      formatted: String(peak1Val),
      meaning: peakMeanings[String(peak1Val)] || '',
      challengeValue: chal1,
    },
    {
      peakNumber: 2,
      age: age2,
      targetYear: year + age2,
      value: peak2Val,
      formatted: String(peak2Val),
      meaning: peakMeanings[String(peak2Val)] || '',
      challengeValue: chal2,
    },
    {
      peakNumber: 3,
      age: age3,
      targetYear: year + age3,
      value: peak3Val,
      formatted: String(peak3Val),
      meaning: peakMeanings[String(peak3Val)] || '',
      challengeValue: chal3,
    },
    {
      peakNumber: 4,
      age: age4,
      targetYear: year + age4,
      value: peak4Val,
      formatted: String(peak4Val),
      meaning: peakMeanings[String(peak4Val)] || '',
      challengeValue: chal4,
    },
  ];
}

/**
 * Tính Năm thế giới (WYN) và Năm cá nhân (PYN) theo công thức trang 263:
 * PYN = [WYN] + [Tháng sinh] + [Ngày sinh]
 * Cùng Tháng cá nhân, Ngày cá nhân, Tuần cá nhân theo ngày tra cứu (mặc định hiện tại).
 */
export interface TimeSpecificNumbers {
  worldYearNumber: number;
  personalYearNumber: number;
  personalMonthNumber: number;
  personalDayNumber: number;
  personalWeekNumber: number;
  yearDescription: string;
}

export function calculateTimeNumbers(
  birthDay: number,
  birthMonth: number,
  targetDate: Date = new Date()
): TimeSpecificNumbers {
  const currentYear = targetDate.getFullYear();
  const currentMonth = targetDate.getMonth() + 1;
  const currentDay = targetDate.getDate();

  // WYN = tổng các chữ số năm hiện tại rút gọn về 1-9
  const wyn = reduceNumber(currentYear, { keepMaster: false }).finalNumber;

  // PYN = [WYN] + [Tháng sinh] + [Ngày sinh] rút gọn về 1-9
  const sumPYN = wyn + birthMonth + birthDay;
  const pyn = reduceNumber(sumPYN, { keepMaster: false }).finalNumber;

  // Tháng cá nhân = PYN + Tháng hiện tại rút gọn
  const pmn = reduceNumber(pyn + currentMonth, { keepMaster: false }).finalNumber;

  // Ngày cá nhân = Tháng cá nhân + Ngày hiện tại rút gọn
  const pdn = reduceNumber(pmn + currentDay, { keepMaster: false }).finalNumber;

  // Tuần cá nhân = Rút gọn (PYN + Số tuần trong năm)
  const oneJan = new Date(targetDate.getFullYear(), 0, 1);
  const numberOfDays = Math.floor((targetDate.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil((numberOfDays + oneJan.getDay() + 1) / 7);
  const pwn = reduceNumber(pyn + weekNumber, { keepMaster: false }).finalNumber;

  const yearDesc = ((numerologyKnowledge.personalYear as any).years || {})[String(pyn)] || '';

  return {
    worldYearNumber: wyn,
    personalYearNumber: pyn,
    personalMonthNumber: pmn,
    personalDayNumber: pdn,
    personalWeekNumber: pwn,
    yearDescription: yearDesc,
  };
}

/**
 * Tổng hợp toàn bộ Thần số học
 */
export interface FullNumerologyReport {
  input: {
    fullName: string;
    aliasName?: string;
    day: number;
    month: number;
    year: number;
  };
  lifePath: ReductionResult;
  dayNumber: ReductionResult;
  attitudeNumber: ReductionResult;
  maturityNumber: ReductionResult;
  nameAnalysis: NameAnalysisResult;
  aliasAnalysis?: NameAnalysisResult;
  birthChart: BirthChartMatrix;
  arrows: ArrowStatus[];
  pyramids: PyramidPeak[];
  timeNumbers: TimeSpecificNumbers;
  allKarmicDebts: string[];
}

export function generateFullNumerology(
  fullName: string,
  day: number,
  month: number,
  year: number,
  aliasName?: string,
  targetDate: Date = new Date()
): FullNumerologyReport {
  const lifePath = calculateLifePath(day, month, year);
  const dayNumber = calculateDayNumber(day);
  const nameAnalysis = analyzeName(fullName);
  const aliasAnalysis = aliasName ? analyzeName(aliasName) : undefined;

  // Số thái độ = Ngày + Tháng
  const attitudeNumber = reduceNumber(day + month, { keepMaster: false });
  // Số trưởng thành = Chủ đạo + Sứ mệnh
  const maturityNumber = reduceNumber(lifePath.finalNumber + nameAnalysis.destinyNumber.finalNumber, { keepMaster: true });

  const birthChart = buildBirthChart(day, month, year);
  const arrows = detectArrows(birthChart.counts);
  const pyramids = calculatePyramids(day, month, year, lifePath.finalNumber);
  const timeNumbers = calculateTimeNumbers(day, month, targetDate);

  // Tổng hợp tất cả Nợ nghiệp được phát hiện ở các chỉ số
  const debts = new Set<string>();
  if (lifePath.karmicDebt) debts.add(lifePath.karmicDebt);
  if (dayNumber.karmicDebt) debts.add(dayNumber.karmicDebt);
  if (nameAnalysis.soulNumber.karmicDebt) debts.add(nameAnalysis.soulNumber.karmicDebt);
  if (nameAnalysis.personalityNumber.karmicDebt) debts.add(nameAnalysis.personalityNumber.karmicDebt);
  if (nameAnalysis.destinyNumber.karmicDebt) debts.add(nameAnalysis.destinyNumber.karmicDebt);

  return {
    input: { fullName, aliasName, day, month, year },
    lifePath,
    dayNumber,
    attitudeNumber,
    maturityNumber,
    nameAnalysis,
    aliasAnalysis,
    birthChart,
    arrows,
    pyramids,
    timeNumbers,
    allKarmicDebts: Array.from(debts),
  };
}
