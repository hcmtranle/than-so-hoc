/**
 * Module 2 - Lập Lá Số Tử Vi Phương Đông
 * 100% code thuần túy theo đúng quy tắc Tử Vi Đẩu Số truyền thống.
 * Cung Mệnh, Cung Thân, Khởi Cục, An 14 Chính Tinh & Toàn bộ Phụ Tinh quan trọng.
 * Tích hợp các thuật toán soát giờ sinh phạm và nhận diện cách cục đặc biệt theo đúng sách Tử Vi Thực Hành & Tử Vi Tinh Điển.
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
    badHours?: { name: string; description: string }[];
    dacBietCachs?: { name: string; type: 'Cát' | 'Hung'; description: string }[];
  };
  cungs: CungInfo[]; // 12 cung sắp xếp theo thứ tự địa chi 0 (Tý) .. 11 (Hợi)
  warning?: string;
}

// Bảng cung 12 vị trí truyền thống tính theo chiều nghịch từ Mệnh:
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

export function getCungMenhThan(lunarMonth: number, hourChiIndex: number): { menhIndex: number; thanIndex: number } {
  const monthPos = (2 + (lunarMonth - 1)) % 12;
  const menhIndex = (monthPos - hourChiIndex + 24) % 12;
  const thanIndex = (monthPos + hourChiIndex) % 12;
  return { menhIndex, thanIndex };
}

export function getCuc(yearCan: CanType, menhChiIndex: number): { cuc: CucType; cucNumber: number } {
  const yearCanIndex = THIEN_CAN.indexOf(yearCan);
  const startCanIndex = (yearCanIndex % 5) * 2 + 2;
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

export function getTuViPosition(lunarDay: number, cucNumber: number): number {
  let day = lunarDay;
  let quotient = 0;
  let remainder = 0;

  if (day % cucNumber === 0) {
    quotient = day / cucNumber;
    remainder = 0;
  } else {
    let muon = 0;
    while ((day + muon) % cucNumber !== 0) {
      muon++;
    }
    quotient = (day + muon) / cucNumber;
    remainder = muon;
  }

  let pos = (2 + (quotient - 1)) % 12;

  if (remainder > 0) {
    if (remainder % 2 === 1) {
      pos = (pos - remainder + 24) % 12;
    } else {
      pos = (pos + remainder) % 12;
    }
  }

  return pos;
}

/**
 * Thuật toán kiểm soát các giờ sinh phạm nguy hiểm (Dựa theo sách Tử Vi Thực Hành)
 */
function checkBadHours(lunarMonth: number, lunarDay: number, chiYear: string, hourChiIndex: number, gender: 'Nam' | 'Nữ'): { name: string; description: string }[] {
  const badHours: { name: string; description: string }[] = [];
  const yearChiIndex = DIA_CHI.indexOf(chiYear as ChiType);

  // 1. Giờ Kim Xà Thiết Tỏa
  let pos = 10; // Khởi tại Tuất (10)
  pos = (10 + yearChiIndex) % 12; // Tiến đến chi năm sinh
  pos = (pos - (lunarMonth - 1) + 24) % 12; // Nghịch đến tháng sinh
  pos = (pos + (lunarDay - 1)) % 12; // Tiến đến ngày sinh
  pos = (pos - hourChiIndex + 24) % 12; // Nghịch đến giờ sinh

  if ([1, 4, 7, 10].includes(pos)) { // Sửu, Thìn, Mùi, Tuất
    if (gender === 'Nam' && [4, 10].includes(pos)) {
      badHours.push({
        name: 'Giờ Kim Xà Thiết Tỏa (Cực kỵ)',
        description: 'Bản mệnh phạm giờ Kim Xà Thiết Tỏa cực kỵ đối với nam mệnh. Thuở nhỏ thể chất yếu ớt, dễ đau ốm, khó nuôi, nên làm lễ bán khoán lên chùa để hóa giải giải ách.'
      });
    } else if (gender === 'Nữ' && [1, 7].includes(pos)) {
      badHours.push({
        name: 'Giờ Kim Xà Thiết Tỏa (Cực kỵ)',
        description: 'Bản mệnh phạm giờ Kim Xà Thiết Tỏa cực kỵ đối với nữ mệnh. Thuở nhỏ sức khỏe nhạy cảm, khó nuôi, nên làm lễ gửi bản mệnh bán khoán lên chùa để cầu bình an.'
      });
    } else {
      badHours.push({
        name: 'Giờ Kim Xà Thiết Tỏa (Bàng giờ)',
        description: 'Bản mệnh phạm bàng giờ Kim Xà Thiết Tỏa, tuy nhẹ hơn chính giờ cực kỵ nhưng thuở nhỏ vẫn hay đau ốm vặt, cần chú ý chăm sóc cẩn thận.'
      });
    }
  }

  // 2. Giờ Quan Sát
  if ((lunarMonth + 4) % 12 === hourChiIndex) {
    badHours.push({
      name: 'Giờ Quan Sát',
      description: 'Đương số phạm giờ Quan Sát. Thuở nhỏ cơ thể hay ốm yếu hoặc dễ mắc các bệnh về hô hấp, cần cẩn thận va chạm đao thương hoặc tai nạn nhỏ.'
    });
  }

  // Định nghĩa mùa sinh
  let season = 'Xuân';
  if ([4, 5, 6].includes(lunarMonth)) season = 'Hạ';
  else if ([7, 8, 9].includes(lunarMonth)) season = 'Thu';
  else if ([10, 11, 12].includes(lunarMonth)) season = 'Đông';

  // 3. Giờ Tướng Quân
  let isTuongQuan = false;
  if (season === 'Xuân' && [4, 10, 9].includes(hourChiIndex)) isTuongQuan = true;
  else if (season === 'Hạ' && [0, 3, 7].includes(hourChiIndex)) isTuongQuan = true;
  else if (season === 'Thu' && [2, 6, 1].includes(hourChiIndex)) isTuongQuan = true;
  else if (season === 'Đông' && [8, 5, 11].includes(hourChiIndex)) isTuongQuan = true;

  if (isTuongQuan) {
    badHours.push({
      name: 'Giờ Tướng Quân',
      description: 'Phạm giờ Tướng Quân, trẻ nhỏ thường hay quấy khóc ban đêm, giấc ngủ không sâu, dễ bị giật mình hoặc lên sài lở mẩn ngứa, nhưng lớn lên sẽ tự hết.'
    });
  }

  // 4. Giờ Diêm Vương
  let isDiemVuong = false;
  if (season === 'Xuân' && [1, 7].includes(hourChiIndex)) isDiemVuong = true;
  else if (season === 'Hạ' && [4, 10].includes(hourChiIndex)) isDiemVuong = true;
  else if (season === 'Thu' && [0, 6].includes(hourChiIndex)) isDiemVuong = true;
  else if (season === 'Đông' && [3, 9].includes(hourChiIndex)) isDiemVuong = true;

  if (isDiemVuong) {
    badHours.push({
      name: 'Giờ Diêm Vương',
      description: 'Phạm giờ Diêm Vương, thần kinh nhạy cảm, thuở nhỏ hay khóc thét và trợn mắt khi giật mình ban đêm. Nên giữ phòng ngủ luôn ấm cúng, tránh gió lạnh.'
    });
  }

  // 5. Giờ Dạ Đề
  let isDaDe = false;
  if (season === 'Xuân' && hourChiIndex === 6) isDaDe = true;
  else if (season === 'Hạ' && hourChiIndex === 9) isDaDe = true;
  else if (season === 'Thu' && hourChiIndex === 0) isDaDe = true;
  else if (season === 'Đông' && hourChiIndex === 3) isDaDe = true;

  if (isDaDe) {
    badHours.push({
      name: 'Giờ Dạ Đề',
      description: 'Phạm giờ Dạ Đề, trẻ có thói quen khóc dã đề ròng rã suốt đêm nhưng ngày lại ngủ rất ngon. Cần kiên nhẫn vỗ về và giữ tâm lý bình tĩnh.'
    });
  }

  return badHours;
}

/**
 * Tự động nhận diện các Cách Cục Đặc Biệt (Dựa theo sách Tử Vi Thực Hành & Tử Vi Tinh Điển)
 */
function findDacBietCachs(
  cungs: CungInfo[],
  menhIdx: number,
  thanIdx: number,
  chiYear: string,
  canYear: string
): { name: string; type: 'Cát' | 'Hung'; description: string }[] {
  const cachs: { name: string; type: 'Cát' | 'Hung'; description: string }[] = [];
  const menhCung = cungs[menhIdx];
  const allStarsInMenh = [...menhCung.chinhTinh.map(s => s.name), ...menhCung.phuTinh.map(s => s.name)];

  // 1. Vô chính diệu
  if (menhCung.chinhTinh.length === 0) {
    cachs.push({
      name: 'Mệnh Vô Chính Diệu',
      type: 'Cát',
      description: 'Mệnh không có chính tinh tọa thủ, như nhà không có chủ. Con người cực kỳ linh hoạt, mẫn tiệp, nhạy cảm với thời cuộc. Đắc lợi nhất khi gặp Tuần, Triệt hoặc Không tinh độc thủ.'
    });
  }

  // 2. Cơ Nguyệt Đồng Lương
  const hasCo = allStarsInMenh.includes('Thiên Cơ');
  const hasNguyet = allStarsInMenh.includes('Thái Âm');
  const hasDong = allStarsInMenh.includes('Thiên Đồng');
  const hasLuong = allStarsInMenh.includes('Thiên Lương');
  if (hasCo || hasNguyet || hasDong || hasLuong) {
    const checkCungIdxs = [menhIdx, (menhIdx - 4 + 12) % 12, (menhIdx + 4) % 12, (menhIdx + 6) % 12];
    const count = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter(s => {
      return checkCungIdxs.some(idx => cungs[idx].chinhTinh.some(st => st.name === s));
    }).length;
    if (count >= 3) {
      cachs.push({
        name: 'Cơ Nguyệt Đồng Lương Cách',
        type: 'Cát',
        description: 'Bộ chính tinh đắc cách, chủ về ôn hòa, thông tuệ, văn chương lỗi lạc, giàu lòng bác ái. Thích hợp theo nghiệp công chức, hành chính, học thuật, hoặc y khoa.'
      });
    }
  }

  // 3. Sát Phá Tham Cách
  const hasSat = allStarsInMenh.includes('Thất Sát');
  const hasPha = allStarsInMenh.includes('Phá Quân');
  const hasLiem = allStarsInMenh.includes('Liêm Trinh');
  const hasTham = allStarsInMenh.includes('Tham Lang');
  if (hasSat || hasPha || hasLiem || hasTham) {
    const checkCungIdxs = [menhIdx, (menhIdx - 4 + 12) % 12, (menhIdx + 4) % 12, (menhIdx + 6) % 12];
    const count = ['Thất Sát', 'Phá Quân', 'Liêm Trinh', 'Tham Lang'].filter(s => {
      return checkCungIdxs.some(idx => cungs[idx].chinhTinh.some(st => st.name === s));
    }).length;
    if (count >= 3) {
      cachs.push({
        name: 'Sát Phá Tham Cách (Trúc La Tam Hạn)',
        type: 'Cát',
        description: 'Cách cục dũng mãnh, ưa mạo hiểm, dấn thân xông pha. Đương số có chí hướng độc lập, quyết đoán, dễ tạo nên đột phá đột biến phi thường khi gặp thời vận tốt.'
      });
    }
  }

  // 4. Tử Phủ Đồng Cung
  if (allStarsInMenh.includes('Tử Vi') && allStarsInMenh.includes('Thiên Phủ')) {
    cachs.push({
      name: 'Tử Phủ Đồng Cung Cách',
      type: 'Cát',
      description: 'Đế tinh tọa lạc tại cung Dần hoặc Thân cùng Thiên Phủ. Là thượng cách tôn quý nhất của Tử Vi Đẩu Số, chủ về vạn dân ngưỡng vọng, tài lộc dồi dào, phú quý trọn đời.'
    });
  }

  // 5. Nhật Nguyệt Tịnh Minh / Song Huy
  const thaiDuongCung = cungs.find(c => c.chinhTinh.some(st => st.name === 'Thái Dương'));
  const thaiAmCung = cungs.find(c => c.chinhTinh.some(st => st.name === 'Thái Âm'));
  if (thaiDuongCung && thaiAmCung) {
    if ([3, 4, 5].includes(thaiDuongCung.cungIndex) && [9, 10, 11].includes(thaiAmCung.cungIndex)) {
      cachs.push({
        name: 'Nhật Nguyệt Tịnh Minh Cách',
        type: 'Cát',
        description: 'Vầng nhật nguyệt sáng rực chiếu rọi bản mệnh (Mặt trời ở Thìn/Tỵ, Mặt trăng ở Dậu/Tuất). Đương số cực kỳ thông minh, trí tuệ kiệt xuất, danh vọng và khoa bảng hiển hách.'
      });
    }
  }

  // 6. Thạch Trung Ẩn Ngọc
  if (allStarsInMenh.includes('Cự Môn') && [0, 6].includes(menhIdx)) {
    cachs.push({
      name: 'Thạch Trung Ẩn Ngọc Cách',
      type: 'Cát',
      description: 'Ngọc ẩn trong đá (Cự Môn tại Tý hoặc Ngọ). Con người có tài năng thuyết biện, lý luận sắc sảo. Cần vượt qua gian nan thủa thiếu thời mới mài dũa thành đại tài phú quý.'
    });
  }

  // 7. Linh Xương Đà Vũ
  const hasVanXuong = allStarsInMenh.includes('Văn Xương');
  const hasLinhTinh = allStarsInMenh.includes('Linh Tinh');
  const hasDaLa = allStarsInMenh.includes('Đà La');
  const hasVuKhuc = allStarsInMenh.includes('Vũ Khúc');
  if (hasVanXuong && hasLinhTinh && hasDaLa && hasVuKhuc && [4, 10].includes(menhIdx)) {
    cachs.push({
      name: 'Linh Xương Đà Vũ Cách',
      type: 'Hung',
      description: 'Cách cục kỵ nhất ở hai cung Thìn, Tuất. Chủ về tai ách bất ngờ, dễ gặp nạn sông nước hoặc phá tán cơ nghiệp trầm trọng, cần hết sức thận trọng khi vận hạn đi qua cung này.'
    });
  }

  // 8. Kình Đà Hiệp Kỵ
  const hasHoaKy = allStarsInMenh.some(s => s.startsWith('Hóa Kỵ'));
  const hasLocTon = allStarsInMenh.includes('Lộc Tồn');
  if (hasHoaKy && hasLocTon) {
    cachs.push({
      name: 'Kình Đà Hiệp Kỵ Cách',
      type: 'Hung',
      description: 'Mệnh có Hóa Kỵ đồng cung Lộc Tồn bị Kình Dương và Đà La giáp công kẹp hai bên. Bản mệnh dễ mang tai tiếng thị phi, cô lập, bị tiểu nhân ganh ghét ám hại làm hao tài tốn của.'
    });
  }

  return cachs;
}

export function calculateTuViChart(
  fullName: string,
  solarDay: number,
  solarMonth: number,
  solarYear: number,
  solarHour?: number,
  gender: 'Nam' | 'Nữ' = 'Nam'
): TuViChartReport {
  const hasBirthHour = solarHour !== undefined && solarHour >= 0 && solarHour <= 23;
  const hour = hasBirthHour ? solarHour! : 12;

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
    const stepFromDan = (i - 2 + 12) % 12;
    const canIdx = (startCanIndex + stepFromDan) % 10;
    const cungCan = THIEN_CAN[canIdx];
    const cungChi = DIA_CHI[i];

    const distanceToMenh = (menhIndex - i + 12) % 12;
    const cungName = TEN_12_CUNG[distanceToMenh];

    let daiHanOffset = 0;
    if (isThuanLy) {
      daiHanOffset = (i - menhIndex + 12) % 12;
    } else {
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

  const addChinhTinh = (pos: number, name: string, hanh: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ') => {
    const normPos = (pos + 48) % 12;
    const dacTinh = DAC_HAM_CHINH_TINH[name]?.[normPos] || 'B';
    cungs[normPos].chinhTinh.push({ name, type: 'chinh-tinh', hanh, dacTinh });
  };

  addChinhTinh(tuViPos, 'Tử Vi', 'Thổ');
  addChinhTinh(tuViPos - 1, 'Thiên Cơ', 'Mộc');
  addChinhTinh(tuViPos - 3, 'Thái Dương', 'Hỏa');
  addChinhTinh(tuViPos - 4, 'Vũ Khúc', 'Kim');
  addChinhTinh(tuViPos - 5, 'Thiên Đồng', 'Thủy');
  addChinhTinh(tuViPos - 8, 'Liêm Trinh', 'Hỏa');

  const thienPhuPos = (4 - tuViPos + 24) % 12;

  addChinhTinh(thienPhuPos, 'Thiên Phủ', 'Thổ');
  addChinhTinh(thienPhuPos + 1, 'Thái Âm', 'Thủy');
  addChinhTinh(thienPhuPos + 2, 'Tham Lang', 'Thủy');
  addChinhTinh(thienPhuPos + 3, 'Cự Môn', 'Thủy');
  addChinhTinh(thienPhuPos + 4, 'Thiên Tướng', 'Thủy');
  addChinhTinh(thienPhuPos + 5, 'Thiên Lương', 'Mộc');
  addChinhTinh(thienPhuPos + 6, 'Thất Sát', 'Kim');
  addChinhTinh(thienPhuPos + 10, 'Phá Quân', 'Thủy');

  // --- AN CÁC PHỤ TINH QUAN TRỌNG (Dựa theo tài liệu 1: Dịch Lý Huyền Cơ) ---
  const addPhuTinh = (pos: number, name: string, type: 'cat-tinh' | 'sat-tinh' | 'tu-hoa', hanh: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ') => {
    const normPos = (pos + 48) % 12;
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
  const mapCanToLocTon: Record<CanType, number> = {
    Giáp: 2, Ất: 3, Bính: 5, Đinh: 6, Mậu: 5, Kỷ: 6, Canh: 8, Tân: 9, Nhâm: 11, Quý: 0,
  };
  const locTonPos = mapCanToLocTon[canChiYear.can];
  addPhuTinh(locTonPos, 'Lộc Tồn', 'cat-tinh', 'Thổ');
  addPhuTinh((locTonPos + 1) % 12, 'Kình Dương', 'sat-tinh', 'Kim');
  addPhuTinh((locTonPos - 1 + 12) % 12, 'Đà La', 'sat-tinh', 'Kim');

  // 5. Thiên Khôi & Thiên Việt theo Can Năm
  const mapCanToKhoiViet: Record<CanType, [number, number]> = {
    Giáp: [1, 7], Mậu: [1, 7], Ất: [0, 8], Kỷ: [0, 8], Bính: [11, 9], Đinh: [11, 9], Canh: [6, 2], Tân: [6, 2], Nhâm: [3, 5], Quý: [3, 5],
  };
  const [khoiPos, vietPos] = mapCanToKhoiViet[canChiYear.can];
  addPhuTinh(khoiPos, 'Thiên Khôi', 'cat-tinh', 'Hỏa');
  addPhuTinh(vietPos, 'Thiên Việt', 'cat-tinh', 'Hỏa');

  // 6. Hỏa Tinh & Linh Tinh
  const yearChiIdx = DIA_CHI.indexOf(canChiYear.chi);
  let hoaKhoi = 1;
  let linhKhoi = 11;
  if (['Dần', 'Ngọ', 'Tuất'].includes(canChiYear.chi)) {
    hoaKhoi = 1; linhKhoi = 3;
  } else if (['Thân', 'Tý', 'Thìn'].includes(canChiYear.chi)) {
    hoaKhoi = 2; linhKhoi = 10;
  } else if (['Tỵ', 'Dậu', 'Sửu'].includes(canChiYear.chi)) {
    hoaKhoi = 3; linhKhoi = 10;
  } else {
    hoaKhoi = 9; linhKhoi = 10;
  }
  const hoaPos = isThuanLy ? (hoaKhoi + hourInfo.chiIndex) % 12 : (hoaKhoi - hourInfo.chiIndex + 12) % 12;
  const linhPos = isThuanLy ? (linhKhoi - hourInfo.chiIndex + 12) % 12 : (linhKhoi + hourInfo.chiIndex) % 12;
  addPhuTinh(hoaPos, 'Hỏa Tinh', 'sat-tinh', 'Hỏa');
  addPhuTinh(linhPos, 'Linh Tinh', 'sat-tinh', 'Hỏa');

  // --- AN CÁC SAO THUỘC VÒNG THÁI TUẾ (clockwise) ---
  addPhuTinh(yearChiIdx, 'Thái Tuế', 'cat-tinh', 'Hỏa');
  addPhuTinh((yearChiIdx + 1) % 12, 'Thiếu Dương', 'cat-tinh', 'Hỏa');
  addPhuTinh((yearChiIdx + 2) % 12, 'Tang Môn', 'sat-tinh', 'Mộc');
  addPhuTinh((yearChiIdx + 3) % 12, 'Thiếu Âm', 'cat-tinh', 'Thủy');
  addPhuTinh((yearChiIdx + 4) % 12, 'Quan Phù', 'sat-tinh', 'Hỏa');
  addPhuTinh((yearChiIdx + 5) % 12, 'Tử Phù', 'sat-tinh', 'Hỏa');
  addPhuTinh((yearChiIdx + 6) % 12, 'Tuế Phá', 'sat-tinh', 'Hỏa');
  addPhuTinh((yearChiIdx + 7) % 12, 'Long Đức', 'cat-tinh', 'Thủy');
  addPhuTinh((yearChiIdx + 8) % 12, 'Bạch Hổ', 'sat-tinh', 'Kim');
  addPhuTinh((yearChiIdx + 9) % 12, 'Phúc Đức', 'cat-tinh', 'Thổ');
  addPhuTinh((yearChiIdx + 10) % 12, 'Điếu Khách', 'sat-tinh', 'Hỏa');
  addPhuTinh((yearChiIdx + 11) % 12, 'Trực Phù', 'sat-tinh', 'Kim');

  // --- AN CÁC SAO THUỘC VÒNG BÁC SĨ (an xuôi/ngược theo isThuanLy) ---
  const bacSiSaoList = [
    { name: 'Bác Sĩ', type: 'cat-tinh' as const, hanh: 'Thủy' as const },
    { name: 'Lực Sỹ', type: 'cat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Thanh Long', type: 'cat-tinh' as const, hanh: 'Thủy' as const },
    { name: 'Tiểu Hao', type: 'sat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Tướng Quân', type: 'cat-tinh' as const, hanh: 'Mộc' as const },
    { name: 'Tấu Thư', type: 'cat-tinh' as const, hanh: 'Kim' as const },
    { name: 'Phi Liêm', type: 'sat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Hỷ Thần', type: 'cat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Bệnh Phù', type: 'sat-tinh' as const, hanh: 'Thổ' as const },
    { name: 'Đại Hao', type: 'sat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Phục Binh', type: 'sat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Quan Phủ', type: 'sat-tinh' as const, hanh: 'Hỏa' as const }
  ];
  for (let sIdx = 0; sIdx < 12; sIdx++) {
    const pos = isThuanLy ? (locTonPos + sIdx) % 12 : (locTonPos - sIdx + 12) % 12;
    addPhuTinh(pos, bacSiSaoList[sIdx].name, bacSiSaoList[sIdx].type, bacSiSaoList[sIdx].hanh);
  }

  // --- AN CÁC SAO THUỘC VÒNG TRÀNG SINH (an xuôi/ngược theo isThuanLy) ---
  const mapCucToTrangSinh: Record<string, number> = {
    'Hỏa Lục Cục': 2,
    'Mộc Tam Cục': 11,
    'Kim Tứ Cục': 5,
    'Thủy Nhị Cục': 8,
    'Thổ Ngũ Cục': 8,
  };
  const tsStartPos = mapCucToTrangSinh[cuc] || 8;
  const trangSinhSaoList = [
    { name: 'Tràng Sinh', type: 'cat-tinh' as const, hanh: 'Thủy' as const },
    { name: 'Mộc Dục', type: 'sat-tinh' as const, hanh: 'Thủy' as const },
    { name: 'Quan Đới', type: 'cat-tinh' as const, hanh: 'Kim' as const },
    { name: 'Lâm Quan', type: 'cat-tinh' as const, hanh: 'Kim' as const },
    { name: 'Đế Vượng', type: 'cat-tinh' as const, hanh: 'Kim' as const },
    { name: 'Suy', type: 'sat-tinh' as const, hanh: 'Thủy' as const },
    { name: 'Bệnh', type: 'sat-tinh' as const, hanh: 'Hỏa' as const },
    { name: 'Tử', type: 'sat-tinh' as const, hanh: 'Thủy' as const },
    { name: 'Mộ', type: 'sat-tinh' as const, hanh: 'Thổ' as const },
    { name: 'Tuyệt', type: 'sat-tinh' as const, hanh: 'Thổ' as const },
    { name: 'Thai', type: 'sat-tinh' as const, hanh: 'Thổ' as const },
    { name: 'Dưỡng', type: 'cat-tinh' as const, hanh: 'Thổ' as const }
  ];
  for (let sIdx = 0; sIdx < 12; sIdx++) {
    const pos = isThuanLy ? (tsStartPos + sIdx) % 12 : (tsStartPos - sIdx + 12) % 12;
    addPhuTinh(pos, trangSinhSaoList[sIdx].name, trangSinhSaoList[sIdx].type, trangSinhSaoList[sIdx].hanh);
  }

  // --- AN ĐÀO HOA, HỒNG LOAN, THIÊN HỶ, HOA CÁI ---
  let daoHoaPos = 0;
  if (['Thân', 'Tý', 'Thìn'].includes(canChiYear.chi)) daoHoaPos = 9;
  else if (['Dần', 'Ngọ', 'Tuất'].includes(canChiYear.chi)) daoHoaPos = 3;
  else if (['Tỵ', 'Dậu', 'Sửu'].includes(canChiYear.chi)) daoHoaPos = 6;
  else daoHoaPos = 0;
  addPhuTinh(daoHoaPos, 'Đào Hoa', 'cat-tinh', 'Mộc');

  const hongLoanPos = (3 - yearChiIdx + 12) % 12;
  const thienHyPos = (hongLoanPos + 6) % 12;
  addPhuTinh(hongLoanPos, 'Hồng Loan', 'cat-tinh', 'Thủy');
  addPhuTinh(thienHyPos, 'Thiên Hỷ', 'cat-tinh', 'Thủy');

  let hoaCaiPos = 0;
  if (['Thân', 'Tý', 'Thìn'].includes(canChiYear.chi)) hoaCaiPos = 4;
  else if (['Dần', 'Ngọ', 'Tuất'].includes(canChiYear.chi)) hoaCaiPos = 10;
  else if (['Tỵ', 'Dậu', 'Sửu'].includes(canChiYear.chi)) hoaCaiPos = 1;
  else hoaCaiPos = 7;
  addPhuTinh(hoaCaiPos, 'Hoa Cái', 'cat-tinh', 'Kim');

  // --- AN CÁC SAO KHÁC ---
  const thienDucPos = (9 + yearChiIdx) % 12;
  const nguyetDucPos = (5 + yearChiIdx) % 12;
  addPhuTinh(thienDucPos, 'Thiên Đức', 'cat-tinh', 'Hỏa');
  addPhuTinh(nguyetDucPos, 'Nguyệt Đức', 'cat-tinh', 'Hỏa');

  const thienTaiPos = (menhIndex + yearChiIdx) % 12;
  const thienThoPos = (thanIndex + yearChiIdx) % 12;
  addPhuTinh(thienTaiPos, 'Thiên Tài', 'cat-tinh', 'Thổ');
  addPhuTinh(thienThoPos, 'Thiên Thọ', 'cat-tinh', 'Thổ');

  // Cô Thần, Quả Tú
  let coThanPos = 0;
  let quaTuPos = 0;
  if (['Hợi', 'Tý', 'Sửu'].includes(canChiYear.chi)) {
    coThanPos = 2; quaTuPos = 10;
  } else if (['Dần', 'Mão', 'Thìn'].includes(canChiYear.chi)) {
    coThanPos = 5; quaTuPos = 1;
  } else if (['Tỵ', 'Ngọ', 'Mùi'].includes(canChiYear.chi)) {
    coThanPos = 8; quaTuPos = 4;
  } else {
    coThanPos = 11; quaTuPos = 7;
  }
  addPhuTinh(coThanPos, 'Cô Thần', 'sat-tinh', 'Thổ');
  addPhuTinh(quaTuPos, 'Quả Tú', 'sat-tinh', 'Thổ');

  // Kiếp Sát, Phá Toái
  let kiepSatPos = 0;
  if (['Thân', 'Tý', 'Thìn'].includes(canChiYear.chi)) kiepSatPos = 5;
  else if (['Dần', 'Ngọ', 'Tuất'].includes(canChiYear.chi)) kiepSatPos = 11;
  else if (['Tỵ', 'Dậu', 'Sửu'].includes(canChiYear.chi)) kiepSatPos = 2;
  else kiepSatPos = 8;
  addPhuTinh(kiepSatPos, 'Kiếp Sát', 'sat-tinh', 'Hỏa');

  let phaToaiPos = 0;
  if (['Tý', 'Ngọ', 'Mão', 'Dậu'].includes(canChiYear.chi)) phaToaiPos = 5;
  else if (['Dần', 'Thân', 'Tỵ', 'Hợi'].includes(canChiYear.chi)) phaToaiPos = 9;
  else phaToaiPos = 1;
  addPhuTinh(phaToaiPos, 'Phá Toái', 'sat-tinh', 'Hỏa');

  // Lưu Hà, Thiên Trù
  const mapCanToLuuHa: Record<CanType, number> = {
    Giáp: 9, Ất: 10, Bính: 7, Đinh: 4, Mậu: 5, Kỷ: 6, Canh: 8, Tân: 3, Nhâm: 11, Quý: 2
  };
  addPhuTinh(mapCanToLuuHa[canChiYear.can], 'Lưu Hà', 'sat-tinh', 'Thủy');

  const mapCanToThienTru: Record<CanType, number> = {
    Giáp: 5, Ất: 6, Bính: 5, Đinh: 6, Mậu: 6, Kỷ: 8, Canh: 2, Tân: 8, Nhâm: 9, Quý: 10
  };
  addPhuTinh(mapCanToThienTru[canChiYear.can], 'Thiên Trù', 'cat-tinh', 'Thổ');

  // Đẩu Quân, Thiên Không, Thiên Thương, Thiên Sứ
  const dauQuanPos = (yearChiIdx - (lunar.month - 1) + hourInfo.chiIndex + 24) % 12;
  addPhuTinh(dauQuanPos, 'Đẩu Quân', 'cat-tinh', 'Hỏa');

  const thienKhongPos = (yearChiIdx + 1) % 12;
  addPhuTinh(thienKhongPos, 'Thiên Không', 'sat-tinh', 'Hỏa');

  const noBocIdx = cungs.findIndex(c => c.cungName === 'Nô Bộc');
  const tatAchIdx = cungs.findIndex(c => c.cungName === 'Tật Ách');
  if (noBocIdx !== -1) addPhuTinh(noBocIdx, 'Thiên Thương', 'sat-tinh', 'Thổ');
  if (tatAchIdx !== -1) addPhuTinh(tatAchIdx, 'Thiên Sứ', 'sat-tinh', 'Thủy');

  // Thai Phụ, Phong Cáo, Tam Thai, Bát Tọa, Ân Quang, Thiên Quý
  addPhuTinh((vanKhucPos + 1) % 12, 'Thai Phụ', 'cat-tinh', 'Kim');
  addPhuTinh((vanKhucPos - 1 + 12) % 12, 'Phong Cáo', 'cat-tinh', 'Thổ');

  addPhuTinh((taPhuPos + lunar.day - 1) % 12, 'Tam Thai', 'cat-tinh', 'Thủy');
  addPhuTinh((huuBatPos - lunar.day + 1 + 24) % 12, 'Bát Tọa', 'cat-tinh', 'Thổ');

  addPhuTinh((vanXuongPos + lunar.day - 2 + 12) % 12, 'Ân Quang', 'cat-tinh', 'Mộc');
  addPhuTinh((vanKhucPos - lunar.day + 2 + 24) % 12, 'Thiên Quý', 'cat-tinh', 'Thủy');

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

  // --- KIỂM TRA GIỜ SINH PHẠM & CÁCH CỤC ĐẶC BIỆT ---
  const badHours = checkBadHours(lunar.month, lunar.day, canChiYear.chi, hourInfo.chiIndex, gender);
  const dacBietCachs = findDacBietCachs(cungs, menhIndex, thanIndex, canChiYear.chi, canChiYear.can);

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
      badHours,
      dacBietCachs,
    },
    cungs,
  };
}
