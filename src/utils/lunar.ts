/**
 * Thuật toán chuyển đổi Dương lịch sang Âm lịch Việt Nam (Múi giờ UTC+7)
 * Sử dụng thư viện amlich.js chuẩn xác theo thuật toán thiên văn của TS. Hồ Ngọc Đức.
 * Đảm bảo tính toán chính xác sóc, tiết khí, tháng nhuận (UTC+7).
 */

// @ts-ignore
import { computeDateToLunarDate } from 'amlich.js';

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
  jd: number;
}

function INT(d: number): number {
  return Math.floor(d);
}

// Chuyển đổi ngày dương lịch sang số ngày Julian (JD)
export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

// Chuyển Dương lịch sang Âm lịch (Múi giờ UTC+7 mặc định)
export function convertSolar2Lunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone: number = 7
): LunarDate {
  const jd = jdFromDate(dd, mm, yy);
  const result = computeDateToLunarDate(dd, mm, yy, timeZone);
  return {
    day: result.lunarDay,
    month: result.lunarMonth,
    year: result.lunarYear,
    isLeap: Boolean(result.lunarLeap),
    jd,
  };
}

// Can Chi danh mục
export const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;

export type CanType = typeof THIEN_CAN[number];
export type ChiType = typeof DIA_CHI[number];
export type ElementType = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

/**
 * Tính Can Chi Năm (dựa trên năm Âm lịch)
 */
export function getCanChiYear(lunarYear: number): { can: CanType; chi: ChiType; full: string } {
  const canIndex = (lunarYear + 6) % 10;
  const chiIndex = (lunarYear + 8) % 12;
  const can = THIEN_CAN[canIndex >= 0 ? canIndex : canIndex + 10];
  const chi = DIA_CHI[chiIndex >= 0 ? chiIndex : chiIndex + 12];
  return { can, chi, full: `${can} ${chi}` };
}

/**
 * Tính Can Chi Tháng (theo Can năm và tháng âm lịch)
 * Giáp Kỷ khởi Bính Dần, Ất Canh khởi Mậu Dần, Bính Tân khởi Canh Dần, Đinh Nhâm khởi Nhâm Dần, Mậu Quý khởi Giáp Dần.
 */
export function getCanChiMonth(lunarYear: number, lunarMonth: number): { can: CanType; chi: ChiType; full: string } {
  const yearCanIndex = (lunarYear + 6) % 10;
  // Tháng Giêng luôn là Dần (index 2)
  const monthChiIndex = (lunarMonth + 1) % 12;
  // Can tháng Giêng (tháng 1):
  // Giáp (0), Kỷ (5) -> Bính (2)
  // Ất (1), Canh (6) -> Mậu (4)
  // Bính (2), Tân (7) -> Canh (6)
  // Đinh (3), Nhâm (8) -> Nhâm (8)
  // Mậu (4), Quý (9) -> Giáp (0)
  const startCanIndex = (yearCanIndex % 5) * 2 + 2;
  const monthCanIndex = (startCanIndex + (lunarMonth - 1)) % 10;

  const can = THIEN_CAN[monthCanIndex];
  const chi = DIA_CHI[monthChiIndex];
  return { can, chi, full: `${can} ${chi}` };
}

/**
 * Tính Can Chi Ngày (theo số ngày Julian JD)
 */
export function getCanChiDay(jd: number): { can: CanType; chi: ChiType; full: string } {
  const canIndex = (jd + 9) % 10;
  const chiIndex = (jd + 1) % 12;
  const can = THIEN_CAN[canIndex >= 0 ? canIndex : canIndex + 10];
  const chi = DIA_CHI[chiIndex >= 0 ? chiIndex : chiIndex + 12];
  return { can, chi, full: `${can} ${chi}` };
}

/**
 * Tính Can Chi Giờ (theo Can ngày và Chi giờ sinh)
 * Giờ Tý (23h - 1h), Sửu (1h - 3h), Dần (3h - 5h), ...
 */
export function getHourChiFromHour(hour: number): { chi: ChiType; chiIndex: number } {
  const chiIndex = Math.floor((hour + 1) / 2) % 12;
  return { chi: DIA_CHI[chiIndex], chiIndex };
}

export function getCanChiHour(dayCan: CanType, hourChiIndex: number): { can: CanType; chi: ChiType; full: string } {
  const dayCanIndex = THIEN_CAN.indexOf(dayCan);
  const startCanIndex = (dayCanIndex % 5) * 2;
  const hourCanIndex = (startCanIndex + hourChiIndex) % 10;
  const can = THIEN_CAN[hourCanIndex];
  const chi = DIA_CHI[hourChiIndex];
  return { can, chi, full: `${can} ${chi}` };
}

/**
 * Tra Bảng Lục Thập Hoa Giáp để tìm Ngũ Hành Nạp Âm của Năm
 */
export const LUC_THAP_HOA_GIAP: Record<string, { menh: string; hanh: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ' }> = {
  'Giáp Tý': { menh: 'Hải Trung Kim', hanh: 'Kim' },
  'Ất Sửu': { menh: 'Hải Trung Kim', hanh: 'Kim' },
  'Bính Dần': { menh: 'Lư Trung Hỏa', hanh: 'Hỏa' },
  'Đinh Mão': { menh: 'Lư Trung Hỏa', hanh: 'Hỏa' },
  'Mậu Thìn': { menh: 'Đại Lâm Mộc', hanh: 'Mộc' },
  'Kỷ Tỵ': { menh: 'Đại Lâm Mộc', hanh: 'Mộc' },
  'Canh Ngọ': { menh: 'Lộ Bàng Thổ', hanh: 'Thổ' },
  'Tân Mùi': { menh: 'Lộ Bàng Thổ', hanh: 'Thổ' },
  'Nhâm Thân': { menh: 'Kiếm Phong Kim', hanh: 'Kim' },
  'Quý Dậu': { menh: 'Kiếm Phong Kim', hanh: 'Kim' },
  'Giáp Tuất': { menh: 'Sơn Đầu Hỏa', hanh: 'Hỏa' },
  'Ất Hợi': { menh: 'Sơn Đầu Hỏa', hanh: 'Hỏa' },
  'Bính Tý': { menh: 'Giản Hạ Thủy', hanh: 'Thủy' },
  'Đinh Sửu': { menh: 'Giản Hạ Thủy', hanh: 'Thủy' },
  'Mậu Dần': { menh: 'Thành Đầu Thổ', hanh: 'Thổ' },
  'Kỷ Mão': { menh: 'Thành Đầu Thổ', hanh: 'Thổ' },
  'Canh Thìn': { menh: 'Bạch Lạp Kim', hanh: 'Kim' },
  'Tân Tỵ': { menh: 'Bạch Lạp Kim', hanh: 'Kim' },
  'Nhâm Ngọ': { menh: 'Dương Liễu Mộc', hanh: 'Mộc' },
  'Quý Mùi': { menh: 'Dương Liễu Mộc', hanh: 'Mộc' },
  'Giáp Thân': { menh: 'Tuyền Trung Thủy', hanh: 'Thủy' },
  'Ất Dậu': { menh: 'Tuyền Trung Thủy', hanh: 'Thủy' },
  'Bính Tuất': { menh: 'Ốc Thượng Thổ', hanh: 'Thổ' },
  'Đinh Hợi': { menh: 'Ốc Thượng Thổ', hanh: 'Thổ' },
  'Mậu Tý': { menh: 'Tích Lịch Hỏa', hanh: 'Hỏa' },
  'Kỷ Sửu': { menh: 'Tích Lịch Hỏa', hanh: 'Hỏa' },
  'Canh Dần': { menh: 'Tùng Bách Mộc', hanh: 'Mộc' },
  'Tân Mão': { menh: 'Tùng Bách Mộc', hanh: 'Mộc' },
  'Nhâm Thìn': { menh: 'Trường Lưu Thủy', hanh: 'Thủy' },
  'Quý Tỵ': { menh: 'Trường Lưu Thủy', hanh: 'Thủy' },
  'Giáp Ngọ': { menh: 'Sa Trung Kim', hanh: 'Kim' },
  'Ất Mùi': { menh: 'Sa Trung Kim', hanh: 'Kim' },
  'Bính Thân': { menh: 'Sơn Hạ Hỏa', hanh: 'Hỏa' },
  'Đinh Dậu': { menh: 'Sơn Hạ Hỏa', hanh: 'Hỏa' },
  'Mậu Tuất': { menh: 'Bình Địa Mộc', hanh: 'Mộc' },
  'Kỷ Hợi': { menh: 'Bình Địa Mộc', hanh: 'Mộc' },
  'Canh Tý': { menh: 'Bích Thượng Thổ', hanh: 'Thổ' },
  'Tân Sửu': { menh: 'Bích Thượng Thổ', hanh: 'Thổ' },
  'Nhâm Dần': { menh: 'Kim Bạch Kim', hanh: 'Kim' },
  'Quý Mão': { menh: 'Kim Bạch Kim', hanh: 'Kim' },
  'Giáp Thìn': { menh: 'Phú Đăng Hỏa', hanh: 'Hỏa' },
  'Ất Tỵ': { menh: 'Phú Đăng Hỏa', hanh: 'Hỏa' },
  'Bính Ngọ': { menh: 'Thiên Hà Thủy', hanh: 'Thủy' },
  'Đinh Mùi': { menh: 'Thiên Hà Thủy', hanh: 'Thủy' },
  'Mậu Thân': { menh: 'Đại Trạch Thổ', hanh: 'Thổ' },
  'Kỷ Dậu': { menh: 'Đại Trạch Thổ', hanh: 'Thổ' },
  'Canh Tuất': { menh: 'Thoa Xuyến Kim', hanh: 'Kim' },
  'Tân Hợi': { menh: 'Thoa Xuyến Kim', hanh: 'Kim' },
  'Nhâm Tý': { menh: 'Tang Đố Mộc', hanh: 'Mộc' },
  'Quý Sửu': { menh: 'Tang Đố Mộc', hanh: 'Mộc' },
  'Giáp Dần': { menh: 'Đại Khê Thủy', hanh: 'Thủy' },
  'Ất Mão': { menh: 'Đại Khê Thủy', hanh: 'Thủy' },
  'Bính Thìn': { menh: 'Sa Trung Thổ', hanh: 'Thổ' },
  'Đinh Tỵ': { menh: 'Sa Trung Thổ', hanh: 'Thổ' },
  'Mậu Ngọ': { menh: 'Thiên Thượng Hỏa', hanh: 'Hỏa' },
  'Kỷ Mùi': { menh: 'Thiên Thượng Hỏa', hanh: 'Hỏa' },
  'Canh Thân': { menh: 'Thạch Lựu Mộc', hanh: 'Mộc' },
  'Tân Dậu': { menh: 'Thạch Lựu Mộc', hanh: 'Mộc' },
  'Nhâm Tuất': { menh: 'Đại Hải Thủy', hanh: 'Thủy' },
  'Quý Hợi': { menh: 'Đại Hải Thủy', hanh: 'Thủy' },
};
