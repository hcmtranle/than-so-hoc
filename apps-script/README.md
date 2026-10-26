# Apps Script — tạo luận giải AI cho than-so-hoc

Thay cho `api/interpret.ts` (hàm Vercel cũ, không còn dùng). Nguyên tắc làm
việc: AppScript + GitHub — code nguồn lưu ở đây (GitHub), chạy trên Apps
Script (Google), không qua Vercel serverless nữa.

- Project: `than-so-hoc-ai-generator`
- scriptId: `1gW3NQXnDeqnMPg--9lV-KKXbhE7jeNmK0UJoAT6D5_z_9qMVpGHsGEwM`
- Editor: https://script.google.com/home/projects/1gW3NQXnDeqnMPg--9lV-KKXbhE7jeNmK0UJoAT6D5_z_9qMVpGHsGEwM/edit
- Deployment `/exec` (đã gắn trong `src/App.tsx`): `AKfycbyDa7p37X1x59gVMMCUDJCtp7ZSA_y_aM3ifQNiQLr0fABNyKOWO0gpolOGgQ4G54_0`

## Cài đặt 1 lần (Thầy tự làm — không nhập khoá/mật khẩu qua AI)

1. Mở Editor ở link trên → **Project Settings** (icon bánh răng) → **Script
   Properties** → **Add script property** → Name `GEMINI_API_KEY`, Value =
   khoá Gemini API của Thầy.
2. **Uỷ quyền chạy lần đầu**: trong Editor, chọn hàm `doGet` ở thanh công cụ
   → bấm **Run** → hộp thoại "Authorization required" hiện ra → **Review
   permissions** → chọn tài khoản → **Advanced** → **Go to
   than-so-hoc-ai-generator (unsafe)** → **Allow**. (Bắt buộc — nếu bỏ qua,
   nút "Tạo luận giải chuyên sâu" trên web sẽ báo "Failed to fetch".)
3. Xong — không cần làm lại trừ khi đổi scope code.

## Đồng bộ code

Sửa `Code.gs` ở đây rồi:
```bash
cd apps-script && clasp push && clasp deploy -i AKfycbyDa7p37X1x59gVMMCUDJCtp7ZSA_y_aM3ifQNiQLr0fABNyKOWO0gpolOGgQ4G54_0 -d "mô tả"
```
(cần `.clasp.json` trỏ đúng scriptId ở trên trong thư mục chạy lệnh.)
