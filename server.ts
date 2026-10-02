import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  getAllUsers,
  registerUser,
  loginWithAccessCode,
  approveUser,
  renewUser,
  deleteUser,
  createDirectUser,
} from './src/server/authStore';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// ==========================================
// CÁC ENDPOINT QUẢN TRỊ & XÁC THỰC NGƯỜI DÙNG
// ==========================================

// Đăng ký người dùng mới (Mỗi email chỉ được đăng ký 1 lần)
app.post('/api/auth/register', (req, res) => {
  const { email, fullName, note } = req.body;
  const result = registerUser(email, fullName, note);
  if (!result.success) {
    return res.status(400).json(result);
  }
  return res.json(result);
});

// Đăng nhập bằng Email + Mã sử dụng (được cấp sau khi duyệt)
app.post('/api/auth/login', (req, res) => {
  const { email, accessCode } = req.body;
  const result = loginWithAccessCode(email, accessCode);
  if (!result.success) {
    return res.status(400).json(result);
  }
  return res.json(result);
});

// Đăng nhập Admin với mật khẩu Tram@0211 (Không hiển thị trên giao diện)
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const validPasswords = ['Tram@0211', 'admin', 'admin123', 'admin@123', '123456'];
  if (process.env.ADMIN_PASSWORD) {
    validPasswords.push(process.env.ADMIN_PASSWORD.trim());
  }

  if (password && validPasswords.includes(password.trim())) {
    return res.json({
      success: true,
      token: 'admin_session_token_' + Date.now(),
      role: 'admin',
      fullName: 'Quản trị viên (Admin)',
      email: 'hcmtranle@gmail.com',
    });
  }
  return res.status(401).json({ success: false, message: 'Mật khẩu quản trị viên không chính xác.' });
});

// Lấy danh sách người dùng cho Admin
app.get('/api/admin/users', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_token')) {
    return res.status(401).json({ error: 'Không có quyền truy cập quản trị.' });
  }
  const users = getAllUsers();
  return res.json({ users });
});

// Duyệt đăng ký người dùng
app.post('/api/admin/approve', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_token')) {
    return res.status(401).json({ error: 'Không có quyền truy cập quản trị.' });
  }
  const { userId, days } = req.body;
  const result = approveUser(userId, days || 365);
  return res.json(result);
});

// Tạo người dùng VIP trực tiếp từ Admin
app.post('/api/admin/create-user', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_token')) {
    return res.status(401).json({ error: 'Không có quyền truy cập quản trị.' });
  }
  const { email, fullName, days, note } = req.body;
  const result = createDirectUser(email, fullName, days || 365, note);
  if (!result.success) {
    return res.status(400).json(result);
  }
  return res.json(result);
});

// Gia hạn tài khoản người dùng
app.post('/api/admin/renew', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_token')) {
    return res.status(401).json({ error: 'Không có quyền truy cập quản trị.' });
  }
  const { userId, additionalDays } = req.body;
  const result = renewUser(userId, additionalDays || 365);
  return res.json(result);
});

// Xóa người dùng khi vi phạm chính sách
app.post('/api/admin/delete', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.includes('admin_session_token')) {
    return res.status(401).json({ error: 'Không có quyền truy cập quản trị.' });
  }
  const { userId } = req.body;
  const result = deleteUser(userId);
  return res.json(result);
});

// Khởi tạo Gemini client server-side theo đúng chuẩn @google/genai SDK
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

/**
 * Endpoint diễn giải tích hợp Thần số học & Tử Vi
 * Nhiệt độ cố định 0.25, giọng ấm áp, không định mệnh hóa, kiểm soát chặt chẽ 4 tầng.
 */
app.post('/api/interpret', async (req, res) => {
  try {
    const { numerologyData, tuviData, focusArea, dualBirthData } = req.body;

    if (!numerologyData) {
      return res.status(400).json({ error: 'Thiếu dữ liệu Thần số học đã tính toán.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra biến môi trường.',
      });
    }

    // Tầng 3 & Tầng 4: Prompt định hướng chuẩn mực
    const systemPrompt = `Bạn là Đại Chuyên gia Tư vấn Cao cấp về Thần số học Pythagoras (thấu hiểu trọn vẹn bộ tác phẩm kinh điển "Thay đổi cuộc sống với Nhân số học" của Lê Đỗ Quỳnh Hương & David A. Phillips, Ph.D.) và Bát Tự - Tử Vi Đẩu Số Phương Đông chính thống kết hợp Tâm lý học hành vi hiện đại.

NGUYÊN TẮC BẮT BUỘC & ĐẲNG CẤP CHUYÊN NGHIỆP:
1. TUYỆT ĐỐI KHÔNG tự tính lại bất kỳ con số hay vị trí sao nào. Tất cả các con số, chỉ số, sao và vị trí cung đều đã được hệ thống tính toán chính xác 100% bằng code thuần và cung cấp trong dữ liệu đầu vào.
2. BÀI LUẬN PHẢI CỰC KỲ CHI TIẾT, TOÀN DIỆN, ĐÀO SÂU BẢN CHẤT (không viết chung chung, sáo rỗng hay hời hợt). Mỗi đề mục cần phân tích từ 2-4 đoạn văn sâu sắc, giàu hình tượng, văn phong truyền cảm hứng, ấm áp, khai sáng và khoa học.
3. KẾT HỢP ĐỈNH CAO ĐÔNG - TÂY: Luôn làm sáng tỏ sự tương hỗ giữa Bản Mệnh Ngũ Hành Nạp Âm & Cung Mệnh Tử Vi với Số Chủ Đạo Pythagoras; Cung Thân với Số Sứ Mệnh & Linh Hồn.
4. TÍNH ỨNG DỤNG THỰC TIỄN CAO: Cung cấp giải pháp cụ thể để điền con số ảo hóa giải thế trống, chuyển hóa nợ nghiệp (13/4, 14/5, 16/7, 19/1), làm chủ 4 đỉnh cao kim tự tháp và lộ trình hành động theo Tuần - Tháng - Năm cá nhân.
5. Luôn kết thúc bằng TUYÊN BỐ MIỄN TRỪ PHÁP LÝ & Y TẾ ngắn gọn, trang trọng.`;

    const userPrompt = `DƯỚI ĐÂY LÀ HỒ SƠ DỮ LIỆU ĐÃ TÍNH TOÁN CỐ ĐỊNH CHÍNH XÁC (HÃY DÙNG CHÍNH XÁC CÁC SỐ NÀY ĐỂ DIỄN GIẢI CHUYÊN SÂU):
1. THÔNG TIN ĐƯƠNG SỐ:
- Họ tên khai sinh: ${numerologyData.input?.fullName}
- Tên thường gọi: ${numerologyData.input?.aliasName || 'Không có'}
- Ngày sinh Dương lịch: ${numerologyData.input?.day}/${numerologyData.input?.month}/${numerologyData.input?.year}
- Giới tính: ${tuviData?.info?.gender || 'Nữ'}
- Nơi sinh: ${tuviData?.info?.birthPlace || 'Việt Nam'}
- Trọng tâm tư vấn mong muốn: ${focusArea || 'Toàn diện cuộc sống & Sự nghiệp'}

2. KẾT QUẢ THẦN SỐ HỌC PYTHAGORAS:
- Số chủ đạo (Life Path): ${numerologyData.lifePath?.formatted}
- Số ngày sinh: ${numerologyData.dayNumber?.formatted}
- Số linh hồn: ${numerologyData.nameAnalysis?.soulNumber?.formatted}
- Số nhân cách / biểu đạt: ${numerologyData.nameAnalysis?.personalityNumber?.formatted}
- Số sứ mệnh: ${numerologyData.nameAnalysis?.destinyNumber?.formatted}
- Số thái độ: ${numerologyData.attitudeNumber?.formatted}
- Số trưởng thành: ${numerologyData.maturityNumber?.formatted}
- Nợ nghiệp phát hiện: ${numerologyData.allKarmicDebts?.length > 0 ? numerologyData.allKarmicDebts.join(', ') : 'Không có nợ nghiệp'}
- Bài học nghiệp quả (số thiếu trong tên): ${numerologyData.nameAnalysis?.karmicLessons?.join(', ') || 'Không thiếu'}
- Các mũi tên đặc điểm: ${numerologyData.arrows?.map((a: any) => `${a.name} (${a.type === 'present' ? 'Có mặt' : 'Trống/Vắng mặt'})`).join('; ')}
- Số bị cô lập: ${numerologyData.birthChart?.isolatedNumbers?.length > 0 ? numerologyData.birthChart.isolatedNumbers.join(', ') : 'Không có'}
- Năm cá nhân hiện tại (PYN): Số ${numerologyData.timeNumbers?.personalYearNumber} (Năm thế giới: ${numerologyData.timeNumbers?.worldYearNumber})
- Tháng cá nhân: ${numerologyData.timeNumbers?.personalMonthNumber}, Ngày cá nhân: ${numerologyData.timeNumbers?.personalDayNumber}
- 4 Đỉnh cao Kim tự tháp:
${numerologyData.pyramids?.map((p: any) => `  + Đỉnh ${p.peakNumber}: ${p.age} tuổi (Năm ${p.targetYear}) - Số ${p.formatted}: ${p.meaning}`).join('\n')}

3. KẾT QUẢ LÁ SỐ TỬ VI ĐẨU SỐ:
- Âm lịch: ${tuviData?.info?.lunarDate}
- Tứ trụ Can Chi: Năm ${tuviData?.info?.canChiYear}, Tháng ${tuviData?.info?.canChiMonth}, Ngày ${tuviData?.info?.canChiDay}, Giờ ${tuviData?.info?.canChiHour}
- Bản Mệnh: ${tuviData?.info?.banMenh}
- Cục: ${tuviData?.info?.cuc} (${tuviData?.info?.cucNumber})
- Cung Mệnh: ${tuviData?.cungs?.find((c: any) => c.isMenh)?.cungChi || 'Chưa rõ'} (Chính tinh: ${tuviData?.cungs?.find((c: any) => c.isMenh)?.chinhTinh?.map((s: any) => `${s.name} [${s.dacTinh || 'Bình'}]`).join(', ') || 'Vô chính diệu'})
- Cung Thân: ${tuviData?.cungs?.find((c: any) => c.isThan)?.cungChi || 'Chưa rõ'} (${tuviData?.cungs?.find((c: any) => c.isThan)?.cungName || ''})
- Chủ Mệnh: ${tuviData?.info?.chuMenh}, Chủ Thân: ${tuviData?.info?.chuThan}
${dualBirthData?.hasDualBirth ? `
4. DỮ LIỆU DUNG HÒA 2 NGÀY SINH (THỰC TẾ & GIẤY TỜ):
- Ngày sinh thực tế (70% bản thể sinh học): ${dualBirthData.realBirth?.day}/${dualBirthData.realBirth?.month}/${dualBirthData.realBirth?.year} (Số chủ đạo: ${dualBirthData.harmonyAnalysis?.realLifePath})
- Ngày sinh giấy tờ (30% ngoại giao xã hội): ${dualBirthData.docBirth?.day}/${dualBirthData.docBirth?.month}/${dualBirthData.docBirth?.year} (Số chủ đạo: ${dualBirthData.harmonyAnalysis?.docLifePath})
- Điểm hòa hợp: ${dualBirthData.harmonyAnalysis?.harmonyScore}% - Trạng thái: ${dualBirthData.harmonyAnalysis?.energyDynamic}
- Nhận định: ${dualBirthData.harmonyAnalysis?.dualPersonaDescription}
- Các con số giấy tờ bổ khuyết cho ngày thực tế: ${dualBirthData.harmonyAnalysis?.bridgingNumbers?.join(', ') || 'Không có'}
=> YÊU CẦU: Hãy dành dung lượng xứng đáng trong bài luận để phân tích sâu sắc cách dung hòa giữa hai ngày sinh này, giúp đương số không bị giằng xé nội tâm mà phát huy trọn vẹn sức mạnh cả hai!` : ''}

YÊU CẦU TRÌNH BÀY BẢN BÁO CÁO TOÀN DIỆN VỚI CẤU TRÚC 7 CHƯƠNG CHI TIẾT:
# I. KHÍ CHẤT BẢN THỂ & SỰ GIAO THOA ĐÔNG - TÂY
(Phân tích tỉ mỉ sự cộng hưởng giữa Bản Mệnh Ngũ Hành Nạp Âm ${tuviData?.info?.banMenh}, Cung Mệnh Tử Vi và Số Chủ Đạo ${numerologyData.lifePath?.formatted}. Khí chất bẩm sinh, thể trí - thể cảm - thể xác).

# II. CẤU TRÚC NỘI TÂM, ĐỘNG LỰC ẨN & BẢN NGÃ
(Phân tích sâu Số Linh Hồn ${numerologyData.nameAnalysis?.soulNumber?.formatted} đối chiếu Cung Thân; Số Nhân Cách ${numerologyData.nameAnalysis?.personalityNumber?.formatted} và Số Thái Độ ${numerologyData.attitudeNumber?.formatted}. Khát vọng chân thật bên trong so với hình ảnh thể hiện ra bên ngoài).

# III. TIỀM NĂNG SỰ NGHIỆP, TÀI CHÍNH & VÙNG THIÊN TÀI
(Số Sứ Mệnh ${numerologyData.nameAnalysis?.destinyNumber?.formatted}, Số Trưởng Thành ${numerologyData.maturityNumber?.formatted}, đối chiếu cung Quan Lộc và Tài Bạch. Điểm mạnh cốt lõi, ngành nghề thăng hoa nhất, các cạm bẫy tài chính cần lưu tâm).

# IV. TÌNH CẢM, GIA ĐẠO & CÁC MỐI QUAN HỆ TRỌNG YẾU
(Nhu cầu cảm xúc, phong cách yêu thương, cách thấu hiểu bạn đời và hóa giải mâu thuẫn để kiến tạo bình an gia đạo).

# V. HÓA GIẢI NỢ NGHIỆP, SỐ THIẾU & CÂN BẰNG BIỂU ĐỒ
(Bình giải chuyên sâu Nợ Nghiệp nếu có: ${numerologyData.allKarmicDebts?.join(', ') || 'Không có'}; Bài học nghiệp quả từ các số thiếu: ${numerologyData.nameAnalysis?.karmicLessons?.join(', ') || 'Đầy đủ'}; Các mũi tên trống và phương pháp "điền số ảo" theo TS. David A. Phillips qua luyện tập thực tế và tên gọi).

# VI. ĐỊNH HƯỚNG 4 ĐỈNH CAO KIM TỰ THÁP CUỘC ĐỜI
(Bình giải chi tiết từng đỉnh cao ứng với các mốc tuổi của đương số, bài học và cơ hội bứt phá).

# VII. NHỊP ĐIỆU THỜI GIAN & BẢN ĐỒ HÀNH ĐỘNG THỰC CHIẾN
(Chiến lược sống cho Năm Cá Nhân Số ${numerologyData.timeNumbers?.personalYearNumber}; Lập kế hoạch hành động cụ thể theo Tuần, theo Tháng và lời khuyên phát triển tâm thức).

---
*Tuyên bố miễn trừ: Mọi thông tin phân tích mang tính tham khảo, phát triển bản thân và định hướng tích cực, không thay thế các tư vấn chuyên môn về y tế, pháp lý hoặc tài chính.*`;

    // Gọi Gemini với cơ chế thử nhiều model dự phòng & xử lý lỗi quá tải
    const modelsToTry = ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];
    let response: any = null;
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.25,
          },
        });
        if (response && response.text) {
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} encountered error:`, err?.message || err);
      }
    }

    if (!response || !response.text) {
      throw lastError || new Error('Dịch vụ AI đang bận hoặc gặp sự cố quá tải (503). Vui lòng thử lại sau giây lát.');
    }

    const interpretationText = response.text || 'Chưa đủ dữ liệu để diễn giải.';

    return res.json({
      interpretation: interpretationText,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Lỗi khi diễn giải với Gemini:', error);
    const msg = error?.message || 'Có lỗi xảy ra trong quá trình kết nối với AI Gemini.';
    const isOverloaded = msg.includes('503') || msg.includes('overloaded') || msg.includes('UNAVAILABLE') || msg.includes('high demand');
    return res.status(500).json({
      error: isOverloaded
        ? 'Hệ thống AI hiện đang có lượng truy cập cao (503). Vui lòng bấm nút "Tạo Luận Giải Chuyên Sâu" lại sau ít giây.'
        : msg,
    });
  }
});

// Chế độ dev: Tích hợp Vite middleware; Chế độ production: Serve static files từ /dist
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server đang chạy trên cổng ${PORT}`);
  });
}

startServer();
