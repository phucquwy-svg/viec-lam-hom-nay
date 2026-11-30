/*
# Thêm cột hidden cho bảng jobs

1. Thay đổi bảng
- `jobs`: thêm cột `hidden` (boolean, mặc định false) để ẩn bài đăng không phù hợp mà không xóa hẳn.
2. Bảo mật
- Không thay đổi chính sách hiện có. Cột mới được bao phủ bởi các grant CRUD đã có.
*/

ALTER TABLE jobs ADD COLUMN IF NOT EXISTS hidden boolean NOT NULL DEFAULT false;
