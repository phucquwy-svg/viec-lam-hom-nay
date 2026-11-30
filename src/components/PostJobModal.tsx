import { useState } from 'react';
import { X, Loader2, ShieldCheck } from 'lucide-react';
import { supabase, type JobInsert } from '@/lib/supabase';
import { CATEGORIES, AREAS, START_TIMES } from '@/types';

type Props = {
  open: boolean;
  onClose: () => void;
  onPosted: () => void;
};

const AREAS_FOR_FORM = AREAS.filter((a) => a !== 'Tất cả');

const emptyForm: JobInsert = {
  title: '',
  category: CATEGORIES[0],
  salary: '',
  location_area: 'Hà Nội',
  location_address: '',
  start_time: START_TIMES[0],
  headcount: 1,
  description: '',
  contractor_name: '',
  phone: '',
  status: 'Cần gấp hôm nay',
  hidden: false,
  contractor_full_name: '',
  team_name: '',
  site_address: '',
  cccd: '',
  commitment: false,
};

export default function PostJobModal({ open, onClose, onPosted }: Props) {
  const [form, setForm] = useState<JobInsert>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const update = <K extends keyof JobInsert>(key: K, value: JobInsert[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.title.trim()) {
      setError('Vui lòng nhập tên công việc.');
      return;
    }
    if (!form.contractor_full_name.trim()) {
      setError('Vui lòng nhập họ tên đầy đủ của chủ thầu / người tuyển.');
      return;
    }
    if (!form.phone.trim()) {
      setError('Vui lòng nhập số điện thoại / Zalo.');
      return;
    }
    if (!form.site_address.trim()) {
      setError('Vui lòng nhập địa chỉ công trình hoặc địa chỉ liên hệ.');
      return;
    }
    if (!form.commitment) {
      setError('Bạn cần tích ô cam kết trả lương đầy đủ, đúng hẹn.');
      return;
    }

    setSubmitting(true);
    const payload: JobInsert = {
      ...form,
      team_name: form.team_name?.trim() || null,
      cccd: form.cccd?.trim() || null,
      contractor_name: form.contractor_name.trim() || form.contractor_full_name.trim(),
    };
    const { error: insertError } = await supabase.from('jobs').insert(payload).select().maybeSingle();
    setSubmitting(false);

    if (insertError) {
      setError('Đăng bài thất bại. Vui lòng thử lại.');
      return;
    }

    onPosted();
    onClose();
    setForm(emptyForm);
  };

  const field = 'w-full rounded-xl border border-slate-300 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  const label = 'mb-1.5 block text-sm font-semibold text-slate-700';
  const sectionTitle = 'mt-2 mb-1 text-sm font-bold uppercase tracking-wide text-blue-700';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="my-8 w-full max-w-lg rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between rounded-t-2xl border-b border-slate-100 bg-white px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">Đăng tin tuyển người</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Đóng"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {/* Thông tin công việc */}
          <h3 className={sectionTitle}>Thông tin công việc</h3>

          <div>
            <label className={label}>Tên công việc <span className="text-red-500">*</span></label>
            <input
              className={field}
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="VD: Phụ hồ đổ sàn"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Danh mục</label>
              <select className={field} value={form.category} onChange={(e) => update('category', e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Số lượng người</label>
              <input
                type="number"
                min={1}
                className={field}
                value={form.headcount}
                onChange={(e) => update('headcount', Math.max(1, Number(e.target.value)))}
              />
            </div>
          </div>

          <div>
            <label className={label}>Mức lương & quyền lợi</label>
            <input
              className={field}
              value={form.salary}
              onChange={(e) => update('salary', e.target.value)}
              placeholder="VD: 400k/ngày, trả tiền cuối ngày"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Khu vực</label>
              <select className={field} value={form.location_area} onChange={(e) => update('location_area', e.target.value)}>
                {AREAS_FOR_FORM.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Thời gian bắt đầu</label>
              <select className={field} value={form.start_time} onChange={(e) => update('start_time', e.target.value)}>
                {START_TIMES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={label}>Địa điểm làm việc (hiển thị trên thẻ)</label>
            <input
              className={field}
              value={form.location_address}
              onChange={(e) => update('location_address', e.target.value)}
              placeholder="VD: Khu đô thị Times City, Hai Bà Trưng"
            />
          </div>

          <div>
            <label className={label}>Mô tả yêu cầu công việc</label>
            <textarea
              className={field}
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="VD: Cần 5 anh khỏe, có kinh nghiệm phụ hồ..."
            />
          </div>

          {/* Xác minh chủ thầu */}
          <h3 className={sectionTitle}>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={15} /> Xác minh chủ thầu
            </span>
          </h3>
          <p className="-mt-1 text-xs text-slate-500">
            Thông tin này chỉ hiển thị đầy đủ trong mục Quản lý (cần mã PIN), không công khai ra thẻ ngoài.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Họ tên đầy đủ chủ thầu / người tuyển <span className="text-red-500">*</span></label>
              <input
                className={field}
                value={form.contractor_full_name}
                onChange={(e) => update('contractor_full_name', e.target.value)}
                placeholder="VD: Nguyễn Văn Tuấn"
              />
            </div>
            <div>
              <label className={label}>SĐT chính chủ & Zalo <span className="text-red-500">*</span></label>
              <input
                className={field}
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                placeholder="VD: 0912345678"
              />
            </div>
          </div>

          <div>
            <label className={label}>Tên đội thợ / công ty / công trình (nếu có)</label>
            <input
              className={field}
              value={form.team_name ?? ''}
              onChange={(e) => update('team_name', e.target.value)}
              placeholder="VD: Đội thợ Tuấn Hùng"
            />
          </div>

          <div>
            <label className={label}>Địa chỉ công trình / địa chỉ liên hệ cụ thể <span className="text-red-500">*</span></label>
            <input
              className={field}
              value={form.site_address}
              onChange={(e) => update('site_address', e.target.value)}
              placeholder="VD: Số 12 ngõ 45 Phạm Văn Đồng, Cầu Giấy, Hà Nội"
            />
          </div>

          <div>
            <label className={label}>Số CCCD <span className="text-xs font-normal text-slate-400">(tùy chọn)</span></label>
            <input
              className={field}
              value={form.cccd ?? ''}
              onChange={(e) => update('cccd', e.target.value)}
              placeholder="VD: 001200012345"
            />
            <p className="mt-1 text-xs text-slate-400">
              Dùng để đối chiếu khi có phản ánh về việc trả lương.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-blue-300">
            <input
              type="checkbox"
              checked={form.commitment}
              onChange={(e) => update('commitment', e.target.checked)}
              className="mt-0.5 h-5 w-5 flex-shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-400"
            />
            <span className="text-sm font-medium text-slate-700">
              Tôi cam kết trả lương đầy đủ, đúng hẹn cho người lao động.
            </span>
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3.5 text-base font-bold text-white transition hover:bg-orange-600 active:scale-[0.99] disabled:opacity-60"
          >
            {submitting && <Loader2 size={18} className="animate-spin" />}
            Đăng bài ngay
          </button>
        </form>
      </div>
    </div>
  );
}
