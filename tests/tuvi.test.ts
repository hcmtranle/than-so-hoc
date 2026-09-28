import { describe, it, expect } from 'vitest';
import { convertSolar2Lunar, getCanChiYear, getCanChiMonth, getCanChiDay, getHourChiFromHour, LUC_THAP_HOA_GIAP } from '../src/utils/lunar';
import { getCungMenhThan, getCuc, getTuViPosition, calculateTuViChart } from '../src/utils/tuvi';

describe('Module 2 - Lá số Tử Vi Phương Đông Tests', () => {
  // 1. Chuyển đổi Dương sang Âm lịch: Tết Giáp Tý (02/02/1984)
  it('1. Chuyển đổi Dương sang Âm lịch ngày 02/02/1984 (Mùng 1 Tết Giáp Tý)', () => {
    const lunar = convertSolar2Lunar(2, 2, 1984);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(1);
    expect(lunar.year).toBe(1984);
    expect(lunar.isLeap).toBe(false);
  });

  // 2. Chuyển đổi Dương sang Âm lịch năm nhuận: Năm 2020 có tháng 4 nhuận
  it('2. Kiểm tra năm nhuận âm lịch 2020 (Tháng 4 nhuận)', () => {
    // 23/05/2020 là mùng 1 tháng 4 nhuận năm Canh Tý
    const lunar = convertSolar2Lunar(23, 5, 2020);
    // console.log('23/5/2020 lunar:', lunar);
    expect(lunar.day).toBe(1);
    expect(lunar.isLeap).toBe(true);
    expect(lunar.month).toBe(4);
  });

  // 3. Can Chi năm sinh
  it('3. Can Chi năm sinh chính xác', () => {
    expect(getCanChiYear(1984).full).toBe('Giáp Tý');
    expect(getCanChiYear(1985).full).toBe('Ất Sửu');
    expect(getCanChiYear(1990).full).toBe('Canh Ngọ');
    expect(getCanChiYear(2024).full).toBe('Giáp Thìn');
  });

  // 4. Can Chi tháng sinh
  it('4. Can Chi tháng sinh chuẩn xác', () => {
    // Năm Giáp Tý (1984), tháng 1 âm lịch luôn khởi Bính Dần
    const res = getCanChiMonth(1984, 1);
    expect(res.full).toBe('Bính Dần');
  });

  // 5. Xác định Chi giờ sinh theo giờ dương lịch
  it('5. Xác định Chi giờ sinh đúng khung 2 giờ', () => {
    expect(getHourChiFromHour(0).chi).toBe('Tý');
    expect(getHourChiFromHour(6).chi).toBe('Mão');
    expect(getHourChiFromHour(12).chi).toBe('Ngọ');
    expect(getHourChiFromHour(20).chi).toBe('Tuất');
  });

  // 6. Tra cứu Ngũ Hành Nạp Âm Lục Thập Hoa Giáp
  it('6. Tra cứu Ngũ Hành Nạp Âm chính xác', () => {
    expect(LUC_THAP_HOA_GIAP['Giáp Tý']?.menh).toBe('Hải Trung Kim');
    expect(LUC_THAP_HOA_GIAP['Ất Sửu']?.menh).toBe('Hải Trung Kim');
    expect(LUC_THAP_HOA_GIAP['Canh Ngọ']?.menh).toBe('Lộ Bàng Thổ');
    expect(LUC_THAP_HOA_GIAP['Nhâm Tuất']?.menh).toBe('Đại Hải Thủy');
  });

  // 7. Khởi Cung Mệnh & Cung Thân theo tháng âm và giờ sinh
  it('7. Khởi Cung Mệnh và Cung Thân chuẩn xác', () => {
    // Tháng 1 âm, giờ Tý: Tháng 1 ở Dần (2), đếm nghịch tới Tý (0 bước) -> Mệnh tại Dần (2)
    // Cung Thân: đếm thuận tới Tý (0 bước) -> Thân tại Dần (2) (Mệnh Thân đồng cung)
    const { menhIndex, thanIndex } = getCungMenhThan(1, 0);
    expect(menhIndex).toBe(2);
    expect(thanIndex).toBe(2);

    // Tháng 3 âm, giờ Ngọ (index 6):
    // Tháng 3 ở Thìn (4). Đếm nghịch 6 bước từ Thìn: 4 - 6 = -2 -> 10 (Tuất) -> Mệnh tại Tuất
    // Cung Thân: đếm thuận 6 bước từ Thìn: 4 + 6 = 10 (Tuất) -> Thân tại Tuất
    const res2 = getCungMenhThan(3, 6);
    expect(res2.menhIndex).toBe(10);
    expect(res2.thanIndex).toBe(10);
  });

  // 8. Khởi Cục (Ngũ Hành Cục)
  it('8. Khởi Cục đúng ngũ hành nạp âm cung Mệnh', () => {
    // Năm Giáp Tý (Can Giáp), Mệnh tại Dần (2):
    // Can tháng Dần là Bính -> Cung Mệnh là Bính Dần -> Lư Trung Hỏa -> Hỏa Lục Cục (6)
    const cucRes = getCuc('Giáp', 2);
    expect(cucRes.cuc).toBe('Hỏa Lục Cục');
    expect(cucRes.cucNumber).toBe(6);
  });

  // 9. Thuật toán An Sao Tử Vi
  it('9. An Sao Tử Vi theo Ngày âm và Cục', () => {
    // Mộc Tam Cục (cucNumber = 3), ngày mùng 6 âm lịch: 6 / 3 = 2 -> Khởi từ Dần đếm 2 cung -> Mão (3)
    const pos = getTuViPosition(6, 3);
    expect(pos).toBe(3);
  });

  // 10. Lập toàn bộ Lá số Tử Vi có giờ sinh
  it('10. Lập toàn bộ Lá số Tử Vi đầy đủ 12 cung và 14 chính tinh', () => {
    const chart = calculateTuViChart('Nguyễn Văn An', 10, 3, 1985, 8, 'Nam');
    expect(chart.info.hasBirthHour).toBe(true);
    expect(chart.cungs.length).toBe(12);

    // Kiểm tra có chính tinh Tử Vi và Thiên Phủ
    let hasTuVi = false;
    let hasThienPhu = false;
    for (const c of chart.cungs) {
      if (c.chinhTinh.some((s) => s.name === 'Tử Vi')) hasTuVi = true;
      if (c.chinhTinh.some((s) => s.name === 'Thiên Phủ')) hasThienPhu = true;
    }
    expect(hasTuVi).toBe(true);
    expect(hasThienPhu).toBe(true);

    // Có cung Mệnh và cung Thân
    const menhCung = chart.cungs.find((c) => c.isMenh);
    const thanCung = chart.cungs.find((c) => c.isThan);
    expect(menhCung).toBeDefined();
    expect(thanCung).toBeDefined();
  });

  // 11. Xử lý trường hợp không có giờ sinh
  it('11. Xử lý khi người dùng không biết giờ sinh', () => {
    const chart = calculateTuViChart('Trần Thị Bình', 15, 8, 1990, undefined, 'Nữ');
    expect(chart.info.hasBirthHour).toBe(false);
    expect(chart.warning).toBeDefined();
    expect(chart.warning).toContain('không rõ giờ sinh');
  });
});
