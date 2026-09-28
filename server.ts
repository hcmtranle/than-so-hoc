import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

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
    const { numerologyData, tuviData, focusArea } = req.body;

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
    const systemPrompt = `Bạn là chuyên gia tư vấn Thần số học Pythagoras và Tử Vi Đông Phương với phong thái ấm áp, tích cực, khai sáng và khoa học, tuyệt đối không mê tín dị đoan, không định mệnh hóa.
NGUYÊN TẮC BẮT BUỘC:
1. TUYỆT ĐỐI KHÔNG tự tính lại bất kỳ con số nào hay tự thêm sao nào. Tất cả các con số, chỉ số, sao và vị trí cung đều đã được hệ thống tính toán chính xác 100% bằng code thuần và cung cấp trong dữ liệu đầu vào.
2. Nếu dữ liệu nào khuyết (ví dụ: khuyết giờ sinh, không có nợ nghiệp), bạn phải ghi rõ "chưa đủ dữ liệu" hoặc "không có", tuyệt đối không suy đoán hay bịa đặt.
3. Giọng văn tiếng Việt chuẩn, ấm áp, thấu hiểu, mang tính động viên và hướng tới kế hoạch hành động cải thiện thực tế (Actionable guidance).
4. Mọi ý nghĩa số phải bám sát nguồn sách "Thay đổi cuộc sống với Nhân số học" (Lê Đỗ Quỳnh Hương & David A. Phillips, Ph.D.) và học thuyết Tử Vi Đẩu Số chính thống. Ghi rõ trích dẫn/số trang tham khảo khi nhắc đến luận điểm.
5. Luôn kết thúc bằng TUYÊN BỐ MIỄN TRỪ: Nội dung phân tích mang tính tham khảo, phát triển bản thân và định hướng tích cực, không thay thế các tư vấn chuyên môn về y tế, pháp lý hoặc tài chính.`;

    const userPrompt = `DƯỚI ĐÂY LÀ DỮ LIỆU ĐÃ ĐƯỢC TÍNH TOÁN CỐ ĐỊNH BẰNG CODE (HÃY DÙNG CHÍNH XÁC CÁC SỐ NÀY ĐỂ DIỄN GIẢI):

1. THÔNG TIN BẢN THÂN:
- Họ tên khai sinh: ${numerologyData.input?.fullName}
- Tên thường gọi: ${numerologyData.input?.aliasName || 'Không có'}
- Ngày sinh Dương lịch: ${numerologyData.input?.day}/${numerologyData.input?.month}/${numerologyData.input?.year}
- Giới tính: ${tuviData?.info?.gender || 'Chưa xác định'}
- Trọng tâm người dùng quan tâm: ${focusArea || 'Tổng quan cuộc sống'}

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
- Các mũi tên chỉ đặc điểm: ${numerologyData.arrows?.map((a: any) => `${a.name} (${a.type === 'present' ? 'Có mặt' : 'Trống/Vắng mặt'})`).join('; ')}
- Số bị cô lập: ${numerologyData.birthChart?.isolatedNumbers?.length > 0 ? numerologyData.birthChart.isolatedNumbers.join(', ') : 'Không có'}
- Năm cá nhân hiện tại (PYN): Số ${numerologyData.timeNumbers?.personalYearNumber} (Năm thế giới: ${numerologyData.timeNumbers?.worldYearNumber})
- Tháng cá nhân: ${numerologyData.timeNumbers?.personalMonthNumber}, Ngày cá nhân: ${numerologyData.timeNumbers?.personalDayNumber}
- 4 Đỉnh cao Kim tự tháp:
${numerologyData.pyramids?.map((p: any) => `  + Đỉnh ${p.peakNumber}: ${p.age} tuổi (Năm ${p.targetYear}) - Số ${p.formatted}: ${p.meaning}`).join('\n')}

3. KẾT QUẢ LÁ SỐ TỬ VI ĐẨU SỐ:
- Âm lịch: ${tuviData?.info?.lunarDate}
- Tứ trụ: Năm ${tuviData?.info?.canChiYear}, Tháng ${tuviData?.info?.canChiMonth}, Ngày ${tuviData?.info?.canChiDay}, Giờ ${tuviData?.info?.canChiHour}
- Bản Mệnh (Ngũ Hành Nạp Âm): ${tuviData?.info?.banMenh}
- Cục: ${tuviData?.info?.cuc} (${tuviData?.info?.cucNumber})
- Cung Mệnh tọa tại: ${tuviData?.cungs?.find((c: any) => c.isMenh)?.cungChi || 'Chưa rõ'}
- Cung Thân tọa tại: ${tuviData?.cungs?.find((c: any) => c.isThan)?.cungChi || 'Chưa rõ'}
- Chủ Mệnh: ${tuviData?.info?.chuMenh}, Chủ Thân: ${tuviData?.info?.chuThan}
- Chính tinh tại Cung Mệnh: ${tuviData?.cungs?.find((c: any) => c.isMenh)?.chinhTinh?.map((s: any) => `${s.name} (${s.dacTinh})`).join(', ') || 'Vô chính diệu'}
${tuviData?.warning ? `* LƯU Ý TỬ VI: ${tuviData.warning}` : ''}

YÊU CẦU CẤU TRÚC BÀI DIỄN GIẢI (Trình bày mạch lạc bằng Markdown với các tiêu đề rõ ràng):
### I. Bức Tranh Tổng Quan Về Tính Cách & Nội Tâm
(Kết hợp Thể Trí não - Tinh thần - Thể chất, sự cộng hưởng giữa Số Chủ Đạo, Cung Mệnh và Ngũ hành bản mệnh).

### II. Phân Tích Các Khía Cạnh Đời Sống
1. **Sự nghiệp & Tài chính**: Thế mạnh tự nhiên, các cơ hội và cách cân bằng theo tính chất các con số và cung Tài/Quan.
2. **Tình cảm & Quan hệ gia đình**: Nhu cầu cảm xúc, thấu hiểu người thân, hóa giải xung đột.
3. **Sức khỏe & Tinh thần**: Những lưu ý về năng lượng, giải tỏa áp lực và thiền định/kết nối thiên nhiên.

### III. Kế Hoạch Chuyển Hóa & Cải Thiện Nợ Nghiệp / Mũi Tên Trống
(Đưa ra các hành động cụ thể có thể thực hành theo Tuần, theo Tháng và định hướng theo Năm cá nhân hiện tại).

### IV. Định Hướng Các Mốc Đỉnh Cao Cuộc Đời
(Lời khuyên cho giai đoạn đỉnh cao Kim tự tháp hiện tại và sắp tới).

---
*Tuyên bố miễn trừ trách nhiệm pháp lý, y tế & tài chính.*`;

    // Gọi Gemini với model gemini-3.8-flash, temperature: 0.25
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.25,
      },
    });

    const interpretationText = response.text || 'Chưa đủ dữ liệu để diễn giải.';

    return res.json({
      interpretation: interpretationText,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Lỗi khi diễn giải với Gemini:', error);
    return res.status(500).json({
      error: error?.message || 'Có lỗi xảy ra trong quá trình kết nối với AI Gemini.',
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
