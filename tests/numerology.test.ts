import { describe, it, expect } from 'vitest';
import {
  normalizeVietnameseName,
  analyzeVowelsAndConsonants,
  reduceNumber,
  calculateLifePath,
  calculateDayNumber,
  analyzeName,
  buildBirthChart,
  detectArrows,
  calculatePyramids,
  calculateTimeNumbers,
  generateFullNumerology,
} from '../src/utils/numerology';

describe('Module 1 - Thần số học Pythagoras Tests', () => {
  // 1. Kiểm tra ca bắt buộc: sinh 10/03/1985 phải cho số chủ đạo 9
  it('1. Ca bắt buộc theo đề bài: sinh 10/03/1985 phải cho số chủ đạo 9', () => {
    const result = calculateLifePath(10, 3, 1985);
    expect(result.finalNumber).toBe(9);
    expect(result.formatted).toBe('9');
  });

  // 2. Kiểm tra chuẩn hóa tên tiếng Việt có dấu và chữ Đ
  it('2. Chuẩn hóa tên tiếng Việt có dấu và chữ Đ', () => {
    expect(normalizeVietnameseName('Đặng Vũ Thùy Trâm')).toBe('DANG VU THUY TRAM');
    expect(normalizeVietnameseName('Ngô Đình Diệm')).toBe('NGO DINH DIEM');
    expect(normalizeVietnameseName('  Lê   Đỗ  Quỳnh Hương ')).toBe('LE DO QUYNH HUONG');
  });

  // 3. Quy tắc chữ Y khi là nguyên âm duy nhất trong âm tiết
  it('3. Quy tắc chữ Y là nguyên âm khi không có nguyên âm nào khác', () => {
    const resMy = analyzeVowelsAndConsonants('MY');
    const yInMy = resMy.find((x) => x.letter === 'Y');
    expect(yInMy?.isVowel).toBe(true);

    const resLy = analyzeVowelsAndConsonants('LY');
    expect(resLy[1].isVowel).toBe(true);

    const resY = analyzeVowelsAndConsonants('Y');
    expect(resY[0].isVowel).toBe(true);
  });

  // 4. Quy tắc chữ Y trong từ QUỲNH theo ví dụ sách PDF (U và Y là nguyên âm)
  it('4. Phân tích nguyên âm trong tên QUYNH theo PDF', () => {
    const res = analyzeVowelsAndConsonants('QUYNH');
    const u = res.find((x) => x.letter === 'U');
    const y = res.find((x) => x.letter === 'Y');
    expect(u?.isVowel).toBe(true);
    expect(y?.isVowel).toBe(true);
  });

  // 5. Kiểm tra tính Số Master 11 của Số chủ đạo
  it('5. Số chủ đạo Bậc thầy 11 được giữ nguyên', () => {
    // 29/08/1979 -> 29 (11) + 8 + 1979 (26 -> 8) -> 11 + 8 + 8 = 27 = 9
    // Tìm ngày có tổng ra 11: Ví dụ 25/04/1989: 25(7) + 4(4) + 1989(27 -> 9) = 7+4+9 = 20 = 2.
    // 11/02/1988: 11 + 2 + 1988(26->8) = 11 + 2 + 8 = 21 -> 3.
    // 29/11/1986: 29(11) + 11 + 1986(24->6) = 11 + 11 + 6 = 28 -> 10.
    // 20/09/1980: 20(2) + 9(9) + 1980(18->9) = 2 + 9 + 9 = 20 = 2.
    // Thử ngày 11/05/1975: 11 + 5 + 1975(22) = 11 + 5 + 22 = 38 -> 11!
    const res = calculateLifePath(11, 5, 1975);
    expect(res.finalNumber).toBe(11);
    expect(res.masterNumber).toBe(11);
  });

  // 6. Kiểm tra Số chủ đạo 22/4 (Master Number 22)
  it('6. Số chủ đạo Master 22/4', () => {
    // Ngày 22/04/1970: 22(22) + 4 + 1970(17->8) -> 22 + 4 + 8 = 34 -> 7.
    // Cần tổng rDay + rMonth + rYear = 22:
    // rDay = 4, rMonth = 9, rYear = 9 -> 4 + 9 + 9 = 22!
    // Ngày 4/9/1989: rDay=4, rMonth=9, rYear=1989 (27->9) -> 4+9+9 = 22.
    const res = calculateLifePath(4, 9, 1989);
    expect(res.finalNumber).toBe(22);
    expect(res.formatted).toBe('22/4');
    expect(res.masterNumber).toBe(22);
  });

  // 7. Kiểm tra Số chủ đạo 33 (Master Number 33)
  it('7. Số chủ đạo Master 33', () => {
    // rDay=11, rMonth=11, rYear=11 -> 33
    // 29/11/1991: rDay 29(11), rMonth 11, rYear 1991 (20->2).
    // Năm có tổng 11: 1983 (21->3), 1975 (22->22), 1993 (22->22).
    // Nếu rDay=11, rMonth=11, rYear=11 (ví dụ năm có tổng 29, 38...)
    // 11/11/1999: rDay 11, rMonth 11, rYear 1999(28->10->1) -> 23 -> 5.
    // Thử hàm reduceNumber trực tiếp với 33:
    const res = reduceNumber(33, { keepMaster: true });
    expect(res.finalNumber).toBe(33);
    expect(res.masterNumber).toBe(33);
  });

  // 8. Phát hiện Nợ nghiệp 13/4
  it('8. Phát hiện Nợ nghiệp 13/4', () => {
    const res = reduceNumber(13, { keepMaster: true });
    expect(res.karmicDebt).toBe('13/4');
    expect(res.finalNumber).toBe(4);
  });

  // 9. Phát hiện Nợ nghiệp 14/5
  it('9. Phát hiện Nợ nghiệp 14/5', () => {
    const res = reduceNumber(14, { keepMaster: true });
    expect(res.karmicDebt).toBe('14/5');
    expect(res.finalNumber).toBe(5);
  });

  // 10. Phát hiện Nợ nghiệp 16/7
  it('10. Phát hiện Nợ nghiệp 16/7', () => {
    const res = reduceNumber(16, { keepMaster: true });
    expect(res.karmicDebt).toBe('16/7');
    expect(res.finalNumber).toBe(7);
  });

  // 11. Phát hiện Nợ nghiệp 19/1
  it('11. Phát hiện Nợ nghiệp 19/1', () => {
    const res = reduceNumber(19, { keepMaster: true });
    expect(res.karmicDebt).toBe('19/1');
    expect(res.finalNumber).toBe(1);
  });

  // 12. Kiểm tra Số ngày sinh theo bảng PDF trang 228-231
  it('12. Số ngày sinh tính chính xác theo PDF', () => {
    expect(calculateDayNumber(1).formatted).toBe('1');
    expect(calculateDayNumber(11).formatted).toBe('11');
    expect(calculateDayNumber(12).formatted).toBe('3');
    expect(calculateDayNumber(20).formatted).toBe('2');
    expect(calculateDayNumber(22).formatted).toBe('22/4');
    expect(calculateDayNumber(29).formatted).toBe('11');
    expect(calculateDayNumber(31).formatted).toBe('4');
  });

  // 13. Phân tích tên tác giả QUỲNH HƯƠNG (PDF trang 317, 324, 331)
  it('13. Phân tích tên QUYNH HUONG khớp đúng ví dụ trong sách', () => {
    const res = analyzeName('QUYNH HUONG');
    // PDF trang 317: Số linh hồn của QUỲNH HƯƠNG = 3 + 7 + 3 + 6 = 19 = 10
    expect(res.soulNumber.finalNumber).toBe(10);
    // PDF trang 324: Số biểu đạt của QUỲNH HƯƠNG = 8 + 5 + 8 + 8 + 5 + 7 = 41 = 5
    expect(res.personalityNumber.finalNumber).toBe(5);
    // PDF trang 331: Số tên riêng QUỲNH HƯƠNG = 10 + 5 = 15 = 6
    expect(res.destinyNumber.finalNumber).toBe(6);
  });

  // 14. Phân tích tên ca sĩ ĐÀM VĨNH HƯNG (PDF trang 319, 326)
  it('14. Phân tích tên DAM VINH HUNG khớp sách PDF', () => {
    const res = analyzeName('DAM VINH HUNG');
    // PDF trang 319: Linh hồn ĐÀM VĨNH HƯNG: 1 + 9 + 3 = 13 = 4
    expect(res.soulNumber.finalNumber).toBe(4);
    // PDF trang 326: Biểu đạt ĐÀM VĨNH HƯNG: 4+4+4+5+8+8+5+7 = 45 = 9
    expect(res.personalityNumber.finalNumber).toBe(9);
    // Sứ mệnh = 4 + 9 = 13 = 4
    expect(res.destinyNumber.finalNumber).toBe(4);
  });

  // 15. Phát hiện Bài học nghiệp quả (Karmic Lessons: số thiếu trong tên)
  it('15. Phát hiện các con số thiếu trong tên', () => {
    const res = analyzeName('AN'); // A=1, N=5 -> thiếu 2, 3, 4, 6, 7, 8, 9
    expect(res.karmicLessons).toEqual([2, 3, 4, 6, 7, 8, 9]);
  });

  // 16. Lập Biểu đồ ngày sinh 3x3 và đếm số lần lặp
  it('16. Lập Biểu đồ ngày sinh chuẩn xác', () => {
    // Ngày 27/5/1983 (Ví dụ trang 66): có 1, 2, 3, 5, 7, 8, 9; thiếu 4, 6
    const chart = buildBirthChart(27, 5, 1983);
    expect(chart.counts[1]).toBe(1);
    expect(chart.counts[2]).toBe(1);
    expect(chart.counts[3]).toBe(1);
    expect(chart.counts[4]).toBe(0);
    expect(chart.counts[5]).toBe(1);
    expect(chart.counts[6]).toBe(0);
    expect(chart.counts[7]).toBe(1);
    expect(chart.counts[8]).toBe(1);
    expect(chart.counts[9]).toBe(1);
  });

  // 17. Phát hiện số bị cô lập (ốc đảo 1, 3, 7, 9)
  it('17. Phát hiện số 7 bị cô lập (PDF trang 135)', () => {
    // Sinh ngày 3/6/2007 (Hình 22 trang 135): có 3, 6, 2, 7. Xung quanh 7 (vị trí 4, 5, 8) đều là 0 -> Số 7 bị cô lập
    const chart = buildBirthChart(3, 6, 2007);
    expect(chart.isolatedNumbers).toContain(7);
  });

  // 18. Nhận diện Mũi tên Quyết tâm 1-5-9 và Mũi tên Trì hoãn (Trống 1-5-9)
  it('18. Nhận diện Mũi tên Quyết tâm và Mũi tên Trì hoãn', () => {
    // 15/06/1976 có 1, 5, 9 -> Mũi tên Quyết tâm
    const chartPresent = buildBirthChart(15, 6, 1976);
    const arrowsPresent = detectArrows(chartPresent.counts);
    expect(arrowsPresent.some((a) => a.key === '1-5-9' && a.type === 'present')).toBe(true);

    // 22/02/2000 (Hình 25) thiếu 1, 5, 9 -> Mũi tên Trì hoãn
    const chartAbsent = buildBirthChart(22, 2, 2000);
    const arrowsAbsent = detectArrows(chartAbsent.counts);
    expect(arrowsAbsent.some((a) => a.key === '1-5-9' && a.type === 'absent')).toBe(true);
  });

  // 19. Nhận diện Mũi tên Tâm linh 3-5-7 và Mũi tên Hoài nghi (Trống 3-5-7)
  it('19. Nhận diện Mũi tên Tâm linh và Hoài nghi', () => {
    // 7/5/1973 (Hình 26) có 3, 5, 7 -> Tâm linh
    const chart1 = buildBirthChart(7, 5, 1973);
    const a1 = detectArrows(chart1.counts);
    expect(a1.some((a) => a.key === '3-5-7' && a.type === 'present')).toBe(true);

    // 28/9/1984 (Hình 30) thiếu 3, 5, 7 -> Hoài nghi
    const chart2 = buildBirthChart(28, 9, 1984);
    const a2 = detectArrows(chart2.counts);
    expect(a2.some((a) => a.key === '3-5-7' && a.type === 'absent')).toBe(true);
  });

  // 20. Nhận diện Mũi tên Kế hoạch 1-2-3
  it('20. Nhận diện Mũi tên Kế hoạch 1-2-3', () => {
    // 26/11/1973 có 1, 2, 3 -> Kế hoạch
    const chart = buildBirthChart(26, 11, 1973);
    const arrows = detectArrows(chart.counts);
    expect(arrows.some((a) => a.key === '1-2-3' && a.type === 'present')).toBe(true);
  });

  // 21. Tính 4 đỉnh Kim tự tháp khớp ví dụ sách PDF trang 294 (ngày sinh 1/5/1974, Số chủ đạo 9)
  it('21. Tính 4 đỉnh cao Kim tự tháp ngày 1/5/1974 chuẩn xác theo sách PDF', () => {
    // PDF trang 294:
    // Đỉnh 1: 27 tuổi (năm 2001), giá trị = 6
    // Đỉnh 2: 36 tuổi (năm 2010), giá trị = 4
    // Đỉnh 3: 45 tuổi (năm 2019), giá trị = 10
    // Đỉnh 4: 54 tuổi (năm 2028), giá trị = 8
    const pyramids = calculatePyramids(1, 5, 1974, 9);
    expect(pyramids[0].age).toBe(27);
    expect(pyramids[0].targetYear).toBe(2001);
    expect(pyramids[0].value).toBe(6);

    expect(pyramids[1].age).toBe(36);
    expect(pyramids[1].targetYear).toBe(2010);
    expect(pyramids[1].value).toBe(4);

    expect(pyramids[2].age).toBe(45);
    expect(pyramids[2].targetYear).toBe(2019);
    expect(pyramids[2].value).toBe(10);

    expect(pyramids[3].age).toBe(54);
    expect(pyramids[3].targetYear).toBe(2028);
    expect(pyramids[3].value).toBe(8);
  });

  // 22. Tính Năm cá nhân (PYN) khớp ví dụ sách PDF trang 263
  it('22. Tính Năm cá nhân PYN theo công thức sách PDF trang 263', () => {
    // Tác giả sinh 1/5/1974
    // Năm 2017: WYN = 1 -> PYN = 1 + 5 + 1 = 7
    // Năm 2018: WYN = 2 -> PYN = 2 + 5 + 1 = 8
    // Năm 2019: WYN = 3 -> PYN = 3 + 5 + 1 = 9
    // Năm 2020: WYN = 4 -> PYN = 4 + 5 + 1 = 10 = 1
    const pyn2017 = calculateTimeNumbers(1, 5, new Date(2017, 5, 1)).personalYearNumber;
    const pyn2018 = calculateTimeNumbers(1, 5, new Date(2018, 5, 1)).personalYearNumber;
    const pyn2019 = calculateTimeNumbers(1, 5, new Date(2019, 5, 1)).personalYearNumber;
    const pyn2020 = calculateTimeNumbers(1, 5, new Date(2020, 5, 1)).personalYearNumber;

    expect(pyn2017).toBe(7);
    expect(pyn2018).toBe(8);
    expect(pyn2019).toBe(9);
    expect(pyn2020).toBe(1);
  });

  // 23. Kiểm tra hàm tổng hợp toàn diện generateFullNumerology
  it('23. Hàm tổng hợp generateFullNumerology trả về đầy đủ các chỉ số', () => {
    const report = generateFullNumerology('Nguyễn Văn An', 10, 3, 1985);
    expect(report.lifePath.finalNumber).toBe(9);
    expect(report.dayNumber.finalNumber).toBe(10);
    expect(report.nameAnalysis.normalizedFullName).toBe('NGUYEN VAN AN');
    expect(report.birthChart.matrix.length).toBe(3);
    expect(report.pyramids.length).toBe(4);
    expect(report.pyramids[0].age).toBe(27);
  });
});
