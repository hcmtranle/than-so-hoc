/**
 * THAN-SO-HOC — TẠO NỘI DUNG LUẬN GIẢI AI (thay cho api/interpret.ts cũ)
 *
 * Nguyên tắc làm việc: Apps Script + GitHub để lưu/triển khai (không dùng
 * hàm serverless Vercel cho phần AI nữa). Client (App.tsx) POST dữ liệu đã
 * tính toán cố định (numerologyData/tuviData/focusArea) lên đây dưới dạng
 * text/plain (JSON string) để trình duyệt không bị chặn CORS preflight.
 *
 * CÀI ĐẶT (làm 1 lần):
 * 1. Project Settings → Script Properties → thêm GEMINI_API_KEY.
 * 2. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * 3. Dán URL /exec vào biến NAK_INTERPRET_URL trong than-so-hoc (src/App.tsx).
 */

const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

// ─── Trích nguyên văn từ numerologyKnowledge.json (nguồn: "Thay đổi cuộc
// sống với Nhân số học" — Lê Đỗ Quỳnh Hương & David A. Phillips, Ph.D.) —
// dùng làm dữ liệu nền (grounding) cho AI, đúng nguyên tắc "lấy dữ liệu từ
// Drive để AppScripts tạo nội dung".
const KNOWLEDGE = {
  source: {
    bookTitle: 'Thay đổi cuộc sống với Nhân số học',
    authors: 'Lê Đỗ Quỳnh Hương & David A. Phillips, Ph.D.',
    publisher: 'NXB Tổng Hợp TP.HCM & First News, 2020',
  },
  lifePathNumbers: {
    '2': { traits: 'Người nhạy cảm, trực giác tốt, khiêm tốn, tận tụy, có tinh thần hỗ trợ và hòa giải. Ít bị cái tôi chi phối.', mission: 'Làm việc hỗ trợ đắc lực dưới trướng người lãnh đạo năng động, phát huy lòng trung thành và trực giác.', remedies: 'Tập kiểm soát cảm xúc, phát triển năng lực não bộ và khả năng suy luận, tránh để sự nhạy cảm biến thành tự ti.', careers: 'Trợ lý cá nhân, ngoại giao, hoạt động xã hội, giáo dục, nghệ thuật theo nhóm.' },
    '3': { traits: 'Đầu óc nhanh nhạy, tư duy phân tích và đánh giá tốt, có óc hài hước, linh hoạt, nổi bật trong tương tác xã hội.', mission: 'Phát triển tư duy, lên kế hoạch, phân tích và hướng dẫn người khác thông qua lý trí sáng suốt.', remedies: 'Hạn chế chỉ trích gay gắt người kém nhanh nhạy, học cách cảm nhận cảm xúc của người khác, kiên nhẫn hơn với người thân.', careers: 'Khoa học, kế toán, quản trị kinh doanh, lập trình, phân tích hệ thống, viết lách, diễn xuất.' },
    '4': { traits: 'Thực tế, nguyên tắc, đáng tin cậy, tỉ mỉ, có óc tổ chức, thích bắt tay vào việc thực hành hơn lý thuyết suông.', mission: 'Xây dựng các nền tảng thực tế, tổ chức công việc bài bản, tạo dựng sự an toàn về đời sống vật chất.', remedies: 'Cân bằng giữa công việc và thư giãn thiền định, tránh bị cuốn quá mức vào chủ nghĩa vật chất và tiền bạc.', careers: 'Kỹ thuật, xây dựng, kinh doanh buôn bán, bác sĩ, quản lý doanh nghiệp.' },
    '5': { traits: 'Yêu tự do, giàu cảm xúc, có óc nghệ thuật, máu phiêu lưu, trực giác nhạy bén, sống động khi không bị trói buộc.', mission: 'Khám phá các chiều sâu cảm xúc thông qua tự do biểu đạt (nghệ thuật, viết lách, diễn xuất, du lịch).', remedies: 'Rèn luyện tính kiên nhẫn, tinh thần hợp tác, chú ý đến chi tiết, tiếp xúc với thiên nhiên để bình ổn tâm trạng thất thường.', careers: 'Diễn viên, nghệ sĩ, du lịch, nhà văn, họa sĩ, thiết kế, bán hàng lưu động.' },
    '6': { traits: 'Sáng tạo xuất chúng, yêu thương gia đình, giàu lòng trắc ẩn, ghét sự bất công, nhưng hay lo lắng thái quá.', mission: 'Kiến tạo vẻ đẹp và sự bình yên, chăm sóc và nâng cao chất lượng cuộc sống cho gia đình và cộng đồng.', remedies: 'Kiểm soát nỗi sợ và thói quen bảo bọc sở hữu con cái quá mức, học cách kiên quyết, buông bỏ lo âu vô cớ.', careers: 'Thiết kế, hội họa, chữa lành, hoạt động nhân đạo, giáo dục, chăm sóc sức khỏe.' },
    '7': { traits: "Khát khao học qua trải nghiệm thực tế, có năng lực tự tin bẩm sinh, triết lý sâu sắc, 'tiền hung hậu kiết'.", mission: 'Lĩnh hội các bài học lớn thông qua trải nghiệm hy sinh (sức khỏe, tiền tài hoặc tình cảm) để sau đó truyền đạt lại cho đời.', remedies: 'Sống có kỷ luật, lắng nghe lời khuyên khôn ngoan từ người khác, chủ động hy sinh phụng sự để giảm các bài học mất mát bị động.', careers: 'Ngành luật, giảng dạy, nghiên cứu triết học, khoa học, y khoa.' },
    '8': { traits: 'Độc lập, tự tin, cá tính mạnh mẽ, có năng lực quản lý điều hành xuất sắc, lòng trắc ẩn với người yếu thế.', mission: 'Thể hiện lòng biết ơn và học cách bày tỏ cảm xúc ấm áp thay vì giữ vẻ ngoài lạnh nhạt, xây dựng sự độc lập bền vững.', remedies: 'Tập mở lòng biểu đạt tình cảm với người thân, tránh nhầm lẫn giữa độc lập cá nhân với việc kiểm soát người khác.', careers: 'Lãnh đạo doanh nghiệp lớn, tài chính, ngân hàng, chứng khoán, du lịch.' },
    '9': { traits: 'Đầy hoài bão, tinh thần trách nhiệm cao, lý tưởng nhân văn sâu sắc, thật thà trung thực, coi trọng con người.', mission: 'Phụng sự nâng cao đời sống cộng đồng, biến các lý tưởng nhân văn cao đẹp thành hành động cụ thể ở đời thực.', remedies: 'Học cách quản lý tài chính cá nhân, bớt phán xét người có lý tưởng khác mình, tập cười vui dí dỏm để cân bằng tâm trí.', careers: 'Tổ chức an sinh xã hội, giáo dục, viện nghiên cứu, tôn giáo.' },
    '10': { traits: 'Linh hoạt, thích nghi cực tốt, vui vẻ, lịch thiệp, phong thái hòa nhã, có sự can đảm tiên phong trong lĩnh vực mới.', mission: 'Đưa sự uyển chuyển và tinh thần lạc quan vào cuộc sống, giúp người khác thích ứng trước những biến động lớn.', remedies: 'Kiểm soát cái tôi, tránh lối sống hời hợt nông cạn chạy theo niềm vui nhất thời, rèn luyện tính kỷ luật và chiều sâu nội tâm.', careers: 'Thể thao, giải trí, thiết kế nội thất, bán hàng chuyên nghiệp, ngoại giao.' },
    '11': { traits: 'Trường năng lượng tâm linh mạnh mẽ, trực giác cao độ, nhạy cảm, trung thực, công tâm, yêu thích giá trị văn hóa tinh tế.', mission: 'Nâng cao nhận thức và dẫn dắt tinh thần cho cộng đồng tiến vào kỷ nguyên nhận thức mới.', remedies: 'Cân bằng giữa lý tưởng tinh thần và đời sống vật chất thực tế, tránh để bị quyến rũ bởi cám dỗ vật chất làm lạc hướng.', careers: 'Nhà giáo dục, hoạt động xã hội, thủ lĩnh tinh thần, huấn luyện phát triển bản thân.' },
    '22/4': { traits: 'Con số vua (Master number) với tiềm năng vô hạn; hội tụ trực giác tâm linh của 11 và óc thực tiễn của số 4.', mission: 'Kiến thiết và lãnh đạo các công trình, tổ chức tầm cỡ nhằm phục vụ và nâng cao phúc lợi chung của nhân loại.', remedies: 'Cân bằng giữa làm việc và nghỉ ngơi giải trí qua nghệ thuật, kiểm soát cảm xúc, tránh lối sống ám ảnh tiền tài.', careers: 'Lãnh đạo tổ chức quốc tế, doanh nghiệp lớn, công nghệ thông tin, văn hóa nghệ thuật.' },
  },
  personalYear: {
    formula: 'PYN = [Năm thế giới WYN] + [Tháng sinh] + [Ngày sinh]',
    years: {
      '1': 'Năm của sự điều chỉnh quyết liệt: Bắt đầu chu kỳ 9 năm mới, tự tin bứt phá, thay đổi thói quen cũ và xây dựng lối sống mới.',
      '2': 'Năm của phát triển tâm linh và chia sẻ: Lắng dịu cảm xúc, phát triển trực giác, thiền định và học cách hợp tác hòa ái.',
      '3': 'Năm của mở mang tâm trí: Trí não nhạy bén, học hỏi kiến thức mới, du ngoạn khám phá tri thức.',
      '4': 'Năm của sự củng cố nội lực (Năm trũng): Tái tạo năng lượng, ổn định thể chất và vật chất, tránh thay đổi lớn mang tính mạo hiểm.',
      '5': 'Năm của sự tự do: Kết nối trực giác và cảm xúc, tự do biểu đạt nghệ thuật, mở rộng mối quan hệ.',
      '6': 'Năm của sáng tạo (Đỉnh cao mini): Thành quả sáng tạo nở rộ, chăm sóc gia đình, giải tỏa vướng mắc tình cảm.',
      '7': 'Năm của tập trung vượt chướng ngại (Năm trũng): Học từ trải nghiệm thực tế, củng cố nội lực, chuẩn bị cho chu kỳ mới.',
      '8': 'Năm của độc lập và trí tuệ: Trỗi dậy mạnh mẽ, nâng cao vị thế tài chính và độc lập tinh thần.',
      '9': 'Năm đỉnh điểm thay đổi: Khép lại chu kỳ cũ, hoàn tất các món nợ cũ, chuyển đổi công việc hoặc nơi ở, chuẩn bị cho chu kỳ mới.',
    },
  },
  karmicDebts: {
    '13/4': { name: 'Nợ nghiệp 13/4 (Nợ lười biếng hoặc trốn tránh trách nhiệm)', meaning: 'Trong tiền kiếp hoặc quá khứ từng đùn đẩy trách nhiệm hoặc ỷ lại. Hiện tại phải làm việc chăm chỉ gấp đôi, gặp nhiều trở ngại để học tính kỷ luật và kiên trì.', remedies: 'Tuyệt đối không đi đường tắt, làm việc cẩn thận từ những chi tiết nhỏ nhất, rèn tính trật tự và trách nhiệm với tập thể.' },
    '14/5': { name: 'Nợ nghiệp 14/5 (Nợ lạm dụng tự do)', meaning: 'Từng lạm dụng tự do cá nhân gây ảnh hưởng đến người khác hoặc sa đà vào các thú vui vô bổ. Hiện tại cuộc sống thường gặp biến động bất ngờ, thử thách tính tự chủ.', remedies: 'Tự đặt ra giới hạn đạo đức cho bản thân, học cách điều độ trong mọi thói quen, không chạy trốn trách nhiệm khi gặp khó khăn.' },
    '16/7': { name: 'Nợ nghiệp 16/7 (Nợ cái tôi và mối quan hệ)', meaning: 'Từng để cái tôi hoặc sự kiêu ngạo làm tổn thương người khác trong tình cảm. Hiện tại dễ trải qua sự sụp đổ bất ngờ trong lòng tin hoặc tình yêu để thanh lọc tâm hồn.', remedies: 'Học cách khiêm nhường, buông bỏ cái tôi độc tôn, mở lòng đón nhận tình yêu thương chân thành không điều kiện và hướng về tâm linh.' },
    '19/1': { name: 'Nợ nghiệp 19/1 (Nợ lạm quyền và ích kỷ)', meaning: 'Từng sử dụng quyền lực áp chế người khác hoặc chỉ biết đến lợi ích bản thân. Hiện tại thường phải tự lực cánh sinh một mình, ít người giúp đỡ để thấu hiểu sự độc lập chân chính.', remedies: 'Sẵn sàng đón nhận sự hỗ trợ từ người khác, lắng nghe ý kiến cộng đồng, không bảo thủ độc đoán, biết chia sẻ quyền lợi.' },
  },
};

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const numerologyData = body.numerologyData;
    const tuviData = body.tuviData || {};
    const focusArea = body.focusArea || 'Toàn diện cuộc sống & Sự nghiệp';

    if (!numerologyData) return json_({ error: 'Thiếu dữ liệu Thần số học đã tính toán.' });

    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) return json_({ error: 'Chưa cấu hình GEMINI_API_KEY trên Apps Script.' });

    const grounding = buildGrounding_(numerologyData);
    const systemPrompt = buildSystemPrompt_();
    const userPrompt = buildUserPrompt_(numerologyData, tuviData, focusArea, grounding);

    const text = callGemini_(apiKey, systemPrompt, userPrompt);
    return json_({ interpretation: text, generatedAt: new Date().toISOString() });
  } catch (err) {
    const msg = (err && err.message) || 'Có lỗi xảy ra khi kết nối với Gemini AI.';
    const overloaded = /503|overloaded|UNAVAILABLE|high demand/i.test(msg);
    return json_({
      error: overloaded
        ? 'Hệ thống AI hiện đang có lượng truy cập cao (503). Vui lòng bấm nút "Tạo Luận Giải Chuyên Sâu" lại sau ít giây.'
        : msg,
    });
  }
}

function doGet() {
  return json_({ status: 'ok', note: 'Dùng POST để lấy luận giải.' });
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function lifePathKey_(lifePath) {
  if (!lifePath) return null;
  if (lifePath.masterNumber === 22) return '22/4';
  return String(lifePath.masterNumber || lifePath.finalNumber || '');
}

function buildGrounding_(numerologyData) {
  const lines = [];
  const lpKey = lifePathKey_(numerologyData.lifePath);
  const lp = lpKey && KNOWLEDGE.lifePathNumbers[lpKey];
  if (lp) {
    lines.push(
      'SỐ CHỦ ĐẠO ' + (numerologyData.lifePath.formatted || lpKey) + ' (trích nguyên văn "' + KNOWLEDGE.source.bookTitle + '" — ' + KNOWLEDGE.source.authors + '):\n' +
      '- Đặc điểm: ' + lp.traits + '\n' +
      '- Sứ mệnh: ' + lp.mission + '\n' +
      '- Cách hoá giải/phát triển: ' + lp.remedies + '\n' +
      '- Nghề nghiệp phù hợp: ' + lp.careers
    );
  }
  const py = numerologyData.timeNumbers && numerologyData.timeNumbers.personalYearNumber;
  const pyText = py && KNOWLEDGE.personalYear.years[String(py)];
  if (pyText) {
    lines.push('NĂM CÁ NHÂN SỐ ' + py + ' (công thức ' + KNOWLEDGE.personalYear.formula + '): ' + pyText);
  }
  (numerologyData.allKarmicDebts || []).forEach(function (code) {
    const kd = KNOWLEDGE.karmicDebts[code];
    if (kd) lines.push(kd.name + ':\n- Ý nghĩa: ' + kd.meaning + '\n- Cách hoá giải: ' + kd.remedies);
  });
  return lines.join('\n\n');
}

function buildSystemPrompt_() {
  return "Bạn là Đại Chuyên gia Tư vấn Cao cấp về Thần số học Pythagoras (thấu hiểu trọn vẹn bộ tác phẩm kinh điển \"Thay đổi cuộc sống với Nhân số học\" của Lê Đỗ Quỳnh Hương & David A. Phillips, Ph.D.) và Bát Tự - Tử Vi Đẩu Số Phương Đông chính thống (đặc biệt thấu suốt triết lý của cổ thư \"Tử Vi Thực Hành\" - Dịch Lý Huyền Cơ và tác phẩm kinh điển \"Tử Vi Tinh Điển\" - Vũ Tài Lục), kết hợp Tâm lý học hành vi hiện đại.\n\n" +
    "NGUYÊN TẮC BẮT BUỘC & ĐẲNG CẤP CHUYÊN NGHIỆP:\n" +
    "1. TUYỆT ĐỐI KHÔNG tự tính lại bất kỳ con số hay vị trí sao nào. Tất cả các con số, chỉ số, sao và vị trí cung đều đã được hệ thống tính toán chính xác 100% bằng code thuần và cung cấp trong dữ liệu đầu vào.\n" +
    "2. PHẦN \"DỮ LIỆU NỀN TRÍCH NGUYÊN VĂN\" bên dưới là trích dẫn THẬT từ sách nguồn — PHẢI bám sát, không bịa thêm ý trái ngược, có thể diễn giải sâu hơn nhưng không được mâu thuẫn với trích dẫn.\n" +
    "3. BÀI LUẬN PHẢI CỰC KỲ CHI TIẾT, TOÀN DIỆN, ĐÀO SÂU BẢN CHẤT. Mỗi đề mục cần phân tích từ 2-4 đoạn văn sâu sắc, giàu hình tượng, văn phong truyền cảm hứng, ấm áp, khai sáng và khoa học.\n" +
    "4. KẾT HỢP ĐỈNH CAO ĐÔNG - TÂY: Luôn làm sáng tỏ sự tương hỗ giữa Bản Mệnh Ngũ Hành Nạp Âm & Cung Mệnh Tử Vi với Số Chủ Đạo Pythagoras.\n" +
    "5. TÍNH ỨNG DỤNG THỰC TIỄN CAO: Cung cấp giải pháp cụ thể, lộ trình hành động theo Tuần - Tháng - Năm cá nhân.\n" +
    "6. NHẤN MẠNH NHỊP ĐIỆU VŨ TRỤ: luôn gắn các luận giải với sự chuyển động của chu kỳ cá nhân (năm/tháng/ngày cá nhân) tác động đến đời sống theo từng giai đoạn cụ thể, không nói chung chung.\n" +
    "7. Luôn kết thúc bằng TUYÊN BỐ MIỄN TRỪ PHÁP LÝ & Y TẾ ngắn gọn, trang trọng.";
}

function buildUserPrompt_(numerologyData, tuviData, focusArea, grounding) {
  const na = numerologyData.nameAnalysis || {};
  const tn = numerologyData.timeNumbers || {};
  const cungMenh = (tuviData.cungs || []).filter(function (c) { return c.isMenh; })[0];
  const cungThan = (tuviData.cungs || []).filter(function (c) { return c.isThan; })[0];
  const pyramidsText = (numerologyData.pyramids || []).map(function (p) {
    return '  + Đỉnh ' + p.peakNumber + ': ' + p.age + ' tuổi (Năm ' + p.targetYear + ') - Số ' + p.formatted + ': ' + p.meaning;
  }).join('\n');

  return 'DỮ LIỆU NỀN TRÍCH NGUYÊN VĂN (phải bám sát, không mâu thuẫn):\n' + (grounding || '(không có mục khớp)') + '\n\n' +
    'DƯỚI ĐÂY LÀ HỒ SƠ DỮ LIỆU ĐÃ TÍNH TOÁN CỐ ĐỊNH CHÍNH XÁC:\n' +
    '1. THÔNG TIN ĐƯƠNG SỐ:\n' +
    '- Họ tên khai sinh: ' + (numerologyData.input && numerologyData.input.fullName) + '\n' +
    '- Tên thường gọi: ' + ((numerologyData.input && numerologyData.input.aliasName) || 'Không có') + '\n' +
    '- Ngày sinh Dương lịch: ' + (numerologyData.input && numerologyData.input.day) + '/' + (numerologyData.input && numerologyData.input.month) + '/' + (numerologyData.input && numerologyData.input.year) + '\n' +
    '- Giới tính: ' + ((tuviData.info && tuviData.info.gender) || 'Nữ') + '\n' +
    '- Nơi sinh: ' + ((tuviData.info && tuviData.info.birthPlace) || 'Việt Nam') + '\n' +
    '- Trọng tâm tư vấn mong muốn: ' + (focusArea || 'Toàn diện cuộc sống & Sự nghiệp') + '\n\n' +
    '2. KẾT QUẢ THẦN SỐ HỌC PYTHAGORAS:\n' +
    '- Số chủ đạo (Life Path): ' + (numerologyData.lifePath && numerologyData.lifePath.formatted) + '\n' +
    '- Số ngày sinh: ' + (numerologyData.dayNumber && numerologyData.dayNumber.formatted) + '\n' +
    '- Số linh hồn: ' + (na.soulNumber && na.soulNumber.formatted) + '\n' +
    '- Số nhân cách / biểu đạt: ' + (na.personalityNumber && na.personalityNumber.formatted) + '\n' +
    '- Số sứ mệnh: ' + (na.destinyNumber && na.destinyNumber.formatted) + '\n' +
    '- Số thái độ: ' + (numerologyData.attitudeNumber && numerologyData.attitudeNumber.formatted) + '\n' +
    '- Số trưởng thành: ' + (numerologyData.maturityNumber && numerologyData.maturityNumber.formatted) + '\n' +
    '- Nợ nghiệp phát hiện: ' + ((numerologyData.allKarmicDebts || []).length ? numerologyData.allKarmicDebts.join(', ') : 'Không có nợ nghiệp') + '\n' +
    '- Năm cá nhân hiện tại (PYN): Số ' + tn.personalYearNumber + ' (Năm thế giới: ' + tn.worldYearNumber + ')\n' +
    '- Tháng cá nhân: ' + tn.personalMonthNumber + ', Ngày cá nhân: ' + tn.personalDayNumber + '\n' +
    '- 4 Đỉnh cao Kim tự tháp:\n' + pyramidsText + '\n\n' +
    '3. KẾT QUẢ LÁ SỐ TỬ VI ĐẨU SỐ:\n' +
    '- Âm lịch: ' + (tuviData.info && tuviData.info.lunarDate) + '\n' +
    '- Bản Mệnh: ' + (tuviData.info && tuviData.info.banMenh) + '\n' +
    '- Cục: ' + (tuviData.info && tuviData.info.cuc) + '\n' +
    '- Cung Mệnh: ' + (cungMenh ? cungMenh.cungChi : 'Chưa rõ') + '\n' +
    '- Cung Thân: ' + (cungThan ? cungThan.cungChi : 'Chưa rõ') + '\n' +
    '- Chủ Mệnh: ' + (tuviData.info && tuviData.info.chuMenh) + ', Chủ Thân: ' + (tuviData.info && tuviData.info.chuThan) + '\n\n' +
    'YÊU CẦU TRÌNH BÀY BẢN BÁO CÁO TOÀN DIỆN VỚI CẤU TRÚC 8 CHƯƠNG CHI TIẾT:\n' +
    '# I. KHÍ CHẤT BẢN THỂ & SỰ GIAO THOA ĐÔNG - TÂY\n' +
    '# II. CẤU TRÚC NỘI TÂM, ĐỘNG LỰC ẨN & BẢN NGÃ\n' +
    '# III. TIỀM NĂNG SỰ NGHIỆP, TÀI CHÍNH & VÙNG THIÊN TÀI\n' +
    '# IV. TÌNH CẢM, GIA ĐẠO & CÁC MỐI QUAN HỆ TRỌNG YẾU\n' +
    '# V. HOÁ GIẢI NỢ NGHIỆP, SỐ THIẾU & CÂN BẰNG BIỂU ĐỒ\n' +
    '# VI. ĐỊNH HƯỚNG 4 ĐỈNH CAO KIM TỰ THÁP CUỘC ĐỜI\n' +
    '# VII. NHỊP ĐIỆU VŨ TRỤ & BẢN ĐỒ HÀNH ĐỘNG THEO GIAI ĐOẠN\n' +
    '(Phân tích cách chu kỳ cá nhân — Năm ' + tn.personalYearNumber + ', Tháng ' + tn.personalMonthNumber + ', Ngày ' + tn.personalDayNumber + ' — tác động cụ thể tới đời sống đương số NGAY GIAI ĐOẠN HIỆN TẠI; chiến lược hành động theo Tuần - Tháng - Năm.)\n' +
    '# VIII. NHỊP SỐNG HÔM NAY\n' +
    '(Một đoạn ngắn: năng lượng ngày cá nhân số ' + tn.personalDayNumber + ' hôm nay, và 1 câu tâm niệm/khẳng định tích cực riêng cho đương số.)\n\n' +
    '---\n' +
    '*Tuyên bố miễn trừ: Mọi thông tin phân tích mang tính tham khảo, phát triển bản thân và định hướng tích cực, không thay thế các tư vấn chuyên môn về y tế, pháp lý hoặc tài chính.*';
}

function callGemini_(apiKey, systemPrompt, userPrompt) {
  let lastError = null;
  for (let i = 0; i < GEMINI_MODELS.length; i++) {
    const model = GEMINI_MODELS[i];
    try {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(apiKey);
      const payload = {
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: { temperature: 0.25 },
      };
      const resp = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(payload),
        muteHttpExceptions: true,
      });
      const code = resp.getResponseCode();
      const json = JSON.parse(resp.getContentText());
      if (code === 200) {
        const text = json.candidates && json.candidates[0] && json.candidates[0].content &&
          json.candidates[0].content.parts && json.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
        if (text) return text;
      }
      lastError = new Error((json.error && json.error.message) || ('Gemini trả về mã lỗi ' + code));
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('Dịch vụ AI đang bận hoặc gặp sự cố quá tải (503). Vui lòng thử lại sau giây lát.');
}
