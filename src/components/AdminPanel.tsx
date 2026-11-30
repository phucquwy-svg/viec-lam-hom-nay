import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, Trash2, Loader2, Lock, Flame, CheckCircle2, AlertTriangle,
  Search, CalendarClock, ChevronDown, ChevronUp, ShieldCheck, Phone, MapPin, IdCard, Building2, KeyRound, X,
} from 'lucide-react';
import { supabase, type Job } from '@/lib/supabase';

type Props = {
  jobs: Job[];
  loading: boolean;
  onExit: () => void;
  onChanged: () => void;
};

const STATUS_OPTIONS = ['Cần gấp hôm nay', 'Đủ người', 'Cảnh báo / Tạm ẩn'] as const;
type StatusOption = (typeof STATUS_OPTIONS)[number];

type AgeFilter = 'Tất cả' | 'Cũ (trên 3 ngày)' | 'Hôm nay';

function ageDays(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 86400000;
}

function statusBadge(status: string) {
  if (status === 'Cần gấp hôm nay')
    return { cls: 'bg-orange-100 text-orange-700', icon: <Flame size={12} /> };
  if (status === 'Đủ người')
    return { cls: 'bg-slate-100 text-slate-500', icon: <CheckCircle2 size={12} /> };
  return { cls: 'bg-amber-100 text-amber-700', icon: <AlertTriangle size={12} /> };
}

async function fetchPin(): Promise<string> {
  const { data, error } = await supabase
    .from('settings')
    .select('admin_pin')
    .eq('id', 1)
    .maybeSingle();
  if (error || !data) return '999999';
  return data.admin_pin as string;
}

export default function AdminPanel({ jobs, loading, onExit, onChanged }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinLoading, setPinLoading] = useState(true);
  const [currentPin, setCurrentPin] = useState('999999');

  const [keyword, setKeyword] = useState('');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('Tất cả');
  const [statusFilter, setStatusFilter] = useState<'Tất cả' | StatusOption>('Tất cả');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Change PIN modal
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinModalError, setPinModalError] = useState<string | null>(null);
  const [pinModalSaving, setPinModalSaving] = useState(false);
  const [pinModalSuccess, setPinModalSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const pin = await fetchPin();
      if (active) {
        setCurrentPin(pin);
        setPinLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const refreshPin = async () => {
    const pin = await fetchPin();
    setCurrentPin(pin);
    return pin;
  };

  const tryUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === currentPin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinModalError(null);

    if (oldPin.trim() !== currentPin) {
      setPinModalError('Mã PIN hiện tại không đúng.');
      return;
    }
    if (newPin.trim().length < 4) {
      setPinModalError('Mã PIN mới phải có ít nhất 4 ký tự.');
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinModalError('Xác nhận mã PIN mới không khớp.');
      return;
    }

    setPinModalSaving(true);
    const { error } = await supabase.from('settings').update({ admin_pin: newPin.trim() }).eq('id', 1);
    setPinModalSaving(false);

    if (error) {
      setPinModalError('Không thể đổi mã PIN. Vui lòng thử lại.');
      return;
    }

    await refreshPin();
    setPinModalSuccess(true);
    setOldPin('');
    setNewPin('');
    setConfirmPin('');
    setTimeout(() => {
      setPinModalSuccess(false);
      setPinModalOpen(false);
    }, 1500);
  };

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return jobs.filter((j) => {
      if (kw) {
        const hay = `${j.title} ${j.contractor_full_name} ${j.contractor_name} ${j.location_area} ${j.location_address} ${j.site_address} ${j.phone}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      if (ageFilter === 'Cũ (trên 3 ngày)' && ageDays(j.created_at) < 3) return false;
      if (ageFilter === 'Hôm nay' && ageDays(j.created_at) >= 1) return false;
      if (statusFilter !== 'Tất cả' && j.status !== statusFilter) return false;
      return true;
    });
  }, [jobs, keyword, ageFilter, statusFilter]);

  const oldCount = useMemo(() => jobs.filter((j) => ageDays(j.created_at) >= 3).length, [jobs]);

  const updateJob = async (id: string, patch: Partial<Job>) => {
    setBusyId(id);
    const { error } = await supabase.from('jobs').update(patch).eq('id', id);
    setBusyId(null);
    if (error) return;
    onChanged();
  };

  const deleteJob = async (id: string) => {
    if (!confirm('Xóa hẳn bài đăng này? Không thể khôi phục lại.')) return;
    setBusyId(id);
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    setBusyId(null);
    if (error) return;
    onChanged();
  };

  const bulkDeleteOld = async () => {
    const oldJobs = jobs.filter((j) => ageDays(j.created_at) >= 3);
    if (oldJobs.length === 0) return;
    if (!confirm(`Xóa ${oldJobs.length} bài đăng cũ (trên 3 ngày)?`)) return;
    setBusyId('bulk');
    const ids = oldJobs.map((j) => j.id);
    const { error } = await supabase.from('jobs').delete().in('id', ids);
    setBusyId(null);
    if (error) return;
    onChanged();
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <Lock size={26} />
          </div>
          <h2 className="text-center text-xl font-bold text-slate-900">Quản lý bài đăng</h2>
          <p className="mt-1 text-center text-sm text-slate-500">Nhập mã PIN để tiếp tục</p>
          {pinLoading ? (
            <div className="mt-6 flex items-center justify-center gap-2 text-slate-400">
              <Loader2 size={20} className="animate-spin" /> Đang tải...
            </div>
          ) : (
            <form onSubmit={tryUnlock} className="mt-5 space-y-3">
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => { setPinInput(e.target.value); setPinError(false); }}
                placeholder="Mã PIN"
                className={`w-full rounded-xl border px-4 py-3 text-center text-lg tracking-widest outline-none transition focus:ring-2 ${
                  pinError
                    ? 'border-red-400 focus:ring-red-100'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-100'
                }`}
              />
              {pinError && <p className="text-center text-sm font-medium text-red-600">Sai mã PIN. Thử lại.</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-bold text-white transition hover:bg-blue-700 active:scale-[0.99]"
              >
                Vào quản lý
              </button>
            </form>
          )}
          <button
            onClick={onExit}
            className="mt-3 flex w-full items-center justify-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft size={16} /> Quay lại trang chính
          </button>
        </div>
      </div>
    );
  }

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      active
        ? 'bg-blue-600 text-white shadow-sm'
        : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600'
    }`;

  const fieldClass = 'w-full rounded-xl border border-slate-300 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-700';

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Admin header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold">Quản lý bài đăng</h1>
            <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-semibold">Chế độ quản lý</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPinModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20"
            >
              <KeyRound size={16} /> Đổi mã PIN
            </button>
            <button
              onClick={onExit}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20"
            >
              <ArrowLeft size={16} /> Thoát quản lý
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {/* Controls */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm theo tên việc, chủ thầu, SĐT, địa chỉ..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['Tất cả', 'Hôm nay', 'Cũ (trên 3 ngày)'] as AgeFilter[]).map((f) => (
              <button key={f} onClick={() => setAgeFilter(f)} className={chip(ageFilter === f)}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-600">Trạng thái:</span>
          <button onClick={() => setStatusFilter('Tất cả')} className={chip(statusFilter === 'Tất cả')}>Tất cả</button>
          {STATUS_OPTIONS.map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={chip(statusFilter === s)}>
              {s}
            </button>
          ))}
        </div>

        {oldCount > 0 && (
          <div className="mb-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center">
            <p className="flex items-center gap-2 text-sm font-medium text-amber-800">
              <CalendarClock size={18} /> Có {oldCount} bài đăng cũ (trên 3 ngày).
            </p>
            <button
              onClick={bulkDeleteOld}
              disabled={busyId === 'bulk'}
              className="flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
            >
              {busyId === 'bulk' && <Loader2 size={16} className="animate-spin" />}
              <Trash2 size={16} /> Dọn dẹp bài cũ
            </button>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 size={22} className="animate-spin" /> Đang tải...
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="rounded-xl bg-white py-16 text-center text-slate-500">
            Không có bài đăng nào phù hợp.
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((job) => {
              const days = ageDays(job.created_at);
              const isOld = days >= 3;
              const expanded = expandedId === job.id;
              const badge = statusBadge(job.status);
              return (
                <div key={job.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>
                          {badge.icon}
                          {job.status}
                        </span>
                        {isOld && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            <AlertTriangle size={12} /> Cổ ({Math.floor(days)} ngày)
                          </span>
                        )}
                        {job.commitment && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <ShieldCheck size={12} /> Đã cam kết
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-900">{job.title}</h3>
                      <p className="mt-0.5 text-sm text-slate-500">{job.location_area} · {job.location_address}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Đăng {new Date(job.created_at).toLocaleDateString('vi-VN')}
                      </p>

                      <button
                        onClick={() => setExpandedId(expanded ? null : job.id)}
                        className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        {expanded ? 'Thu gọn thông tin' : 'Xem thông tin chủ thầu'}
                      </button>

                      {expanded && (
                        <div className="mt-3 space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm">
                          <p className="flex items-start gap-2">
                            <ShieldCheck size={16} className="mt-0.5 flex-shrink-0 text-blue-600" />
                            <span><span className="font-semibold text-slate-700">Họ tên đầy đủ:</span> {job.contractor_full_name || '—'}</span>
                          </p>
                          <p className="flex items-start gap-2">
                            <Building2 size={16} className="mt-0.5 flex-shrink-0 text-blue-600" />
                            <span><span className="font-semibold text-slate-700">Đội / công ty / công trình:</span> {job.team_name || '—'}</span>
                          </p>
                          <p className="flex items-start gap-2">
                            <Phone size={16} className="mt-0.5 flex-shrink-0 text-blue-600" />
                            <span><span className="font-semibold text-slate-700">SĐT / Zalo:</span> {job.phone}</span>
                          </p>
                          <p className="flex items-start gap-2">
                            <MapPin size={16} className="mt-0.5 flex-shrink-0 text-blue-600" />
                            <span><span className="font-semibold text-slate-700">Địa chỉ công trình / liên hệ:</span> {job.site_address || '—'}</span>
                          </p>
                          <p className="flex items-start gap-2">
                            <IdCard size={16} className="mt-0.5 flex-shrink-0 text-blue-600" />
                            <span><span className="font-semibold text-slate-700">Số CCCD:</span> {job.cccd || '—'}</span>
                          </p>
                          <p className="flex items-start gap-2">
                            <span className="font-semibold text-slate-700">Cam kết trả lương:</span>{' '}
                            <span className={job.commitment ? 'font-semibold text-emerald-600' : 'font-semibold text-red-600'}>
                              {job.commitment ? 'Đã cam kết trả lương đầy đủ, đúng hẹn' : 'Chưa cam kết'}
                            </span>
                          </p>
                          {job.description && (
                            <p className="border-t border-slate-200 pt-2 text-slate-600">
                              <span className="font-semibold text-slate-700">Mô tả:</span> {job.description}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-shrink-0 flex-col gap-2">
                      <select
                        value={job.status}
                        onChange={(e) => updateJob(job.id, { status: e.target.value })}
                        disabled={busyId === job.id}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-500 disabled:opacity-60"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => deleteJob(job.id)}
                        disabled={busyId === job.id}
                        className="flex items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                      >
                        {busyId === job.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                        Xóa bài
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Change PIN modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <KeyRound size={20} className="text-blue-600" /> Đổi mã PIN
              </h2>
              <button
                onClick={() => setPinModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Đóng"
              >
                <X size={20} />
              </button>
            </div>

            {pinModalSuccess ? (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                  <ShieldCheck size={28} />
                </div>
                <p className="text-lg font-bold text-slate-900">Đã đổi mã PIN thành công!</p>
                <p className="mt-1 text-sm text-slate-500">Lần sau vào quản lý hãy dùng mã PIN mới.</p>
              </div>
            ) : (
              <form onSubmit={handleChangePin} className="space-y-4 px-6 py-5">
                <div>
                  <label className={labelClass}>Mã PIN hiện tại <span className="text-red-500">*</span></label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={oldPin}
                    onChange={(e) => setOldPin(e.target.value)}
                    className={fieldClass}
                    placeholder="Nhập mã PIN hiện tại"
                  />
                </div>
                <div>
                  <label className={labelClass}>Mã PIN mới <span className="text-red-500">*</span></label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    className={fieldClass}
                    placeholder="Ít nhất 4 ký tự"
                  />
                </div>
                <div>
                  <label className={labelClass}>Xác nhận mã PIN mới <span className="text-red-500">*</span></label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    className={fieldClass}
                    placeholder="Nhập lại mã PIN mới"
                  />
                </div>
                {pinModalError && (
                  <p className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">{pinModalError}</p>
                )}
                <button
                  type="submit"
                  disabled={pinModalSaving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-base font-bold text-white transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
                >
                  {pinModalSaving && <Loader2 size={18} className="animate-spin" />}
                  Lưu mã PIN mới
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
