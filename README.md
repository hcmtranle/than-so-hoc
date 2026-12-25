# Than-so-hoc — bản tối ưu v0.1.0

Ứng dụng web tiếng Việt của Tri Thức Lab dùng React, Vite, TypeScript, Tailwind CSS. Bản này được phát triển riêng từ snapshot GitHub commit `2833b17` ngày 02/11/2026 của hcmtranle/than-so-hoc. Chưa thay đổi kho GitHub hoặc trang Vercel đang hoạt động.

**Mục đích:** Tra cứu theo quy ước Thần số học Pythagoras và Tử Vi Đẩu Số để tham khảo, chiêm nghiệm về bản thân. Kết quả không phải một phương pháp khoa học đánh giá tính cách, dự báo tương lai, chẩn đoán sức khỏe hoặc tư vấn đầu tư.

## 1. Chạy trên MacBook

Cần Node.js 22.12 trở lên (khuyến nghị Node.js 24 LTS) và npm. Tải và giải nén tệp ZIP. Mở Terminal tại thư mục chứa `package.json`:

```bash
npm ci
npm run dev
```

Mở **http://localhost:3000** trong trình duyệt. Dừng máy chủ bằng Ctrl+C.

Tính toán, biểu đồ, so sánh hai ngày sinh, tử vi, chia sẻ và PDF không cần API Key. Dữ liệu minh họa xuất hiện lần đầu và có nhãn rõ ràng.

## 2. Bật AI Gemini (tùy chọn)

```bash
cp .env.example .env
```

Mở `.env` bằng trình soạn thảo và nhập khóa Gemini của bạn tại `GEMINI_API_KEY`. Không ghi khóa vào biến `VITE_*`, GitHub, hoặc tin nhắn. `GEMINI_MODEL` có thể đổi sang model được cấp quyền trên tài khoản. Khởi động lại server.

Bản tối ưu sử dụng đường dẫn **/api/interpret** cùng tên miền; bỏ đường dẫn Apps Script ghi cứng trong giao diện. Nếu chưa cài khóa, tra cứu vẫn chạy và AI hiển thị thông báo cấu hình rõ ràng. Lời gọi API gửi danh sách chỉ số đã tính, không gửi họ tên, biệt hiệu, ngày sinh gốc hoặc chi tiết từng chữ cái trong tên. Tính năng AI sử dụng nội dung tham khảo có điều kiện, không định mệnh hóa. Đã có kiểm thử giả lập dịch vụ; **chưa gọi Gemini thật vì không có khóa được cấp quyền**.

## 3. Tạo bản production

```bash
npm test
npm run lint
npm run build
npm run start
```

Trên Vercel, giữ kho mã riêng tư và tạo dự án/nhánh Preview riêng trước khi triển khai production. Dự án sử dụng npm và `package-lock.json` (không còn `bun.lock`). Thiết lập biến môi trường `GEMINI_API_KEY` và `GEMINI_MODEL` trên môi trường preview nếu cần AI. Chưa xác minh triển khai Vercel thật.

## 4. Điểm tối ưu

- Loại bỏ xung đột dependency esbuild/Vite khiến npm install thất bại. Cài đặt lặp lại bằng npm ci. Build kiểm tra TypeScript trước khi tạo bundle.
- Không còn xử lý trùng bộ số học và lá số, bỏ độ trễ giả lập 350ms.
- Lazy-load cửa sổ PDF; chỉ tải thư viện PDF khi yêu cầu tạo tệp.
- Ngày sinh thực tế/ngày trên giấy tờ được kiểm tra năm nhuận, tháng, ngày, giới hạn hợp lệ. Với giờ sinh không rõ, không tự gán giờ 8h để lập tử vi.
- Kết quả hiện tại, PDF và liên kết chia sẻ cùng sử dụng hồ sơ lần tra cứu đã xác nhận. Liên kết mới chứa thông tin ở fragment thay vì query gốc; hỗ trợ đọc liên kết cũ. Người nhận liên kết vẫn có thể đọc hồ sơ, không nên chia sẻ công khai hoặc khi người liên quan không đồng ý.
- Giữ giao diện và các phân hệ chức năng đang mở; bỏ bộ điều kiện VIP đã lỗi thời (UI trước đó đã luôn cấp quyền). Máy chủ trả HTTP 410 cho đường dẫn tài khoản/quản trị cũ.
- Gộp logic AI trên server local/Vercel, kiểm tra kiểu dữ liệu, giới hạn thời gian, xử lý lỗi và giới hạn yêu cầu đơn giản theo instance. Đây chưa phải cơ chế chống lạm dụng phân tán cho hệ thống công khai. Thiết lập hạn mức chi phí riêng trước khi mở AI công cộng.
- Loại bỏ mật khẩu quản trị mặc định khỏi server. **Phải đổi mọi mật khẩu đã xuất hiện trong lịch sử Git**; việc sửa file hiện tại không xóa bí mật khỏi lịch sử. Dữ liệu tài khoản cũ không được chứa trong gói này. Nếu khôi phục đăng nhập, cần hệ thống xác thực chuẩn và cơ sở dữ liệu có bảo vệ thông tin xác thực.
- Loại bỏ trường nơi sinh vốn không tham gia phép tính; giờ sinh vẫn được sử dụng ở nơi phù hợp.

## 5. Nguồn tham khảo và giới hạn

Giữ cấu trúc tri thức và công thức của dự án gốc: quy ước số học được dẫn từ *Thay đổi cuộc sống với Nhân số học* (Lê Đỗ Quỳnh Hương, phát triển dựa trên sách của David A. Phillips); thuật toán âm lịch Việt Nam UTC+7 được dự án gốc ghi công TS. Hồ Ngọc Đức; tử vi theo quy ước truyền thống và bảng an sao của dự án. Cần đối soát độc lập các công thức và quyền sử dụng nội dung sách trước khi mở rộng công khai. Ca kiểm thử phần mềm chỉ chứng minh tính nhất quán của phép tính với kỳ vọng đã ghi, không xác minh giá trị dự báo hay độ chính xác khoa học.

Giai đoạn này không thay đổi các công thức số học cốt lõi hay thiết kế thương hiệu, không xem xét lại toàn bộ các luận giải có sẵn. Thư mục `apps-script/` chỉ lưu tham khảo tích hợp cũ và không được ứng dụng mới gọi. Không sử dụng thông tin thật để kiểm thử.

## 6. Cấu trúc

- `src/utils/`: thuật toán, kiểm tra hồ sơ, tạo dữ liệu AI tối thiểu, xuất PDF
- `src/components/`: giao diện tra cứu và các phân hệ
- `src/server/interpretService.ts`: xử lý AI dùng chung
- `api/interpret.ts`: endpoint trên Vercel
- `server.ts`: máy chủ local / production
- `tests/`: kiểm thử hồi quy tự động
- `OPTIMIZATION_NOTES.md`: kết quả đo và giới hạn xác minh
