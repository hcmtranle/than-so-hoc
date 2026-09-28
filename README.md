# Than-so-hoc (Thần Số Học Pythagoras & Lá Số Tử Vi Phương Đông)

Ứng dụng web toàn diện kết hợp Thần số học Pythagoras và Tử Vi Đẩu Số Phương Đông, được xây dựng bằng React 19, TypeScript, Vite và Tailwind CSS v4.

---

## 🌟 Nguồn Tri Thức Chuẩn Xác & Minh Bạch

1. **Thần số học Pythagoras**:
   - Dựa trên tác phẩm gốc *"Thay đổi cuộc sống với Nhân số học"* (Lê Đỗ Quỳnh Hương phát triển từ nguyên tác *The Complete Book of Numerology* của TS. David A. Phillips, NXB Tổng Hợp TP.HCM & First News, 2020).
   - Toàn bộ trích dẫn và luận giải đều được gắn nhãn số trang cụ thể từ sách PDF gốc.
2. **Âm Lịch Việt Nam (Múi giờ UTC+7)**:
   - Thuật toán thiên văn chính xác của TS. Hồ Ngọc Đức (Viện Công nghệ Thông tin Leipzig, Đức) tính toán chuẩn xác ngày Sóc, Tiết khí và các năm nhuận.
3. **Tử Vi Đẩu Số**:
   - An sao theo hệ thống chính thống: Cung Mệnh, Cung Thân, khởi Cục, 14 chính tinh (Tử Vi & Thiên Phủ tinh hệ) và các phụ tinh quan trọng, bố cục lưới 4x4 truyền thống.

---

## 🛡️ Hệ Thống Kiểm Soát 4 Tầng

- **Tầng 1 - Kiểm soát đầu vào**: Chuẩn hóa họ tên tiếng Việt, loại bỏ ký tự lạ, kiểm tra ngày tồn tại thực (ngày trong tháng, năm nhuận).
- **Tầng 2 - Kiểm soát thuật toán**: 100% phép tính (rút gọn số, số chủ đạo, nợ nghiệp, Can Chi, an sao) chạy bằng code thuần túy cố định; bảo chứng bởi bộ kiểm thử tự động Vitest 34/34 ca kiểm thử đạt 100%. Tuyệt đối không để AI đoán số.
- **Tầng 3 - Kiểm soát tri thức**: Mọi ý nghĩa đều trích dẫn chính xác từ kho dữ liệu JSON có số trang cụ thể.
- **Tầng 4 - Kiểm soát đầu ra**: AI Gemini (nhiệt độ 0.25) chỉ nhận các con số đã tính sẵn để viết diễn giải ấm áp, tích cực, không định mệnh hóa; kèm tuyên bố miễn trừ y tế, pháp lý và tài chính.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Cục Bộ

1. Cài đặt các gói phụ thuộc:
```bash
npm install
```

2. Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```
Cấu hình khóa `GEMINI_API_KEY` nếu bạn muốn sử dụng tính năng luận giải mở rộng bằng AI.

3. Chạy unit test kiểm tra thuật toán:
```bash
npm test
```

4. Chạy môi trường phát triển:
```bash
npm run dev
```
Ứng dụng sẽ chạy tại `http://localhost:3000`.

5. Build ứng dụng cho sản xuất:
```bash
npm run build
```

---

## ☁️ Triển Khai Lên Vercel

Dự án đã được cấu hình sẵn `vercel.json` và serverless function `/api/interpret.ts`:

1. Đẩy mã nguồn lên kho lưu trữ GitHub của bạn.
2. Đăng nhập Vercel và chọn **Import Project** từ GitHub repository vừa tạo.
3. Tại phần **Environment Variables**, thêm biến môi trường:
   - `GEMINI_API_KEY`: Khóa API Gemini của bạn từ Google AI Studio.
4. Nhấn **Deploy**. Vercel sẽ tự động build frontend và kích hoạt Serverless API `/api/interpret`.
