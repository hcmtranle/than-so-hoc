import { convertSolar2Lunar, getCanChiDay, LUC_THAP_HOA_GIAP, ElementType } from './lunar';
import { reduceNumber, calculateTimeNumbers, FullNumerologyReport } from './numerology';
import { TuViChartReport } from './tuvi';

export interface EnergyVector {
  label: string;
  score: number; // 0 - 100
  description: string;
  color: string;
}

export interface ElementalHarmony {
  dayCanChi: string;
  dayMenh: string;
  dayHanh: ElementType;
  userHanh: ElementType;
  relationship: 'Sinh nhập' | 'Sinh xuất' | 'Tỷ hòa' | 'Khắc nhập' | 'Khắc xuất';
  relationshipTitle: string;
  relationshipMeaning: string;
}

export interface DailyPersonalEnergy {
  targetDate: Date;
  dateString: string;
  lunarDateString: string;
  // Số học
  personalYear: number;
  personalMonth: number;
  personalDay: number;
  universalDay: number;
  dayTheme: string;
  dayDescription: string;
  // Ngũ hành Đông phương
  elemental: ElementalHarmony;
  // 4 Trục năng lượng
  vectors: {
    mental: EnergyVector;
    action: EnergyVector;
    emotional: EnergyVector;
    spiritual: EnergyVector;
  };
  // Định hướng điều chỉnh bản thân
  positives: string[];
  cautions: string[];
  microPractice: {
    title: string;
    duration: string;
    steps: string[];
  };
  // Định hướng cống hiến cho cuộc sống
  contributionGuidance: {
    coreMessage: string;
    actionSuggestion: string;
    communityImpact: string;
    dailyAffirmation: string;
  };
}

/**
 * Rút trích ngũ hành từ chuỗi Bản Mệnh Tử Vi (vd: 'Lộ Bàng Thổ' -> 'Thổ')
 */
export function extractElement(banMenh: string): ElementType {
  if (banMenh.includes('Kim')) return 'Kim';
  if (banMenh.includes('Mộc')) return 'Mộc';
  if (banMenh.includes('Thủy')) return 'Thủy';
  if (banMenh.includes('Hỏa')) return 'Hỏa';
  if (banMenh.includes('Thổ')) return 'Thổ';
  return 'Thổ';
}

/**
 * Phân tích tương quan Ngũ Hành giữa Ngày hiện tại và Bản Mệnh Đương số
 */
export function getElementalRelationship(dayHanh: ElementType, userHanh: ElementType): {
  relationship: 'Sinh nhập' | 'Sinh xuất' | 'Tỷ hòa' | 'Khắc nhập' | 'Khắc xuất';
  title: string;
  meaning: string;
} {
  if (dayHanh === userHanh) {
    return {
      relationship: 'Tỷ hòa',
      title: 'Đồng Thanh Tương Ứng (Tỷ Hòa)',
      meaning: `Hôm nay ngũ hành ${dayHanh} của vũ trụ đồng điệu với Bản Mệnh của bạn. Bạn được tiếp thêm sự vững vàng, tự tin vào chính mình, thích hợp để kiên trì theo đuổi lý tưởng và gắn kết chân thành.`,
    };
  }

  // Tương sinh: Kim -> Thủy -> Mộc -> Hỏa -> Thổ -> Kim
  const sinhMap: Record<ElementType, ElementType> = {
    Kim: 'Thủy',
    Thủy: 'Mộc',
    Mộc: 'Hỏa',
    Hỏa: 'Thổ',
    Thổ: 'Kim',
  };

  // Tương khắc: Kim -> Mộc -> Thổ -> Thủy -> Hỏa -> Kim
  const khacMap: Record<ElementType, ElementType> = {
    Kim: 'Mộc',
    Mộc: 'Thổ',
    Thổ: 'Thủy',
    Thủy: 'Hỏa',
    Hỏa: 'Kim',
  };

  if (sinhMap[dayHanh] === userHanh) {
    return {
      relationship: 'Sinh nhập',
      title: 'Vũ Trụ Nuôi Dưỡng (Sinh Nhập)',
      meaning: `Ngũ hành ngày (${dayHanh}) tương sinh cho Bản Mệnh (${userHanh}). Bạn như cây cỏ đón mưa lành, dễ gặp quý nhân hỗ trợ, tinh thần nhẹ nhõm, thuận lợi để tiếp thu tri thức mới và khởi động việc tốt lành.`,
    };
  }

  if (sinhMap[userHanh] === dayHanh) {
    return {
      relationship: 'Sinh xuất',
      title: 'Hào Hùng Phụng Sự (Sinh Xuất)',
      meaning: `Bản Mệnh (${userHanh}) sinh dưỡng cho ngày (${dayHanh}). Đây là ngày năng lượng cống hiến của bạn tuôn trào mạnh mẽ nhất. Trao đi tình thương, thời gian hay công sức hôm nay sẽ tạo ra phước báu lâu dài, nhưng hãy chú ý giữ nhịp thở và ngủ đủ giấc.`,
    };
  }

  if (khacMap[dayHanh] === userHanh) {
    return {
      relationship: 'Khắc nhập',
      title: 'Lửa Thử Vàng (Khắc Nhập)',
      meaning: `Ngũ hành ngày (${dayHanh}) thử thách Bản Mệnh (${userHanh}). Đừng lo âu, đây là cơ hội tôi luyện bản lĩnh và đức tính nhẫn nại. Hãy giữ tâm tĩnh, hạ thấp cái tôi, phản hồi thay vì phản ứng bốc đồng.`,
    };
  }

  // khacMap[userHanh] === dayHanh
  return {
    relationship: 'Khắc xuất',
    title: 'Làm Chủ Hoàn Cảnh (Khắc Xuất)',
    meaning: `Bản Mệnh (${userHanh}) khắc chế năng lượng ngày (${dayHanh}). Bạn nắm thế chủ động giải quyết các vướng mắc tồn đọng. Hãy dùng sự bao dung và lòng trắc ẩn để dẫn dắt, tránh áp đặt lên người xung quanh.`,
  };
}

/**
 * Kho dữ liệu ý nghĩa 9 Ngày Cá Nhân Pythagoras & Định hướng cống hiến
 */
const PERSONAL_DAY_KNOWLEDGE: Record<
  number,
  {
    theme: string;
    description: string;
    positives: string[];
    cautions: string[];
    microPractice: { title: string; duration: string; steps: string[] };
    contribution: {
      core: string;
      action: string;
      impact: string;
      affirmation: string;
    };
    baseVectors: { mental: number; action: number; emotional: number; spiritual: number };
  }
> = {
  1: {
    theme: 'Khởi Xướng & Độc Lập Kiến Tạo',
    description: 'Năng lượng mở đường của hạt mầm mới. Hôm nay thúc đẩy ý chí quyết đoán, sự tự tin và lòng dũng cảm bước ra khỏi vùng an toàn.',
    positives: [
      'Bắt đầu một thói quen tốt hoặc dự án đã ấp ủ từ lâu.',
      'Tự mình đưa ra quyết định mà không trì hoãn hay phụ thuộc ý kiến người khác.',
      'Chủ động tiên phong giải quyết vấn đề bằng góc nhìn tươi mới.',
    ],
    cautions: [
      'Tránh bảo thủ, độc đoán hoặc gắt gỏng khi người khác chưa theo kịp nhịp độ của bạn.',
      'Cẩn trọng trước sự kiêu ngạo; hãy biến sự tự tin thành ngọn lửa soi sáng chứ không đốt cháy.',
    ],
    microPractice: {
      title: 'Nghi thức Khởi Tâm Tươi Mới',
      duration: '3 phút vào buổi sáng',
      steps: [
        'Đứng thẳng lưng, hít sâu 3 hơi thở đầy lồng ngực.',
        'Viết ra giấy đúng 1 mục tiêu quan trọng nhất bạn muốn cống hiến hôm nay.',
        'Mỉm cười và tự nhủ: "Tôi làm chủ năng lượng của mình và bước đi can đảm."',
      ],
    },
    contribution: {
      core: 'Dẫn dắt bằng tấm gương hành động tích cực thay vì lời nói suông.',
      action: 'Hãy chủ động gánh vác một phần việc khó hoặc mở lời khích lệ một người đang mất phương hướng.',
      impact: 'Khi bạn can đảm tiến bước, bạn tiếp thêm sức mạnh cho cả tập thể cùng vượt qua rào cản.',
      affirmation: 'Tôi can đảm gieo hạt giống tốt lành và mang lại sinh khí mới cho mọi người quanh tôi.',
    },
    baseVectors: { mental: 85, action: 95, emotional: 60, spiritual: 70 },
  },
  2: {
    theme: 'Lắng Nghe, Kết Nối & Hòa Giải',
    description: 'Năng lượng êm dịu của sự đồng cảm, thấu suốt và hợp tác. Đây là thời khắc để gắn kết những mối quan hệ và lắng nghe tiếng nói sâu thẳm bên trong.',
    positives: [
      'Lắng nghe chân thành mà không phán xét hay ngắt lời người khác.',
      'Làm việc nhóm, hòa giải mâu thuẫn bằng sự dịu dàng và kiên nhẫn.',
      'Tin tưởng vào trực giác nhạy bén trong các quyết định liên quan đến con người.',
    ],
    cautions: [
      'Tránh nhạy cảm quá mức hoặc nuốt nước mắt chịu đựng để làm hài lòng tất cả.',
      'Đừng lùi bước trước xung đột lành mạnh; hãy nói sự thật với lòng yêu thương.',
    ],
    microPractice: {
      title: 'Khoảnh Khắc Lắng Nghe Trực Giác',
      duration: '5 phút yên tĩnh',
      steps: [
        'Đặt bàn tay phải lên ngực trái, cảm nhận nhịp đập của trái tim.',
        'Hỏi thầm: "Hôm nay ai quanh tôi đang cần một ánh nhìn ấm áp hay một sự nâng đỡ?"',
        'Gửi một niệm lành đến người vừa xuất hiện trong tâm trí bạn.',
      ],
    },
    contribution: {
      core: 'Trở thành nhịp cầu hòa hợp và điểm tựa cảm xúc dịu dàng cho người khác.',
      action: 'Dành 10 phút lắng nghe trọn vẹn một người bạn hoặc người thân mà không đưa ra lời khuyên nếu họ chưa yêu cầu.',
      impact: 'Một đôi tai biết lắng nghe có sức mạnh chữa lành lớn hơn ngàn lời giảng giải.',
      affirmation: 'Tôi lan tỏa sự an hòa, thấu cảm và yêu thương chân thành đến mọi người tôi gặp.',
    },
    baseVectors: { mental: 65, action: 55, emotional: 95, spiritual: 90 },
  },
  3: {
    theme: 'Sáng Tạo, Biểu Đạt & Lan Tỏa Niềm Vui',
    description: 'Năng lượng rạng rỡ của tiếng cười, nghệ thuật và ngôn từ. Hôm nay vũ trụ mở rộng cánh cửa sáng tạo, giúp bạn nâng đỡ tâm trạng của mọi người quanh mình.',
    positives: [
      'Chia sẻ những ý tưởng tươi sáng, viết lách, hội họa hoặc cất tiếng hát.',
      'Mang lại tiếng cười và góc nhìn lạc quan cho môi trường làm việc và gia đình.',
      'Giao tiếp cởi mở, giải tỏa cảm xúc bí bách bằng lời nói chân thành.',
    ],
    cautions: [
      'Tránh buôn chuyện, bàn tán thị phi hoặc dùng lời mỉa mai làm tổn thương người khác.',
      'Tránh phân tán năng lượng vào quá nhiều việc vui chơi mà bỏ quên cam kết cốt lõi.',
    ],
    microPractice: {
      title: 'Đánh Thức Nụ Cười Nội Tại',
      duration: '3 phút',
      steps: [
        'Đứng trước gương hoặc nhắm mắt, mỉm cười nhẹ nhàng với chính mình.',
        'Nghĩ về 3 điều nhỏ bé khiến bạn cảm thấy đời sống thật kỳ diệu.',
        'Gửi một tin nhắn cảm ơn hoặc một lời chúc hài hước đến đồng nghiệp/bạn bè.',
      ],
    },
    contribution: {
      core: 'Dùng ngôn từ và nụ cười để thắp sáng hy vọng, xua đi bầu không khí nặng nề.',
      action: 'Hãy kể một câu chuyện vui, khen ngợi thật lòng nỗ lực của ai đó hoặc sáng tạo một món quà tinh thần nhỏ.',
      impact: 'Niềm vui của bạn là liều thuốc giải tỏa căng thẳng cho cả không gian bạn hiện diện.',
      affirmation: 'Tôi là kênh dẫn của niềm vui, sự sáng tạo và ngôn từ nâng đỡ tâm hồn tha nhân.',
    },
    baseVectors: { mental: 90, action: 75, emotional: 90, spiritual: 65 },
  },
  4: {
    theme: 'Kỷ Luật, Trật Tự & Xây Đắp Nền Tảng',
    description: 'Năng lượng vững chãi như núi đá của số 4. Hôm nay là ngày để hiện thực hóa các kế hoạch, tổ chức lại công việc, chăm sóc sức khỏe và kiến thiết sự ngăn nắp.',
    positives: [
      'Hoàn tất các đầu việc chi tiết, văn bản, số liệu và tài chính một cách tỉ mỉ.',
      'Sắp xếp lại không gian sống và bàn làm việc cho thanh tịnh, quy củ.',
      'Duy trì kỷ luật ăn uống, tập luyện thể chất để nuôi dưỡng thân tâm bền bỉ.',
    ],
    cautions: [
      'Tránh cứng nhắc, máy móc ép buộc người khác phải làm theo tiêu chuẩn khắt khe của mình.',
      'Đừng để sự lo xa khiến bạn căng thẳng; hãy nhớ mọi ngôi nhà lớn đều xây từ từng viên gạch nhỏ.',
    ],
    microPractice: {
      title: 'Thanh Lọc Không Gian & Thân Thể',
      duration: '5 phút sắp xếp',
      steps: [
        'Dọn dẹp bàn làm việc: bỏ đi những giấy tờ rác, lau sạch bề mặt.',
        'Uống một ly nước ấm chậm rãi, cảm nhận nguồn sống đang thanh lọc cơ thể.',
        'Viết danh sách 3 việc quan trọng theo thứ tự ưu tiên rõ ràng.',
      ],
    },
    contribution: {
      core: 'Xây dựng một hệ thống chuẩn mực, đáng tin cậy để đồng đội cùng an tâm dựa vào.',
      action: 'Giúp đỡ tập thể hoàn thiện một quy trình, sửa một lỗi tồn đọng hoặc chăm sóc chu đáo hậu cần.',
      impact: 'Sự tỉ mỉ và trách nhiệm thầm lặng của bạn giữ cho cả guồng máy vận hành êm ái.',
      affirmation: 'Tôi hành động với kỷ luật, tình yêu thương và sự kiên trì bền bỉ cho lợi ích chung.',
    },
    baseVectors: { mental: 80, action: 90, emotional: 55, spiritual: 70 },
  },
  5: {
    theme: 'Linh Hoạt, Thích Ứng & Phá Vỡ Giới Hạn',
    description: 'Năng lượng của ngọn gió tự do, đổi mới và trải nghiệm. Hôm nay là cơ hội tuyệt vời để buông bỏ thói quen cũ rích, thử nghiệm cách làm mới và đón nhận sự bất ngờ.',
    positives: [
      'Dũng cảm thử một phương pháp mới, một lộ trình mới hoặc một cách tiếp cận sáng tạo.',
      'Linh hoạt chuyển hướng khi kế hoạch thay đổi thay vì bực bội phản kháng.',
      'Mở rộng kết nối xã hội, trò chuyện với những người đến từ các lĩnh vực khác nhau.',
    ],
    cautions: [
      'Tránh bốc đồng thiếu suy nghĩ, thèm vui chóng chán hoặc trốn tránh trách nhiệm.',
      'Tự do chân chính là tự do có định hướng đạo đức, không phải là buông thả bản năng.',
    ],
    microPractice: {
      title: 'Hít Thở Mở Rộng Không Gian',
      duration: '3 phút đổi mới',
      steps: [
        'Tạm dừng công việc, bước ra cửa sổ hoặc khoảng trời thoáng đãng.',
        'Nhìn xa về phía chân trời, hít thở sâu để giải phóng áp lực trong lồng ngực.',
        'Tự hỏi: "Có cách làm nào thông minh và nhân ái hơn cho việc tôi đang đối diện?"',
      ],
    },
    contribution: {
      core: 'Thổi bùng luồng sinh khí đổi mới, giúp mọi người không bị giam cầm trong tư duy lối mòn.',
      action: 'Đưa ra một sáng kiến cải tiến quy trình hoặc khuyến khích người khác nhìn nhận tích cực trước thay đổi bất ngờ.',
      impact: 'Sự can đảm thích ứng của bạn truyền cảm hứng cho mọi người cùng mở lòng tiến hóa.',
      affirmation: 'Tôi uyển chuyển như dòng nước, đón nhận đổi thay và luôn hướng về sự tự do có trí tuệ.',
    },
    baseVectors: { mental: 85, action: 85, emotional: 80, spiritual: 75 },
  },
  6: {
    theme: 'Yêu Thương, Chữa Lành & Phụng Sự Gia Đình',
    description: 'Năng lượng ấm áp của người bảo bọc và trái tim phụng sự. Đây là ngày đẹp nhất để chăm sóc tổ ấm, vỗ về những vết thương lòng và gieo mầm hạnh phúc.',
    positives: [
      'Dành thời gian chất lượng cho người thân, nấu một bữa ăn ngon hoặc gọi điện thăm hỏi cha mẹ.',
      'Chăm sóc cây xanh, thú cưng hoặc hỗ trợ những người yếu thế.',
      'Trang hoàng không gian sống cho ấm cúng, hài hòa và giàu tình thương.',
    ],
    cautions: [
      'Tránh can thiệp thô bạo, kiểm soát hoặc áp đặt kỳ vọng của mình lên người mình yêu.',
      'Đừng đóng vai "nạn nhân hy sinh"; hãy yêu thương bản thân trước khi muốn cứu rỗi người khác.',
    ],
    microPractice: {
      title: 'Gửi Niệm Lành Cho Người Thân Yêu',
      duration: '4 phút',
      steps: [
        'Ngồi tĩnh lặng, đặt tay lên ngực, hít thở nhẹ nhàng.',
        'Hình dung nụ cười của những người thân yêu và những người bạn cùng làm việc.',
        'Thầm nguyện: "Nguyện cho bạn được bình an, khỏe mạnh và luôn được che chở trong tình thương."',
      ],
    },
    contribution: {
      core: 'Sưởi ấm cuộc đời bằng tình yêu thương vô điều kiện và tinh thần phụng sự tận tụy.',
      action: 'Nấu một bữa cơm chân thành, làm việc nhà giúp người khác, hoặc gửi một món quà nhỏ bất ngờ bày tỏ lòng tri ân.',
      impact: 'Khi một gia đình hay một góc nhỏ được sưởi ấm, trật tự của toàn xã hội sẽ được hàn gắn.',
      affirmation: 'Trái tim tôi tràn ngập tình yêu thương và tôi phụng sự mọi người với tâm nguyện trong lành.',
    },
    baseVectors: { mental: 70, action: 70, emotional: 95, spiritual: 90 },
  },
  7: {
    theme: 'Tĩnh Tâm, Chiêm Nghiệm & Đúc Kết Tri Thức',
    description: 'Năng lượng sâu lắng của sự tĩnh mịch và ánh sáng tuệ giác. Hôm nay là ngày để quay vào bên trong, đọc sách, nghiên cứu, chiêm nghiệm quy luật tự nhiên và tìm về sự bình yên.',
    positives: [
      'Dành thời gian một mình trong không gian yên tĩnh, hòa mình vào thiên nhiên.',
      'Đọc sách chuyên sâu, đúc kết các bài học cuộc sống từ những vấp ngã đã qua.',
      'Thiền định, quan sát hơi thở để tâm trí được lọc sạch những tạp niệm.',
    ],
    cautions: [
      'Tránh hoài nghi cay đắng, cô lập bản thân trong sự lạnh lùng xa cách.',
      'Đừng quá sa đà vào lý thuyết suông; hãy biến tri thức thành sự hiểu biết dịu dàng với con người.',
    ],
    microPractice: {
      title: '5 Phút Thiền Định Hơi Thở',
      duration: '5 phút tĩnh lặng',
      steps: [
        'Tắt chuông điện thoại, ngồi xếp bằng hoặc ngồi thả lỏng trên ghế.',
        'Nhắm mắt lại, chỉ tập trung cảm nhận luồng khí vào ra nơi cánh mũi.',
        'Mỗi khi có suy nghĩ trỗi dậy, chỉ khẽ mỉm cười và đưa tâm trí trở về hơi thở.',
      ],
    },
    contribution: {
      core: 'Trao tặng thế giới sự điềm đạm, trí tuệ sâu sắc và góc nhìn minh triết.',
      action: 'Đúc kết một kinh nghiệm quý báu để chia sẻ lại cho đàn em hoặc viết nên những dòng tâm sự sâu sắc định hướng cộng đồng.',
      impact: 'Sự an định tĩnh lặng của bạn là chỗ dựa tinh thần bình an cho những ai đang bão giông.',
      affirmation: 'Tôi an trú trong tĩnh lặng nội tâm và để trí tuệ chân thật dẫn đường cho mọi hành xử.',
    },
    baseVectors: { mental: 95, action: 50, emotional: 60, spiritual: 100 },
  },
  8: {
    theme: 'Hiệu Quả, Tài Lực & Quản Trị Nhân Quả',
    description: 'Năng lượng mạnh mẽ của dòng chảy thịnh vượng, công bằng và năng lực thực thi đỉnh cao. Hôm nay là thời điểm để ra quyết định lớn về kinh doanh, tài chính và điều phối nguồn lực.',
    positives: [
      'Giải quyết dứt khoát các vấn đề liên quan đến hợp đồng, kinh doanh, đầu tư hoặc công việc trọng đại.',
      'Thực thi quyền lực và trách nhiệm với tinh thần liêm chính, công bằng tuyệt đối.',
      'Nhận thức sâu sắc quy luật Nhân - Quả: Gieo hạt thịnh vượng chân chính để gặt thành tựu bền lâu.',
    ],
    cautions: [
      'Tránh tham lam vụ lợi, toan tính hẹp hòi hoặc chèn ép người khác vì lợi ích riêng.',
      'Đừng biến mình thành nô lệ của tiền tài hay danh vọng; tiền bạc là phương tiện để cống hiến, không phải cứu cánh.',
    ],
    microPractice: {
      title: 'Tái Định Hình Ý Niệm Về Thịnh Vượng',
      duration: '3 phút suy ngẫm',
      steps: [
        'Hít sâu và nhắc nhở mình: "Mọi của cải tôi có đều là món quà vũ trụ ủy thác cho tôi quản lý."',
        'Tự hỏi: "Làm thế nào để dòng tiền và tài lực của tôi tạo thêm công ăn việc làm hoặc giúp đỡ người nghèo khó?"',
        'Ủng hộ một khoản nhỏ (hoặc dự định làm thiện nguyện) với tâm hoan hỷ.',
      ],
    },
    contribution: {
      core: 'Tạo dựng nguồn lực vật chất vững mạnh để bảo vệ, nâng đỡ và tái thiết đời sống cộng đồng.',
      action: 'Hỗ trợ một đối tác làm ăn chân chính, trả công xứng đáng cho người giúp việc hoặc tổ chức tài chính minh bạch cho dự án.',
      impact: 'Sự hào phóng và chuẩn mực của bạn biến của cải vật chất thành phước lành thực sự cho xã hội.',
      affirmation: 'Tôi thu hút sự thịnh vượng chân chính và sử dụng tài lực một cách sáng suốt để làm đẹp cuộc đời.',
    },
    baseVectors: { mental: 90, action: 95, emotional: 65, spiritual: 75 },
  },
  9: {
    theme: 'Bao Dung, Buông Xả & Đại Lượng Cống Hiến',
    description: 'Đỉnh cao của chu kỳ 9 ngày. Năng lượng của lòng từ bi, sự vị tha, khép lại những gì không còn hữu ích và dốc trọn bầu nhiệt huyết cho cộng đồng.',
    positives: [
      'Tha thứ cho những ai từng làm bạn tổn thương; buông xả ân oán cũ để nhẹ lòng.',
      'Tham gia hoặc khởi xướng các hoạt động thiện nguyện, bảo vệ môi trường, giúp đỡ người hoạn nạn.',
      'Hoàn tất chu kỳ công việc, dọn đường cho những hạt mầm mới của chu kỳ sau.',
    ],
    cautions: [
      'Tránh tiếc nuối quá khứ hoặc chìm trong nỗi buồn vu vơ khi phải buông bỏ điều cũ.',
      'Tránh làm từ thiện vì hư danh; hãy cho đi như bông hoa tỏa hương không đòi hỏi được cảm ơn.',
    ],
    microPractice: {
      title: 'Nghi Thức Buông Bỏ & Tha Thứ',
      duration: '5 phút thanh lọc tâm thức',
      steps: [
        'Viết ra giấy một nỗi bực bội hoặc một người mà bạn đang giận hờn.',
        'Hít sâu và thầm nói: "Tôi tha thứ cho bạn, tôi tha thứ cho chính mình, tôi buông tay để tự do."',
        'Xé mẩu giấy và vứt đi, cảm nhận tâm hồn nhẹ nhõm như cánh chim bay lượn.',
      ],
    },
    contribution: {
      core: 'Sống trọn vẹn với tinh thần phụng sự vị tha, không toan tính thiệt hơn.',
      action: 'Quyên góp quần áo cũ, chia sẻ bữa ăn, dọn dẹp rác nơi công cộng hoặc nâng đỡ một số phận kém may mắn.',
      impact: 'Lòng từ bi và đức hy sinh của bạn gieo nguồn cảm hứng cao thượng nhất vào lòng nhân thế.',
      affirmation: 'Tôi buông xả mọi chấp niệm, mở rộng dung lượng trái tim để ôm trọn và phụng sự cuộc sống.',
    },
    baseVectors: { mental: 80, action: 80, emotional: 95, spiritual: 95 },
  },
};

/**
 * Tính toán toàn diện năng lượng ngày hôm nay cho cá nhân
 */
export function calculateDailyAlignment(
  numerology: FullNumerologyReport,
  tuvi: TuViChartReport,
  targetDate: Date = new Date()
): DailyPersonalEnergy {
  const { input, lifePath, nameAnalysis } = numerology;
  const { info } = tuvi;

  const dd = targetDate.getDate();
  const mm = targetDate.getMonth() + 1;
  const yy = targetDate.getFullYear();

  // 1. Số học thời gian
  const timeNums = calculateTimeNumbers(input.day, input.month, targetDate);
  const pyn = timeNums.personalYearNumber;
  const pmn = timeNums.personalMonthNumber;
  const pdn = timeNums.personalDayNumber;
  const wyn = timeNums.worldYearNumber;

  // Ngày vũ trụ (Universal Day Number) = Rút gọn (WYN + Tháng dương lịch + Ngày dương lịch)
  const universalDay = reduceNumber(wyn + mm + dd, { keepMaster: false }).finalNumber;

  // 2. Âm lịch & Can Chi Đông phương
  const lunar = convertSolar2Lunar(dd, mm, yy);
  const dayCanChi = getCanChiDay(lunar.jd);
  const hoaGiap = LUC_THAP_HOA_GIAP[dayCanChi.full] || { menh: 'Sa Trung Kim', hanh: 'Kim' as ElementType };
  const userHanh = extractElement(info.banMenh);

  const elementalRelation = getElementalRelationship(hoaGiap.hanh, userHanh);

  // 3. Tra cứu tri thức ngày cá nhân
  const dayKnowledge = PERSONAL_DAY_KNOWLEDGE[pdn] || PERSONAL_DAY_KNOWLEDGE[1];

  // 4. Tùy biến các chỉ số năng lượng theo sự tương tác Ngũ Hành & Số Chủ Đạo
  const baseV = { ...dayKnowledge.baseVectors };

  // Điều chỉnh theo Ngũ Hành
  if (elementalRelation.relationship === 'Sinh nhập') {
    baseV.mental = Math.min(100, baseV.mental + 6);
    baseV.action = Math.min(100, baseV.action + 5);
    baseV.spiritual = Math.min(100, baseV.spiritual + 8);
  } else if (elementalRelation.relationship === 'Sinh xuất') {
    baseV.action = Math.min(100, baseV.action + 8);
    baseV.emotional = Math.min(100, baseV.emotional + 6);
    baseV.spiritual = Math.min(100, baseV.spiritual + 5);
  } else if (elementalRelation.relationship === 'Khắc nhập') {
    baseV.spiritual = Math.min(100, baseV.spiritual + 10);
    baseV.action = Math.max(40, baseV.action - 6);
  } else if (elementalRelation.relationship === 'Tỷ hòa') {
    baseV.action = Math.min(100, baseV.action + 7);
    baseV.mental = Math.min(100, baseV.mental + 5);
  }

  // Điều chỉnh theo Số chủ đạo
  const lpNum = lifePath.finalNumber;
  if (lpNum === pdn) {
    // Ngày cộng hưởng hoàn hảo với bản ngã
    baseV.mental = Math.min(100, baseV.mental + 10);
    baseV.action = Math.min(100, baseV.action + 10);
    baseV.spiritual = Math.min(100, baseV.spiritual + 10);
  }

  const vectors: DailyPersonalEnergy['vectors'] = {
    mental: {
      label: 'Trí Tuệ & Sáng Tạo',
      score: baseV.mental,
      description: baseV.mental >= 85 ? 'Tư duy sắc sảo, nhiều ý tưởng đột phá' : 'Tập trung duy trì mạch công việc ổn định',
      color: 'from-amber-500 to-amber-600',
    },
    action: {
      label: 'Hành Động & Thực Thi',
      score: baseV.action,
      description: baseV.action >= 85 ? 'Quyết đoán, giàu động lực hoàn thành mục tiêu' : 'Nên làm chắc chắn từng bước, tránh hấp tấp',
      color: 'from-emerald-500 to-emerald-600',
    },
    emotional: {
      label: 'Cảm Xúc & Kết Nối',
      score: baseV.emotional,
      description: baseV.emotional >= 85 ? 'Thấu cảm sâu sắc, dễ dàng mở lòng yêu thương' : 'Cảm xúc cân bằng, điềm tĩnh trước biến động',
      color: 'from-pink-500 to-pink-600',
    },
    spiritual: {
      label: 'Tĩnh Tâm & Trực Giác',
      score: baseV.spiritual,
      description: baseV.spiritual >= 85 ? 'Trực giác bén nhạy, dễ kết nối với sự bình yên' : 'Cần dành thêm chút thời gian hít thở tĩnh lặng',
      color: 'from-purple-500 to-purple-600',
    },
  };

  // 5. Kết hợp lời khuyên cống hiến gắn liền với Số Sứ Mệnh của người dùng
  const destinyNum = nameAnalysis.destinyNumber.finalNumber;
  const customContributionMessage = `${dayKnowledge.contribution.core} Đồng thời, với Số Sứ Mệnh ${nameAnalysis.destinyNumber.formatted} của bạn, hãy tận dụng thế mạnh này để mang lại điểm tựa tin cậy cho cộng đồng.`;

  return {
    targetDate,
    dateString: `${dd.toString().padStart(2, '0')}/${mm.toString().padStart(2, '0')}/${yy}`,
    lunarDateString: `Ngày ${lunar.day} tháng ${lunar.month}${lunar.isLeap ? ' (nhuận)' : ''} năm ${lunar.year}`,
    personalYear: pyn,
    personalMonth: pmn,
    personalDay: pdn,
    universalDay,
    dayTheme: dayKnowledge.theme,
    dayDescription: dayKnowledge.description,
    elemental: {
      dayCanChi: dayCanChi.full,
      dayMenh: hoaGiap.menh,
      dayHanh: hoaGiap.hanh,
      userHanh,
      relationship: elementalRelation.relationship,
      relationshipTitle: elementalRelation.title,
      relationshipMeaning: elementalRelation.meaning,
    },
    vectors,
    positives: dayKnowledge.positives,
    cautions: dayKnowledge.cautions,
    microPractice: dayKnowledge.microPractice,
    contributionGuidance: {
      coreMessage: customContributionMessage,
      actionSuggestion: dayKnowledge.contribution.action,
      communityImpact: dayKnowledge.contribution.impact,
      dailyAffirmation: dayKnowledge.contribution.affirmation,
    },
  };
}

/**
 * Dự báo nhịp điệu năng lượng 7 ngày liên tiếp từ ngày được chọn
 */
export function getSevenDaysEnergyRhythm(
  numerology: FullNumerologyReport,
  tuvi: TuViChartReport,
  startDate: Date = new Date()
): DailyPersonalEnergy[] {
  const result: DailyPersonalEnergy[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    result.push(calculateDailyAlignment(numerology, tuvi, d));
  }
  return result;
}
