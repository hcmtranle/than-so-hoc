# Nhật ký tối ưu v0.1.0 (25/12/2026)

Phiên bản tham chiếu: snapshot GitHub 2833b17, do thầy cung cấp. Các thay đổi được thực hiện và kiểm thử trên bản sao, sau đó đưa lên nhánh riêng optimize/v0.1.0 để thầy duyệt. Không sửa nhánh main hoặc triển khai đè website hiện có.

## Kết quả tham chiếu

- Cài đặt bằng npm ở bản gốc thất bại ERESOLVE do xung đột esbuild với peer dependency của Vite. Bỏ dependency esbuild trực tiếp không được code sử dụng, cài thành công và khóa dependencies bằng package-lock.
- Kiểm tra TS bản gốc lỗi do các callback đăng ký/đăng nhập không tồn tại. Build bản gốc vẫn chạy vì chỉ transpile.
- 49 ca kiểm thử gốc đạt.
- Bundle JavaScript chính: 1,130.05 kB, gzip 341.97 kB. Đây là số liệu build, không phải đo tốc độ tải trang qua mạng.
- Có credential quản trị ghi trực tiếp trong mã và kiểm tra quyền lỏng lẻo. Gỡ khỏi bản sao; không ghi credential trong tài liệu này.

## Bản tối ưu

- Tách xử lý PDF thành các bundle tải khi cần, giữ giao diện tra cứu hiện hành.
- Sửa lỗi luồng hồ sơ / ngày sinh / PDF / AI và loại bỏ các nhánh code không còn chạy.
- Kiểm tra dữ liệu trước khi truy cập AI; không gửi các trường nhận dạng gốc từ ứng dụng.
- Tạm ngưng auth/admin cũ do chưa có cơ chế an toàn và UI gốc đã bỏ tài khoản.
- Test authStore dùng dữ liệu trong thư mục tạm, không ghi file người dùng thật.

## Việc chưa xác minh

- Đã kiểm thử giao diện desktop trên Chromium của bản trải nghiệm trực tuyến, tra cứu dữ liệu mẫu và tải PDF A4 (3 trang). Chưa kiểm thử đầy đủ trên điện thoại/Mac Safari.
- Chưa có API key để xác minh Gemini trực tiếp. Kiểm thử provider sử dụng dữ liệu giả lập.
- Chưa xác minh triển khai nhánh Preview trên Vercel; nhánh main chưa được thay đổi.
- Chưa thẩm định độc lập toàn bộ thuật toán Tử Vi và trích dẫn nguồn sách; cần rà soát bản quyền.

## Kết quả cuối cùng đã xác minh

- `npm ci --ignore-scripts`: thành công với package-lock.
- `npm test`: 9 bộ, 61/61 ca đạt (thêm 12 ca so với 49 ca ban đầu).
- `npm run lint`: đạt, không lỗi TypeScript.
- `npm run build`: đạt, không còn cảnh báo bundle trên 500 kB.
- Gói JavaScript chính sau tối ưu: 465.01 kB, gzip 134.51 kB; giảm 60,7% dung lượng gzip so với gói chính bản gốc. Chưa đo thời gian tải thực tế.
- `npm audit --omit=dev`: không có cảnh báo lỗ hổng dependency production tại thời điểm chạy (không thay thế audit bảo mật ứng dụng).
- Smoke test HTTP production (không Gemini key): trang chủ 200, health 200, admin cũ 410, dữ liệu AI không hợp lệ 400, thiếu key 503.
- Có kiểm thử render React giao diện ban đầu, chưa visual test đầy đủ trên trình duyệt.
