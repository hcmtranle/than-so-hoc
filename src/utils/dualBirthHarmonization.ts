import {
  generateFullNumerology,
  FullNumerologyReport,
  LETTER_TO_NUMBER,
  reduceNumber,
  ReductionResult,
} from './numerology';
import { calculateTuViChart, TuViChartReport } from './tuvi';

export interface BirthDateInput {
  day: number;
  month: number;
  year: number;
  hour?: number;
}

export interface DualBirthHarmonizationReport {
  hasDualBirth: boolean;
  realBirth: BirthDateInput;
  docBirth?: BirthDateInput;
  fullName: string;
  // Báo cáo số học riêng từng ngày
  realNumerology: FullNumerologyReport;
  docNumerology?: FullNumerologyReport;
  // Báo cáo Tử Vi lập theo ngày sinh thực tế
  tuvi: TuViChartReport;
  // Chỉ số dung hòa
  harmonyAnalysis: {
    realLifePath: string;
    docLifePath?: string;
    harmonyScore: number; // 0 - 100%
    energyDynamic: 'Đồng điệu hoàn hảo' | 'Tương hỗ bổ khuyết' | 'Mâu thuẫn phân tầng' | 'Thách thức chuyển hóa';
    coreWeight: {
      realWeight: number; // 70%
      docWeight: number; // 30%
    };
    dualPersonaDescription: string;
    bridgingNumbers: number[]; // Các con số ngày giấy tờ bổ khuyết cho ngày thực
    overloadedNumbers: number[]; // Các con số bị dư thừa khi cộng dồn cả 2 ngày
    actionAdvice: string[];
    // So sánh nhịp điệu thời gian
    timeRhythmComparison: {
      realPersonalYear: number;
      docPersonalYear?: number;
      explanation: string;
    };
  };
}

/**
 * Thuật toán AI phân tích và dung hòa 2 ngày sinh (Thực tế vs Giấy tờ)
 */
export function analyzeDualBirth(
  fullName: string,
  realBirth: BirthDateInput,
  docBirth?: BirthDateInput,
  aliasName: string = '',
  gender: 'Nam' | 'Nữ' = 'Nữ'
): DualBirthHarmonizationReport {
  // 1. Luôn tính toán Thần số học và Tử Vi gốc theo ngày sinh thực tế
  const realNum = generateFullNumerology(
    fullName,
    realBirth.day,
    realBirth.month,
    realBirth.year,
    aliasName
  );

  const realTuVi = calculateTuViChart(
    fullName,
    realBirth.day,
    realBirth.month,
    realBirth.year,
    realBirth.hour !== undefined ? realBirth.hour : 8,
    gender
  );

  // Nếu không có ngày sinh giấy tờ hoặc 2 ngày giống hệt nhau
  const isIdentical =
    !docBirth ||
    (docBirth.day === realBirth.day &&
      docBirth.month === realBirth.month &&
      docBirth.year === realBirth.year);

  if (isIdentical) {
    return {
      hasDualBirth: false,
      realBirth,
      fullName,
      realNumerology: realNum,
      tuvi: realTuVi,
      harmonyAnalysis: {
        realLifePath: realNum.lifePath.formatted,
        harmonyScore: 100,
        energyDynamic: 'Đồng điệu hoàn hảo',
        coreWeight: { realWeight: 100, docWeight: 0 },
        dualPersonaDescription:
          'Ngày sinh thực tế và giấy tờ hoàn toàn đồng nhất. Toàn bộ trường năng lượng sinh học và trường năng lượng xã hội hòa quyện nhất quán, không xảy ra xung đột hay phân tán.',
        bridgingNumbers: [],
        overloadedNumbers: [],
        actionAdvice: [
          'Tập trung tối đa vào việc phát huy Con Số Chủ Đạo gốc.',
          'Đi đúng nhịp điệu chu kỳ Năm Cá Nhân tự nhiên.',
        ],
        timeRhythmComparison: {
          realPersonalYear: realNum.timeNumbers.personalYearNumber,
          explanation: 'Nhịp điệu năm cá nhân sinh học và hành chính đồng bộ 100%.',
        },
      },
    };
  }

  // 2. Có ngày sinh giấy tờ khác biệt: Tính Thần số học cho ngày giấy tờ
  const docNum = generateFullNumerology(
    fullName,
    docBirth!.day,
    docBirth!.month,
    docBirth!.year,
    aliasName
  );

  const lpReal = realNum.lifePath.finalNumber;
  const lpDoc = docNum.lifePath.finalNumber;

  // Xác định nhóm năng lượng của số chủ đạo
  // Nhóm Trí não (Mind): 3, 6, 9
  // Nhóm Thể chất / Thực tiễn (Body): 1, 4, 7, 10
  // Nhóm Tâm hồn / Trực giác (Soul): 2, 5, 8, 11, 22, 33
  const getGroup = (num: number) => {
    if ([3, 6, 9].includes(num)) return 'Trí Não (Mind)';
    if ([1, 4, 7, 10].includes(num)) return 'Hành Động & Thực Tiễn (Body)';
    return 'Cảm Xúc & Trực Giác (Soul)';
  };

  const groupReal = getGroup(lpReal);
  const groupDoc = getGroup(lpDoc);

  // Tính điểm hòa hợp (Harmony Score)
  let harmonyScore = 70;
  let energyDynamic: 'Đồng điệu hoàn hảo' | 'Tương hỗ bổ khuyết' | 'Mâu thuẫn phân tầng' | 'Thách thức chuyển hóa' =
    'Tương hỗ bổ khuyết';

  if (realNum.lifePath.formatted === docNum.lifePath.formatted) {
    harmonyScore = 95;
    energyDynamic = 'Đồng điệu hoàn hảo';
  } else if (groupReal === groupDoc) {
    harmonyScore = 85;
    energyDynamic = 'Tương hỗ bổ khuyết';
  } else if (
    (groupReal === 'Trí Não (Mind)' && groupDoc === 'Hành Động & Thực Tiễn (Body)') ||
    (groupReal === 'Hành Động & Thực Tiễn (Body)' && groupDoc === 'Trí Não (Mind)')
  ) {
    harmonyScore = 75;
    energyDynamic = 'Tương hỗ bổ khuyết';
  } else {
    harmonyScore = 60;
    energyDynamic = 'Mâu thuẫn phân tầng';
  }

  // Phân tích ma trận kết hợp: Số thiếu trong ngày thực tế được ngày giấy tờ bổ khuyết (Bridging Numbers)
  const realCounts = realNum.birthChart.counts;
  const docCounts = docNum.birthChart.counts;

  const bridgingNumbers: number[] = [];
  const overloadedNumbers: number[] = [];

  for (let n = 1; n <= 9; n++) {
    const rc = realCounts[n] || 0;
    const dc = docCounts[n] || 0;
    if (rc === 0 && dc > 0) {
      bridgingNumbers.push(n);
    }
    if (rc + dc >= 4) {
      overloadedNumbers.push(n);
    }
  }

  // Diễn giải hiện tượng "Hai Mặt Tính Cách" (Dual Persona)
  let dualPersonaDescription = '';
  if (energyDynamic === 'Đồng điệu hoàn hảo') {
    dualPersonaDescription = `Dù ngày tháng khác nhau, cả ngày sinh thực tế và giấy tờ đều rút gọn về cùng Con Số Chủ Đạo ${realNum.lifePath.formatted}. Bạn thể hiện bản sắc rất đồng nhất trong cả đời sống riêng tư lẫn công việc xã hội.`;
  } else if (energyDynamic === 'Tương hỗ bổ khuyết') {
    dualPersonaDescription = `Ngày sinh thực tế chi phối bản chất gốc (Số Chủ Đạo ${realNum.lifePath.formatted} - Nhóm ${groupReal}), còn ngày sinh giấy tờ tạo nên diện mạo xã hội (Số Chủ Đạo ${docNum.lifePath.formatted} - Nhóm ${groupDoc}). Bạn có khả năng thích nghi linh hoạt: Bên trong sâu lắng hoặc độc lập theo ngày thực tế, nhưng khi ra ngoài công sở lại rất chuyên nghiệp và thuận lợi theo ngày giấy tờ.`;
  } else {
    dualPersonaDescription = `Hiện tượng phân tầng năng lượng rõ rệt: Bản ngã sâu thẳm của bạn vận hành theo Số Chủ Đạo ${realNum.lifePath.formatted}, nhưng môi trường xã hội và giấy tờ pháp lý lại ép bạn theo trường năng lượng Số Chủ Đạo ${docNum.lifePath.formatted}. Đôi khi bạn sẽ cảm thấy nội tâm mâu thuẫn, cảm giác 'xã hội nhìn nhận tôi không giống như con người thật bên trong của tôi'.`;
  }

  // Lời khuyên hành động thực tiễn
  const actionAdvice: string[] = [
    `Bản chất sinh học cốt lõi (70%): Luôn ưu tiên lắng nghe tiếng nói nội tâm theo ngày sinh thực tế (${realBirth.day}/${realBirth.month}/${realBirth.year}). Đây là tần số rung động quyết định sức khỏe, cảm xúc và bài học linh hồn của bạn.`,
    `Bộ áo giáp xã hội (30%): Tận dụng ngày sinh giấy tờ (${docBirth!.day}/${docBirth!.month}/${docBirth!.year}) khi xử lý các thủ tục hành chính, ký kết hợp đồng, giao dịch pháp lý và xây dựng thương hiệu nghề nghiệp.`,
  ];

  if (bridgingNumbers.length > 0) {
    actionAdvice.push(
      `Sự bù đắp diệu kỳ: Ngày giấy tờ đã tự động mang lại cho bạn các con số [${bridgingNumbers.join(
        ', '
      )}] vốn bị khuyết trong biểu đồ ngày sinh thực tế. Bạn có thể sử dụng môi trường học tập, công việc để rèn luyện các phẩm chất này một cách tự nhiên!`
    );
  }

  if (overloadedNumbers.length > 0) {
    actionAdvice.push(
      `Lưu ý giải tỏa năng lượng: Sự cộng hưởng của cả 2 ngày sinh làm con số [${overloadedNumbers.join(
        ', '
      )}] xuất hiện khá dày đặc. Hãy tập buông bớt sự căng thẳng hoặc khuynh hướng thái quá ở những con số này.`
    );
  }

  // So sánh nhịp điệu Năm Cá Nhân
  const realPY = realNum.timeNumbers.personalYearNumber;
  const docPY = docNum.timeNumbers.personalYearNumber;
  let timeExplanation = '';

  if (realPY === docPY) {
    timeExplanation = `Cả hai ngày sinh đều dẫn đến Năm Cá Nhân Số ${realPY}. Nhịp điệu biến chuyển trong năm diễn ra vô cùng mạch lạc và rõ nét.`;
  } else {
    timeExplanation = `Bạn đang trải qua nhịp điệu kép: Về mặt sinh học và cảm xúc bên trong, bạn đang ở Năm Cá Nhân Số ${realPY} (nhịp thực tế); nhưng về cơ hội công việc, giấy tờ và thành tựu xã hội bên ngoài, bạn chịu tác động của Năm Cá Nhân Số ${docPY}. Hãy khéo léo kết hợp cả hai để vừa dưỡng tâm vừa đạt thành tựu.`;
  }

  return {
    hasDualBirth: true,
    realBirth,
    docBirth,
    fullName,
    realNumerology: realNum,
    docNumerology: docNum,
    tuvi: realTuVi,
    harmonyAnalysis: {
      realLifePath: realNum.lifePath.formatted,
      docLifePath: docNum.lifePath.formatted,
      harmonyScore,
      energyDynamic,
      coreWeight: {
        realWeight: 70,
        docWeight: 30,
      },
      dualPersonaDescription,
      bridgingNumbers,
      overloadedNumbers,
      actionAdvice,
      timeRhythmComparison: {
        realPersonalYear: realPY,
        docPersonalYear: docPY,
        explanation: timeExplanation,
      },
    },
  };
}
