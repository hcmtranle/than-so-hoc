import { describe, it, expect } from 'vitest';
import { analyzeDualBirth } from '../src/utils/dualBirthHarmonization';
import { generateAccessCode, registerUser, loginWithAccessCode } from '../src/server/authStore';

describe('Dual Birth Harmonization Algorithm', () => {
  it('correctly handles identical birthdates with 100% harmony', () => {
    const report = analyzeDualBirth(
      'Trần Thị Thu Hương',
      { day: 2, month: 11, year: 1989, hour: 8 },
      { day: 2, month: 11, year: 1989 },
      '',
      'Nữ'
    );

    expect(report.hasDualBirth).toBe(false);
    expect(report.harmonyAnalysis.harmonyScore).toBe(100);
    expect(report.harmonyAnalysis.energyDynamic).toBe('Đồng điệu hoàn hảo');
  });

  it('calculates weighted resonance and dynamic for 2 different birthdates', () => {
    const report = analyzeDualBirth(
      'Nguyễn Văn A',
      { day: 2, month: 11, year: 1989, hour: 8 }, // Real date
      { day: 15, month: 10, year: 1989 },        // Document date
      'Quỳnh',
      'Nam'
    );

    expect(report.hasDualBirth).toBe(true);
    expect(report.docBirth).toBeDefined();
    expect(report.docNumerology).toBeDefined();
    expect(report.harmonyAnalysis.coreWeight.realWeight).toBe(70);
    expect(report.harmonyAnalysis.coreWeight.docWeight).toBe(30);
    expect(report.harmonyAnalysis.harmonyScore).toBeGreaterThanOrEqual(0);
    expect(report.harmonyAnalysis.harmonyScore).toBeLessThanOrEqual(100);
    expect(report.harmonyAnalysis.dualPersonaDescription).toBeDefined();
    expect(report.harmonyAnalysis.actionAdvice.length).toBeGreaterThan(0);
  });
});

describe('User Authentication & Access Code Store', () => {
  it('generates valid access code format TSH-XXXX-YYYY', () => {
    const code = generateAccessCode();
    expect(code).toMatch(/^TSH-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });
});
