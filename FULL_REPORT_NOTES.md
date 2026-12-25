# 0.2.0 — Báo cáo cá nhân toàn diện

## Phạm vi
- Báo cáo A4 có bìa, mục lục với số trang thực tế, đánh số trang, 17 chương, bảng chữ số tên, biểu đồ ngày sinh 3×3, kim tự tháp 4 đỉnh cao, lá số 12 cung và đại hạn.
- Tổng quan, dung hòa hai ngày sinh, tổng hợp Đông–Tây, Pythagoras, đỉnh cao, nợ nghiệp, điều chỉnh theo ngày, tuần, tháng, năm, lộ trình 3/6/9 năm, tương hợp, thử tên gọi, luận giải AI đã tạo và nguồn/giới hạn.
- Ngày soi chiếu được giữ khi chuyển tab và truyền sang PDF. Bảy ngày liên tiếp từ ngày soi chiếu; tháng và năm theo lịch dân sự; 3/6/9 năm tính từ năm lịch của ngày soi chiếu. Không đặt ra công thức dự báo tuần mới.
- Tương hợp và tên thử được giữ trong phiên hồ sơ. Dữ liệu tùy chọn chưa có được ghi rõ; xuất PDF không tự gọi AI.
- Tệp tải xuống dùng văn bản và đồ họa vector, phông DejaVu nhúng, không raster hóa toàn bộ trang. Trình duyệt vẫn hỗ trợ xem/in PDF. Giấy phép phông tại src/assets/report-fonts/LICENSE.txt.
- Không đổi thuật toán tính số học / tử vi hiện tại; không thay thế các tab chức năng. Phạm vi này xây trên nhánh tối ưu 0.1.0.

## Kiểm thử
- TypeScript: đạt; Vitest: 72/72; production build: đạt.
- Chromium thực tế với hồ sơ giả lập, hai ngày sinh, tên gọi, tương hợp, ngày nhuận 29/02/2028: xuất được 28 trang A4, tất cả chương xuất hiện, chọn/sao chép được tiếng Việt.
- PDF có các khoảng 2028–2030, 2028–2033 và chu kỳ 9 năm; kiểm tra bằng trích xuất văn bản và ảnh render.
- Chưa xác minh Gemini API trên môi trường sản xuất; nhánh tối ưu yêu cầu cấu hình server GEMINI_API_KEY. Luận giải AI chưa tạo được ghi rõ, không giả lập kết quả.
- Các diễn giải là thông tin tham khảo theo truyền thống, không phải dự đoán có căn cứ khoa học hay tư vấn chuyên môn.
