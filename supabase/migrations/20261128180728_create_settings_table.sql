/*
# Tạo bảng settings lưu mã PIN trang Quản lý

1. Bảng mới
- `settings`: bảng cấu hình chung (dòng đơn).
  - id (int, khóa chính, luôn = 1)
  - admin_pin (text): mã PIN trang Quản lý, mặc định '999999'
2. Bảo mật
- Bật RLS trên settings.
- Cấp SELECT, UPDATE cho anon + authenticated (app không có đăng nhập).
- Không cấp INSERT/DELETE để tránh xoá cấu hình.
- 4 policy: SELECT + UPDATE cho anon + authenticated (dữ liệu công khai đọc/ghi PIN).
- Lưu ý: PIN lưu dạng text đơn giản vì đây là lớp bảo vệ nhẹ, không phải bảo mật mạnh.
*/

CREATE TABLE IF NOT EXISTS settings (
  id integer PRIMARY KEY DEFAULT 1,
  admin_pin text NOT NULL DEFAULT '999999',
  CONSTRAINT single_row CHECK (id = 1)
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE ON settings TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_settings" ON settings;
CREATE POLICY "anon_select_settings" ON settings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_update_settings" ON settings;
CREATE POLICY "anon_update_settings" ON settings FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

INSERT INTO settings (id, admin_pin) VALUES (1, '999999')
ON CONFLICT (id) DO UPDATE SET admin_pin = settings.admin_pin;
