/*
# Thêm cột xác minh chủ thầu cho bảng jobs

1. Thay đổi bảng `jobs` — thêm các cột xác minh chủ thầu (chỉ hiển thị đầy đủ trong mục Quản lý):
- `contractor_full_name` (text): họ tên đầy đủ chủ thầu/người tuyển (bắt buộc khi đăng).
- `team_name` (text): tên đội thợ / công ty / công trình (nếu có, có thể null).
- `site_address` (text): địa chỉ công trình hoặc địa chỉ liên hệ cụ thể (bắt buộc khi đăng).
- `cccd` (text): số CCCD (tùy chọn, dùng đối chiếu khi có phản ánh lương, có thể null).
- `commitment` (boolean, mặc định false): ô cam kết trả lương đầy đủ, đúng hẹn.
2. Bảo mật
- Không thay đổi chính sách RLS. Các cột mới được bao phủ bởi grant CRUD hiện có.
- Lưu ý: thông tin xác minh (CCCD, địa chỉ liên hệ, họ tên đầy đủ) lưu cùng bảng công khai do ứng dụng không có đăng nhập; lớp bảo vệ là chỉ hiển thị các trường nhạy cảm trong giao diện Quản lý (sau PIN), không render ra thẻ công việc ngoài.
*/

ALTER TABLE jobs
  ADD COLUMN IF NOT EXISTS contractor_full_name text DEFAULT '',
  ADD COLUMN IF NOT EXISTS team_name text,
  ADD COLUMN IF NOT EXISTS site_address text DEFAULT '',
  ADD COLUMN IF NOT EXISTS cccd text,
  ADD COLUMN IF NOT EXISTS commitment boolean NOT NULL DEFAULT false;

-- Điền giá trị mặc định cho các dòng mẫu cũ
UPDATE jobs
SET contractor_full_name = contractor_name,
    site_address = location_address,
    commitment = true
WHERE contractor_full_name = '' OR contractor_full_name IS NULL;
