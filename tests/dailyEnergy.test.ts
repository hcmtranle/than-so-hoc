import { describe, it, expect } from 'vitest';
import { generateFullNumerology } from '../src/utils/numerology';
import { calculateTuViChart } from '../src/utils/tuvi';
import {
  calculateDailyAlignment,
  extractElement,
  getElementalRelationship,
  getSevenDaysEnergyRhythm,
} from '../src/utils/dailyEnergy';

describe('Tính năng Điều Chỉnh Bản Thân - Daily Energy & Self Alignment Tests', () => {
  const numReport = generateFullNumerology('Trần Thị Thu Hương', 2, 11, 1989, '');
  const tuviReport = calculateTuViChart('Trần Thị Thu Hương', 2, 11, 1989, 8, 'Nữ');

  it('1. Rút trích đúng ngũ hành từ bản mệnh Lục Thập Hoa Giáp', () => {
    expect(extractElement('Lộ Bàng Thổ')).toBe('Thổ');
    expect(extractElement('Hải Trung Kim')).toBe('Kim');
    expect(extractElement('Đại Lâm Mộc')).toBe('Mộc');
    expect(extractElement('Trường Lưu Thủy')).toBe('Thủy');
    expect(extractElement('Sơn Đầu Hỏa')).toBe('Hỏa');
  });

  it('2. Tính toán chính xác mối quan hệ ngũ hành Đông phương', () => {
    // Thổ sinh Kim -> user Thổ, day Kim -> Sinh xuất
    const rel1 = getElementalRelationship('Kim', 'Thổ');
    expect(rel1.relationship).toBe('Sinh xuất');

    // Hỏa sinh Thổ -> day Hỏa, user Thổ -> Sinh nhập
    const rel2 = getElementalRelationship('Hỏa', 'Thổ');
    expect(rel2.relationship).toBe('Sinh nhập');

    // Thổ gặp Thổ -> Tỷ hòa
    const rel3 = getElementalRelationship('Thổ', 'Thổ');
    expect(rel3.relationship).toBe('Tỷ hòa');

    // Mộc khắc Thổ -> day Mộc, user Thổ -> Khắc nhập
    const rel4 = getElementalRelationship('Mộc', 'Thổ');
    expect(rel4.relationship).toBe('Khắc nhập');

    // Thổ khắc Thủy -> user Thổ, day Thủy -> Khắc xuất
    const rel5 = getElementalRelationship('Thủy', 'Thổ');
    expect(rel5.relationship).toBe('Khắc xuất');
  });

  it('3. Tính toán năng lượng ngày cá nhân đầy đủ và hợp lệ', () => {
    const targetDate = new Date(2026, 9, 2); // 02/10/2026
    const alignment = calculateDailyAlignment(numReport, tuviReport, targetDate);

    expect(alignment.personalDay).toBeGreaterThanOrEqual(1);
    expect(alignment.personalDay).toBeLessThanOrEqual(9);
    expect(alignment.dayTheme).toBeTruthy();
    expect(alignment.positives.length).toBeGreaterThan(0);
    expect(alignment.cautions.length).toBeGreaterThan(0);
    expect(alignment.microPractice.steps.length).toBeGreaterThan(0);
    expect(alignment.contributionGuidance.coreMessage).toBeTruthy();
    expect(alignment.contributionGuidance.dailyAffirmation).toBeTruthy();

    // 4 Trục năng lượng phải nằm trong khoảng 0-100
    expect(alignment.vectors.mental.score).toBeGreaterThanOrEqual(0);
    expect(alignment.vectors.mental.score).toBeLessThanOrEqual(100);
    expect(alignment.vectors.action.score).toBeGreaterThanOrEqual(0);
    expect(alignment.vectors.action.score).toBeLessThanOrEqual(100);
    expect(alignment.vectors.emotional.score).toBeGreaterThanOrEqual(0);
    expect(alignment.vectors.emotional.score).toBeLessThanOrEqual(100);
    expect(alignment.vectors.spiritual.score).toBeGreaterThanOrEqual(0);
    expect(alignment.vectors.spiritual.score).toBeLessThanOrEqual(100);
  });

  it('4. Dự báo nhịp năng lượng 7 ngày liên tiếp', () => {
    const rhythm = getSevenDaysEnergyRhythm(numReport, tuviReport, new Date(2026, 9, 2));
    expect(rhythm.length).toBe(7);
    for (let i = 0; i < 7; i++) {
      expect(rhythm[i].personalDay).toBeGreaterThanOrEqual(1);
      expect(rhythm[i].personalDay).toBeLessThanOrEqual(9);
    }
  });
});
