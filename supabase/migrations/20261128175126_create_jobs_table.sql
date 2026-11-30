/*
# Tạo bảng jobs (Việc Làm Hôm Nay)

1. Bảng mới
- `jobs`: lưu tin tuyển dụng nhân công ngắn hạn.
  - id (uuid, khóa chính)
  - title (text, tên công việc)
  - category (text, danh mục: Xây dựng/Phụ hồ, Bốc xếp/Vận chuyển, Dọn dẹp/Vệ sinh, Thời vụ khác)
  - salary (text, mức lương & quyền lợi hiển thị)
  - location_area (text, khu vực: Hà Nội, TP.HCM, Đà Nẵng, Tỉnh khác)
  - location_address (text, địa chỉ cụ thể)
  - start_time (text, Làm ngay hôm nay / Ngày mai)
  - headcount (int, số lượng người cần)
  - description (text, mô tả ngắn yêu cầu)
  - contractor_name (text, tên chủ thầu)
  - phone (text, số điện thoại/Zalo)
  - status (text, trạng thái: Cần gấp hôm nay / Đủ người)
  - created_at (timestamptz)
2. Bảo mật
- Bật RLS trên jobs.
- Cấp CRUD cho anon + authenticated (app không có đăng nhập, dữ liệu công khai).
- 4 policy riêng biệt cho select/insert/update/delete, tất cả public.
*/

CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  salary text NOT NULL,
  location_area text NOT NULL,
  location_address text NOT NULL,
  start_time text NOT NULL,
  headcount integer NOT NULL DEFAULT 1,
  description text NOT NULL DEFAULT '',
  contractor_name text NOT NULL,
  phone text NOT NULL,
  status text NOT NULL DEFAULT 'Cần gấp hôm nay',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON jobs TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_jobs" ON jobs;
CREATE POLICY "anon_select_jobs" ON jobs FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_jobs" ON jobs;
CREATE POLICY "anon_insert_jobs" ON jobs FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_jobs" ON jobs;
CREATE POLICY "anon_update_jobs" ON jobs FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_jobs" ON jobs;
CREATE POLICY "anon_delete_jobs" ON jobs FOR DELETE
TO anon, authenticated USING (true);

-- Seed 5 tin mẫu
INSERT INTO jobs (title, category, salary, location_area, location_address, start_time, headcount, description, contractor_name, phone, status) VALUES
('Phụ hồ đổ sàn', 'Xây dựng/Phụ hồ', '450.000đ/ngày - Bao ăn trưa', 'Hà Nội', 'Khu đô thị Times City, Hai Bà Trưng', 'Làm ngay hôm nay', 5, 'Cần 5 anh khỏe, có kinh nghiệm phụ hồ. Cô lấy xi măng, gạch. Có bảo hộ.', 'Anh Tuấn', '0912345678', 'Cần gấp hôm nay'),
('Bốc vác hàng kho', 'Bốc xếp/Vận chuyển', '380.000đ/ca - Trả tiền cuối ngày', 'TP.HCM', 'Kho Tân Bình, đường Cộng Hòa', 'Làm ngay hôm nay', 8, 'Bốc hàng điện lạnh từ container vào kho. Nặng, cần người khỏe.', 'Chị Hồng', '0987654321', 'Cần gấp hôm nay'),
('Sơn nhà phố', 'Xây dựng/Phụ hồ', '500.000đ/ngày + bao cơm', 'Đà Nẵng', 'Ngũ Hành Sơn, Khu phố nghệ An', 'Ngày mai', 3, 'Sơn lớp lót và lớp phủ cho nhà 3 tầng. Có sẵn giàn giáo.', 'Anh Nam', '0901122334', 'Cần gấp hôm nay'),
('Dọn dẹp văn phòng', 'Dọn dẹp/Vệ sinh', '300.000đ/ngày', 'Hà Nội', 'Tòa nhà Lotus, Cầu Giấy', 'Làm ngay hôm nay', 4, 'Lau dọn 4 tầng văn phòng, hút bụi, lau kính. Có sẵn máy hút bụi.', 'Chị Lan', '0933445566', 'Đủ người'),
('Phục vụ tiệc cưới thời vụ', 'Thời vụ khác', '250.000đ/buổi + tip', 'TP.HCM', 'Nhà hàng Hương Sen, Quận 7', 'Ngày mai', 10, 'Phục vụ bàn tiệc cưới, dọn lên món. Đã đủ áo đồng phục.', 'Anh Bình', '0966778899', 'Cần gấp hôm nay')
ON CONFLICT DO NOTHING;
