/**
 * Module 2 - Lập Lá Số Tử Vi Phương Đông
 * 100% code thuần túy theo đúng quy tắc Tử Vi Đẩu Số truyền thống.
 * Cung Mệnh, Cung Thân, Khởi Cục, An 14 Chính Tinh & Phụ Tinh quan trọng.
 */

import {
  convertSolar2Lunar,
  getCanChiYear,
  getCanChiMonth,
  getCanChiDay,
  getHourChiFromHour,
  getCanChiHour,
  LUC_THAP_HOA_GIAP,
  CanType,
  ChiType,
  DIA_CHI,
  THIEN_CAN,
} from './lunar';

export type CucType = 'Thủy Nhị Cục' | 'Mộc Tam Cục' | 'Kim Tứ Cục' | 'Thổ Ngũ Cục' | 'Hỏa Lục Cục';

export interface SaoInfo {
  name: string;
  type: 'chinh-tinh' | 'cat-tinh' | 'sat-tinh' | 'tu-hoa';
  hanh: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';
  dacTinh?: 'M' | 'V' | 'Đ' | 'B' | 'H'; // Miếu, Vượng, Đắc, Bình, Hãm
}

export interface CungInfo {
  cungChi: ChiType; // Tý, Sửu, Dần...
  cungCan: CanType; // Giáp, Ất...
  cungName: string; // Mệnh, Phụ Mẫu, Phúc Đức...
  cungIndex: number; // 0 (Tý) .. 11 (Hợi)
  isMenh: boolean;
  isThan: boolean;
  chinhTinh: SaoInfo[];
  phuTinh: SaoInfo[];
  daiHan: number; // Tuổi bắt đầu đại hạn 10 năm tại cung
}

export interface TuViChartReport {
  info: {
    fullName: string;
    gender: 'Nam' | 'Nữ';
    solarDate: string;
    solarHour: string;
    hasBirthHour: boolean;
    lunarDate: string;
    canChiYear: string;
    canChiMonth: string;
    canChiDay: string;
    canChiHour: string;
    amDuongNamNu: string; // Dương Nam, Âm Nữ...
    banMenh: string; // Ngũ hành nạp âm
    cuc: CucType;
    cucNumber: number; // 2, 3, 4, 5, 6
    chuMenh: string;
    chuThan: string;
  };
  cungs: CungInfo[]; // 12 cung sắp xếp theo thứ tự địa chi 0 (Tý) .. 11 (Hợi)
  warning?: string;
}

// Bảng cung 12 vị trí truyền thống tính theo chiều nghịch từ Mệnh:
// 1. Mệnh, 2. Phụ Mẫu, 3. Phúc Đức, 4. Điền Trạch, 5. Quan Lộc, 6. Nô Bộc,
// 7. Thiên Di, 8. Tật Ách, 9. Tài Bạch, 10. Tử Tức, 11. Phu Thê, 12. Huynh Đệ
const TEN_12_CUNG = [
  'Mệnh',
  'Phụ Mẫu',
  'Phúc Đức',
  'Điền Trạch',
  'Quan Lộc',
  'Nô Bộc',
  'Thiên Di',
  'Tật Ách',
  'Tài Bạch',
  'Tử Tức',
  'Phu Thê',
  'Huynh Đệ',
];

// Chủ Mệnh theo Chi năm sinh
const CHU_MENH: Record<ChiType, string> = {
  Tý: 'Tham Lang',
  Sửu: 'Cự Môn',
  Dần: 'Lộc Tồn',
  Mão: 'Văn Khúc',
  Thìn: 'Liêm Trinh',
  Tỵ: 'Vũ Khúc',
  Ngọ: 'Phá Quân',
  Mùi: 'Vũ Khúc',
  Thân: 'Liêm Trinh',
  Dậu: 'Văn Khúc',
  Tuất: 'Lộc Tồn',
  Hợi: 'Cự Môn',
};

// Chủ Thân theo Chi năm sinh
const CHU_THAN: Record<ChiType, string> = {
  Tý: 'Linh Tinh',
  Sửu: 'Thiên Tướng',
  Dần: 'Thiên Lương',
  Mão: 'Thiên Đồng',
  Thìn: 'Văn Xương',
  Tỵ: 'Thiên Cơ',
  Ngọ: 'Hỏa Tinh',
  Mùi: 'Thiên Tướng',
  Thân: 'Thiên Lương',
  Dậu: 'Thiên Đồng',
  Tuất: 'Văn Xương',
  Hợi: 'Thiên Cơ',
};

// Bảng Đắc Hãm của 14 Chính Tinh theo 12 Cung (Tý=0 .. Hợi=11)
// M: Miếu, V: Vượng, Đ: Đắc, B: Bình hòa, H: Hãm
const DAC_HAM_CHINH_TINH: Record<string, Record<number, 'M' | 'V' | 'Đ' | 'B' | 'H'>> = {
  'Tử Vi': { 0: 'B', 1: 'Đ', 2: 'M', 3: 'B', 4: 'V', 5: 'V', 6: 'M', 7: 'Đ', 8: 'M', 9: 'B', 10: 'V', 11: 'B' },
  'Liêm Trinh': { 0: 'B', 1: 'Đ', 2: 'V', 3: 'H', 4: 'M', 5: 'H', 6: 'B', 7: 'Đ', 8: 'V', 9: 'H', 10: 'M', 11: 'H' },
  'Thiên Đồng': { 0: 'V', 1: 'H', 2: 'Đ', 3: 'Đ', 4: 'H', 5: 'H', 6: 'H', 7: 'H', 8: 'M', 9: 'H', 10: 'H', 11: 'Đ' },
  'Vũ Khúc': { 0: 'V', 1: 'M', 2: 'V', 3: 'Đ', 4: 'M', 5: 'B', 6: 'V', 7: 'M', 8: 'V', 9: 'Đ', 10: 'M', 11: 'B' },
  'Thái Dương': { 0: 'H', 1: 'H', 2: 'V', 3: 'M', 4: 'M', 5: 'M', 6: 'M', 7: 'Đ', 8: 'B', 9: 'H', 10: 'H', 11: 'H' },
  'Thiên Cơ': { 0: 'Đ', 1: 'H', 2: 'M', 3: 'M', 4: 'V', 5: 'B', 6: 'M', 7: 'H', 8: 'Đ', 9: 'M', 10: 'V', 11: 'B' },
  'Thiên Phủ': { 0: 'M', 1: 'M', 2: 'M', 3: 'B', 4: 'M', 5: 'Đ', 6: 'V', 7: 'M', 8: 'M', 9: 'B', 10: 'V', 11: 'Đ' },
  'Thái Âm': { 0: 'M', 1: 'Đ', 2: 'H', 3: 'H', 4: 'H', 5: 'H', 6: 'H', 7: 'B', 8: 'Đ', 9: 'V', 10: 'M', 11: 'M' },
  'Tham Lang': { 0: 'H', 1: 'M', 2: 'Đ', 3: 'H', 4: 'M', 5: 'H', 6: 'H', 7: 'M', 8: 'Đ', 9: 'H', 10: 'M', 11: 'H' },
  'Cự Môn': { 0: 'V', 1: 'H', 2: 'V', 3: 'M', 4: 'H', 5: 'H', 6: 'V', 7: 'H', 8: 'B', 9: 'M', 10: 'H', 11: 'V' },
  'Thiên Tướng': { 0: 'V', 1: 'Đ', 2: 'M', 3: 'H', 4: 'V', 5: 'Đ', 6: 'V', 7: 'Đ', 8: 'M', 9: 'H', 10: 'V', 11: 'Đ' },
  'Thiên Lương': { 0: 'V', 1: 'V', 2: 'M', 3: 'Đ', 4: 'V', 5: 'H', 6: 'M', 7: 'H', 8: 'V', 9: 'Đ', 10: 'M', 11: 'H' },
  'Thất Sát': { 0: 'M', 1: 'Đ', 2: 'M', 3: 'H', 4: 'H', 5: 'V', 6: 'M', 7: 'Đ', 8: 'M', 9: 'H', 10: 'H', 11: 'V' },
  'Phá Quân': { 0: 'M', 1: 'V', 2: 'H', 3: 'H', 4: 'Đ', 5: 'M', 6: 'M', 7: 'V', 8: 'H', 9: 'H', 10: 'Đ', 11: 'M' },
};

/**
 * Khởi Cung Mệnh và Cung Thân theo tháng âm lịch và giờ sinh
 * Cung Dần là gốc (index 2).
 * - Cung Mệnh: Từ Dần (2) tính là tháng 1, đếm THUẬN đến tháng sinh, dừng lại ở đâu coi đó là giờ TÝ, đếm NGHỊCH đến giờ sinh.
 * - Cung Thân: Từ Dần (2) tính là tháng 1, đếm THUẬN đến tháng sinh, dừng lại ở đâu coi đó là giờ TÝ, đếm THUẬN đến giờ sinh.
 */
export function getCungMenhThan(lunarMonth: number, hourChiIndex: number): { menhIndex: number; thanIndex: number } {
  // Tháng 1 ở Dần (index 2) -> tháng m ở vị trí: (2 + (lunarMonth - 1)) % 12
  const monthPos = (2 + (lunarMonth - 1)) % 12;

  // Giờ Tý tại monthPos, đếm nghịch tới hourChiIndex
  const menhIndex = (monthPos - hourChiIndex + 12 * 2) % 12;

  // Cung Thân: đếm thuận tới hourChiIndex
  const thanIndex = (monthPos + hourChiIndex) % 12;

  return { menhIndex, thanIndex };
}

/**
 * Xác định Cục (Ngũ Hành Cục) dựa vào Can Năm sinh và Cung vị Mệnh
 */
export function getCuc(yearCan: CanType, menhChiIndex: number): { cuc: CucType; cucNumber: number } {
  const yearCanIndex = THIEN_CAN.indexOf(yearCan);
  // Can tháng Dần tương ứng với năm:
  // Giáp Kỷ (0, 5) -> Bính Dần (startCan = 2)
  // Ất Canh (1, 6) -> Mậu Dần (startCan = 4)
  // Bính Tân (2, 7) -> Canh Dần (startCan = 6)
  // Đinh Nhâm (3, 8) -> Nhâm Dần (startCan = 8)
  // Mậu Quý (4, 9) -> Giáp Dần (startCan = 0)
  const startCanIndex = (yearCanIndex % 5) * 2 + 2;
  // Dần (index 2) có can là startCanIndex % 10.
  // Cung Mệnh ở menhChiIndex: bước nhảy từ Dần đến Mệnh là (menhChiIndex - 2 + 12) % 12
  const step = (menhChiIndex - 2 + 12) % 12;
  const menhCanIndex = (startCanIndex + step) % 10;
  const menhCan = THIEN_CAN[menhCanIndex];
  const menhChi = DIA_CHI[menhChiIndex];

  const napAmKey = `${menhCan} ${menhChi}`;
  const napAm = LUC_THAP_HOA_GIAP[napAmKey]?.hanh || 'Thủy';

  const mapHanhToCuc: Record<string, { cuc: CucType; cucNumber: number }> = {
    Thủy: { cuc: 'Thủy Nhị Cục', cucNumber: 2 },
    Mộc: { cuc: 'Mộc Tam Cục', cucNumber: 3 },
    Kim: { cuc: 'Kim Tứ Cục', cucNumber: 4 },
    Thổ: { cuc: 'Thổ Ngũ Cục', cucNumber: 5 },
    Hỏa: { cuc: 'Hỏa Lục Cục', cucNumber: 6 },
  };

  return mapHanhToCuc[napAm] || { cuc: 'Thủy Nhị Cục', cucNumber: 2 };
}

/**
 * Thuật toán An Sao Tử Vi theo Ngày Âm lịch và Cục
 */
export function getTuViPosition(lunarDay: number, cucNumber: number): number {
  let day = lunarDay;
  let quotient = 0;
  let remainder = 0;

  // Nếu ngày sinh nhỏ hơn số Cục, phải mượn thêm
  if (day % cucNumber === 0) {
    quotient = day / cucNumber;
    remainder = 0;
  } else {
    // Mượn thêm X để chia hết cho cucNumber
    // Nếu X là số lẻ: đi lùi X cung. Nếu X là số chẵn: đi tiến X cung.
    let mượn = 0;
    while ((day + mượn) % cucNumber !== 0) {
      mượn++;
    }
    quotient = (day + mượn) / cucNumber;
    remainder = mượn;
  }

  // Khởi từ Dần (index 2), đếm thuận đến thương số `quotient`
  let pos = (2 + (quotient - 1)) % 12;

  if (remainder > 0) {
    if (remainder % 2 === 1) {
      // Số mượn lẻ -> đếm lùi (nghịch) remainder cung
      pos = (pos - remainder + 12 * 2) % 12;
    } else {
      // Số mượn chẵn -> đếm tiến (thuận) remainder cung
      pos = (pos + remainder) % 12;
    }
  }

  return pos;
}

/**
 * An toàn bộ 14 Chính Tinh & Phụ Tinh vào 12 Cung
 */
export function calculateTuViChart(
  fullName: string,
  solarDay: number,
  solarMonth: number,
  solarYear: number,
  solarHour?: number,
  gender: 'Nam' | 'Nữ' = 'Nam'
): TuViChartReport {
  const hasBirthHour = solarHour !== undefined && solarHour >= 0 && solarHour <= 23;
  const hour = hasBirthHour ? solarHour! : 12; // Mặc định giờ Ngọ nếu không có giờ

  // Chuyển sang Âm lịch (UTC+7)
  const lunar = convertSolar2Lunar(solarDay, solarMonth, solarYear);
  const canChiYear = getCanChiYear(lunar.year);
  const canChiMonth = getCanChiMonth(lunar.year, lunar.month);
  const canChiDay = getCanChiDay(lunar.jd);
  const hourInfo = getHourChiFromHour(hour);
  const canChiHour = getCanChiHour(canChiDay.can, hourInfo.chiIndex);

  // Âm Dương Năm: Giáp, Bính, Mậu, Canh, Nhâm là Dương; Ất, Đinh, Kỷ, Tân, Quý là Âm
  const isDuongNam = ['Giáp', 'Bính', 'Mậu', 'Canh', 'Nhâm'].includes(canChiYear.can);
  const amDuongNamNu = `${isDuongNam ? 'Dương' : 'Âm'} ${gender}`;
  const isThuanLy = (isDuongNam && gender === 'Nam') || (!isDuongNam && gender === 'Nữ');

  // Bản Mệnh Ngũ Hành Nạp Âm của Năm
  const napAmYear = LUC_THAP_HOA_GIAP[canChiYear.full] || { menh: 'Sa Trung Kim', hanh: 'Kim' };

  // Khởi Cung Mệnh và Cung Thân
  const { menhIndex, thanIndex } = getCungMenhThan(lunar.month, hourInfo.chiIndex);

  // Khởi Cục
  const { cuc, cucNumber } = getCuc(canChiYear.can, menhIndex);

  // Chủ Mệnh, Chủ Thân
  const chuMenh = CHU_MENH[canChiYear.chi];
  const chuThan = CHU_THAN[canChiYear.chi];

  // Khởi tạo danh sách 12 cung (index 0 là Tý, ..., 11 là Hợi)
  const cungs: CungInfo[] = [];
  const yearCanIndex = THIEN_CAN.indexOf(canChiYear.can);
  const startCanIndex = (yearCanIndex % 5) * 2 + 2; // Can tháng Dần (index 2)

  for (let i = 0; i < 12; i++) {
    // Can của cung i (Dần = 2)
    const stepFromDan = (i - 2 + 12) % 12;
    const canIdx = (startCanIndex + stepFromDan) % 10;
    const cungCan = THIEN_CAN[canIdx];
    const cungChi = DIA_CHI[i];

    // Xác định tên Cung (tính nghịch từ Mệnh: Mệnh -> Phụ Mẫu -> Phúc Đức...)
    const distanceToMenh = (menhIndex - i + 12) % 12;
    const cungName = TEN_12_CUNG[distanceToMenh];

    // Tính tuổi khởi Đại Hạn (10 năm một hạn):
    // Thuận lý: Mệnh -> Phụ Mẫu... ; Nghịch lý: Mệnh -> Huynh Đệ...
    let daiHanOffset = 0;
    if (isThuanLy) {
      // Đếm thuận chiều địa chi từ Mệnh
      daiHanOffset = (i - menhIndex + 12) % 12;
    } else {
      // Đếm nghịch chiều địa chi từ Mệnh
      daiHanOffset = (menhIndex - i + 12) % 12;
    }
    const daiHan = cucNumber + daiHanOffset * 10;

    cungs.push({
      cungChi,
      cungCan,
      cungName,
      cungIndex: i,
      isMenh: i === menhIndex,
      isThan: i === thanIndex,
      chinhTinh: [],
      phuTinh: [],
      daiHan,
    });
  }

  // Nếu người dùng KHÔNG biết giờ sinh, cảnh báo rõ và chỉ an một số thông tin tổng quan
  if (!hasBirthHour) {
    return {
      info: {
        fullName,
        gender,
        solarDate: `${solarDay}/${solarMonth}/${solarYear}`,
        solarHour: 'Chưa rõ (khuyết giờ sinh)',
        hasBirthHour: false,
        lunarDate: `${lunar.day}/${lunar.month}${lunar.isLeap ? ' (Nhuận)' : ''}/${lunar.year}`,
        canChiYear: canChiYear.full,
        canChiMonth: canChiMonth.full,
        canChiDay: canChiDay.full,
        canChiHour: 'Khuyết',
        amDuongNamNu,
        banMenh: napAmYear.menh,
        cuc,
        cucNumber,
        chuMenh,
        chuThan,
      },
      cungs,
      warning:
        'Người dùng không rõ giờ sinh: Lá số chỉ tính toán Can Chi Năm, Tháng, Ngày, Ngũ hành nạp âm và Bản Mệnh. Không an 14 chính tinh và phụ tinh theo giờ để đảm bảo độ chuẩn xác tuyệt đối.',
    };
  }

  // --- AN 14 CHÍNH TINH ---
  const tuViPos = getTuViPosition(lunar.day, cucNumber);

  // Tử Vi tinh hệ (6 sao): chạy nghịch
  // Tử Vi (0), Thiên Cơ (-1), Thái Dương (-3), Vũ Khúc (-4), Thiên Đồng (-5), Liêm Trinh (-8)
  const addChinhTinh = (pos: number, name: string, hanh: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ') => {
    const normPos = (pos + 12 * 4) % 12;
    const dacTinh = DAC_HAM_CHINH_TINH[name]?.[normPos] || 'B';
    cungs[normPos].chinhTinh.push({ name, type: 'chinh-tinh', hanh, dacTinh });
  };

  addChinhTinh(tuViPos, 'Tử Vi', 'Thổ');
  addChinhTinh(tuViPos - 1, 'Thiên Cơ', 'Mộc');
  addChinhTinh(tuViPos - 3, 'Thái Dương', 'Hỏa');
  addChinhTinh(tuViPos - 4, 'Vũ Khúc', 'Kim');
  addChinhTinh(tuViPos - 5, 'Thiên Đồng', 'Thủy');
  addChinhTinh(tuViPos - 8, 'Liêm Trinh', 'Hỏa');

  // Thiên Phủ tinh hệ (8 sao): chạy thuận
  // Vị trí Thiên Phủ đối xứng với Tử Vi qua trục Dần (2) - Thân (8): (4 - tuViPos + 12) % 12
  const thienPhuPos = (4 - tuViPos + 12 * 2) % 12;

  addChinhTinh(thienPhuPos, 'Thiên Phủ', 'Thổ');
  addChinhTinh(thienPhuPos + 1, 'Thái Âm', 'Thủy');
  addChinhTinh(thienPhuPos + 2, 'Tham Lang', 'Thủy');
  addChinhTinh(thienPhuPos + 3, 'Cự Môn', 'Thủy');
  addChinhTinh(thienPhuPos + 4, 'Thiên Tướng', 'Thủy');
  addChinhTinh(thienPhuPos + 5, 'Thiên Lương', 'Mộc');
  addChinhTinh(thienPhuPos + 6, 'Thất Sát', 'Kim');
  addChinhTinh(thienPhuPos + 10, 'Phá Quân', 'Thủy');

  // --- AN CÁC PHỤ TINH QUAN TRỌNG ---
  const addPhuTinh = (pos: number, name: string, type: 'cat-tinh' | 'sat-tinh' | 'tu-hoa', hanh: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ') => {
    const normPos = (pos + 12 * 4) % 12;
    cungs[normPos].phuTinh.push({ name, type, hanh });
  };

  // 1. Tả Phụ (khởi Thìn = 4, đếm thuận đến tháng sinh) & Hữu Bật (khởi Tuất = 10, đếm nghịch đến tháng sinh)
  const taPhuPos = (4 + (lunar.month - 1)) % 12;
  const huuBatPos = (10 - (lunar.month - 1) + 12) % 12;
  addPhuTinh(taPhuPos, 'Tả Phụ', 'cat-tinh', 'Thổ');
  addPhuTinh(huuBatPos, 'Hữu Bật', 'cat-tinh', 'Thổ');

  // 2. Văn Xương (khởi Tuất = 10, đếm nghịch đến giờ sinh) & Văn Khúc (khởi Thìn = 4, đếm thuận đến giờ sinh)
  const vanXuongPos = (10 - hourInfo.chiIndex + 12) % 12;
  const vanKhucPos = (4 + hourInfo.chiIndex) % 12;
  addPhuTinh(vanXuongPos, 'Văn Xương', 'cat-tinh', 'Kim');
  addPhuTinh(vanKhucPos, 'Văn Khúc', 'cat-tinh', 'Thủy');

  // 3. Địa Không (khởi Hợi = 11, đếm nghịch đến giờ sinh) & Địa Kiếp (khởi Hợi = 11, đếm thuận đến giờ sinh)
  const diaKhongPos = (11 - hourInfo.chiIndex + 12) % 12;
  const diaKiepPos = (11 + hourInfo.chiIndex) % 12;
  addPhuTinh(diaKhongPos, 'Địa Không', 'sat-tinh', 'Hỏa');
  addPhuTinh(diaKiepPos, 'Địa Kiếp', 'sat-tinh', 'Hỏa');

  // 4. Lộc Tồn theo Can Năm:
  // Giáp (Dần=2), Ất (Mão=3), Bính Mậu (Tỵ=5), Đinh Kỷ (Ngọ=6), Canh (Thân=8), Tân (Dậu=9), Nhâm (Hợi=11), Quý (Tý=0)
  const mapCanToLocTon: Record<CanType, number> = {
    Giáp: 2,
    Ất: 3,
    Bính: 5,
    Đinh: 6,
    Mậu: 5,
    Kỷ: 6,
    Canh: 8,
    Tân: 9,
    Nhâm: 11,
    Quý: 0,
  };
  const locTonPos = mapCanToLocTon[canChiYear.can];
  addPhuTinh(locTonPos, 'Lộc Tồn', 'cat-tinh', 'Thổ');
  // Kình Dương tiến 1 cung, Đà La lùi 1 cung so với Lộc Tồn
  addPhuTinh((locTonPos + 1) % 12, 'Kình Dương', 'sat-tinh', 'Kim');
  addPhuTinh((locTonPos - 1 + 12) % 12, 'Đà La', 'sat-tinh', 'Kim');

  // 5. Thiên Khôi & Thiên Việt theo Can Năm:
  // Giáp Mậu (Sửu - Mùi), Ất Kỷ (Tý - Thân), Bính Đinh (Hợi - Dậu), Canh Tân (Ngọ - Dần), Nhâm Quý (Mão - Tỵ)
  const mapCanToKhoiViet: Record<CanType, [number, number]> = {
    Giáp: [1, 7],
    Mậu: [1, 7],
    Ất: [0, 8],
    Kỷ: [0, 8],
    Bính: [11, 9],
    Đinh: [11, 9],
    Canh: [6, 2],
    Tân: [6, 2],
    Nhâm: [3, 5],
    Quý: [3, 5],
  };
  const [khoiPos, vietPos] = mapCanToKhoiViet[canChiYear.can];
  addPhuTinh(khoiPos, 'Thiên Khôi', 'cat-tinh', 'Hỏa');
  addPhuTinh(vietPos, 'Thiên Việt', 'cat-tinh', 'Hỏa');

  // 6. Hỏa Tinh & Linh Tinh:
  // Khởi theo Chi Năm:
  // Dần Ngọ Tuất khởi Sửu (1), Thân Tý Thìn khởi Dần (2), Tỵ Dậu Sửu khởi Mão (3), Hợi Mão Mùi khởi Dậu (9)
  const yearChiGroup = canChiYear.chi;
  let hoaKhoi = 1;
  let linhKhoi = 11;
  if (['Dần', 'Ngọ', 'Tuất'].includes(yearChiGroup)) {
    hoaKhoi = 1;
    linhKhoi = 3;
  } else if (['Thân', 'Tý', 'Thìn'].includes(yearChiGroup)) {
    hoaKhoi = 2;
    linhKhoi = 10;
  } else if (['Tỵ', 'Dậu', 'Sửu'].includes(yearChiGroup)) {
    hoaKhoi = 3;
    linhKhoi = 10;
  } else {
    hoaKhoi = 9;
    linhKhoi = 10;
  }
  // Giới tính và Dương/Âm thuận nghịch
  const hoaPos = isThuanLy ? (hoaKhoi + hourInfo.chiIndex) % 12 : (hoaKhoi - hourInfo.chiIndex + 12) % 12;
  const linhPos = isThuanLy ? (linhKhoi - hourInfo.chiIndex + 12) % 12 : (linhKhoi + hourInfo.chiIndex) % 12;
  addPhuTinh(hoaPos, 'Hỏa Tinh', 'sat-tinh', 'Hỏa');
  addPhuTinh(linhPos, 'Linh Tinh', 'sat-tinh', 'Hỏa');

  // 7. Tứ Hóa theo Can Năm: Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ
  const TU_HOA: Record<CanType, [string, string, string, string]> = {
    Giáp: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
    Ất: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    Bính: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
    Đinh: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    Mậu: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
    Kỷ: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    Canh: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
    Tân: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    Nhâm: ['Thiên Lương', 'Tử Vi', 'Tả Phụ', 'Vũ Khúc'],
    Quý: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],
  };

  const [locSao, quyenSao, khoaSao, kySao] = TU_HOA[canChiYear.can];
  const findAndAddTuHoa = (saoName: string, hoaName: string) => {
    for (const cung of cungs) {
      const match = cung.chinhTinh.find((s) => s.name === saoName) || cung.phuTinh.find((s) => s.name === saoName);
      if (match) {
        cung.phuTinh.push({ name: `${hoaName} (${saoName})`, type: 'tu-hoa', hanh: 'Thủy' });
        break;
      }
    }
  };

  findAndAddTuHoa(locSao, 'Hóa Lộc');
  findAndAddTuHoa(quyenSao, 'Hóa Quyền');
  findAndAddTuHoa(khoaSao, 'Hóa Khoa');
  findAndAddTuHoa(kySao, 'Hóa Kỵ');

  return {
    info: {
      fullName,
      gender,
      solarDate: `${solarDay}/${solarMonth}/${solarYear}`,
      solarHour: `${solarHour}h (Giờ ${hourInfo.chi})`,
      hasBirthHour: true,
      lunarDate: `${lunar.day}/${lunar.month}${lunar.isLeap ? ' (Nhuận)' : ''}/${lunar.year}`,
      canChiYear: canChiYear.full,
      canChiMonth: canChiMonth.full,
      canChiDay: canChiDay.full,
      canChiHour: canChiHour.full,
      amDuongNamNu,
      banMenh: napAmYear.menh,
      cuc,
      cucNumber,
      chuMenh,
      chuThan,
    },
    cungs,
  };
}
