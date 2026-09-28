import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Phương thức không được hỗ trợ. Vui lòng dùng POST.' });
  }

  try {
    const { numerologyData, tuviData, focusArea } = req.body;

    if (!numerologyData) {
      return res.status(400).json({ error: 'Thiếu dữ liệu Thần số học đã tính toán.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ.',
      });
    }

    const systemPrompt = `Bạn là chuyên gia tư vấn Thần số học Pythagoras và Tử Vi Đông Phương với phong thái ấm áp, tích cực, khai sáng và khoa học, tuyệt đối không mê tín dị đoan, không định mệnh hóa.
NGUYÊN TẮC BẮT BUỘC:
1. TUYỆT ĐỐI KHÔNG tự tính lại bất kỳ con số nào hay tự thêm sao nào. Tất cả các con số, chỉ số, sao và vị trí cung đều đã được hệ thống tính toán chính xác 100% bằng code thuần và cung cấp trong dữ liệu đầu vào.
2. Nếu dữ liệu nào khuyết, bạn phải ghi rõ "chưa đủ dữ liệu" hoặc "không có", tuyệt đối không suy đoán hay bịa đặt.
3. Giọng văn tiếng Việt chuẩn, ấm áp, thấu hiểu, mang tính động viên và hướng tới kế hoạch hành động cải thiện thực tế (Actionable guidance).
4. Mọi ý nghĩa số phải bám sát nguồn sách "Thay đổi cuộc sống với Nhân số học" (Lê Đỗ Quỳnh Hương & David A. Phillips, Ph.D.) và học thuyết Tử Vi Đẩu Số chính thống.
5. Luôn kết thúc bằng TUYÊN BỐ MIỄN TRỪ: Nội dung phân tích mang tính tham khảo, phát triển bản thân và định hướng tích cực, không thay thế các tư vấn chuyên môn về y tế, pháp lý hoặc tài chính.`;

    const userPrompt = `DƯỚI ĐÂY LÀ DỮ LIỆU ĐÃ ĐƯỢC TÍNH TOÁN CỐ ĐỊNH BẰNG CODE (HÃY DÙNG CHÍNH XÁC CÁC SỐ NÀY ĐỂ DIỄN GIẢI):
1. THÔNG TIN BẢN THÂN:
- Họ tên: ${numerologyData.input?.fullName}
- Tên thường gọi: ${numerologyData.input?.aliasName || 'Không có'}
- Ngày sinh Dương lịch: ${numerologyData.input?.day}/${numerologyData.input?.month}/${numerologyData.input?.year}
- Giới tính: ${tuviData?.info?.gender || 'Chưa xác định'}
- Trọng tâm người dùng quan tâm: ${focusArea || 'Tổng quan cuộc sống'}

2. KẾT QUẢ THẦN SỐ HỌC:
- Số chủ đạo: ${numerologyData.lifePath?.formatted}
- Số ngày sinh: ${numerologyData.dayNumber?.formatted}
- Số linh hồn: ${numerologyData.nameAnalysis?.soulNumber?.formatted}
- Số biểu đạt: ${numerologyData.nameAnalysis?.personalityNumber?.formatted}
- Số sứ mệnh: ${numerologyData.nameAnalysis?.destinyNumber?.formatted}
- Nợ nghiệp: ${numerologyData.allKarmicDebts?.length > 0 ? numerologyData.allKarmicDebts.join(', ') : 'Không có'}
- Mũi tên: ${numerologyData.arrows?.map((a: any) => `${a.name} (${a.type === 'present' ? 'Có mặt' : 'Trống'})`).join('; ')}
- Số cô lập: ${numerologyData.birthChart?.isolatedNumbers?.join(', ') || 'Không có'}
- Năm cá nhân hiện tại: ${numerologyData.timeNumbers?.personalYearNumber}

3. KẾT QUẢ TỬ VI:
- Âm lịch: ${tuviData?.info?.lunarDate}
- Can Chi: Năm ${tuviData?.info?.canChiYear}, Tháng ${tuviData?.info?.canChiMonth}, Ngày ${tuviData?.info?.canChiDay}, Giờ ${tuviData?.info?.canChiHour}
- Bản Mệnh: ${tuviData?.info?.banMenh}, Cục: ${tuviData?.info?.cuc}
- Cung Mệnh: ${tuviData?.cungs?.find((c: any) => c.isMenh)?.cungChi} (Chính tinh: ${tuviData?.cungs?.find((c: any) => c.isMenh)?.chinhTinh?.map((s: any) => s.name).join(', ') || 'Vô chính diệu'})

HÃY DIỄN GIẢI CHI TIẾT TÍNH CÁCH, SỰ NGHIỆP, TÌNH CẢM, SỨC KHỎE VÀ KẾ HOẠCH HÀNH ĐỘNG CẢI THIỆN THEO TUẦN, THÁNG, NĂM.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.25,
      },
    });

    return res.status(200).json({
      interpretation: response.text || 'Chưa đủ dữ liệu để diễn giải.',
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Lỗi serverless function' });
  }
}
