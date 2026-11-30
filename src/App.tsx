import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, HardHat, Loader2, MapPin, Settings } from 'lucide-react';
import { supabase, type Job } from '@/lib/supabase';
import { AREAS, TIME_FILTERS } from '@/types';
import JobCard from '@/components/JobCard';
import PostJobModal from '@/components/PostJobModal';
import AdminPanel from '@/components/AdminPanel';

export default function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);

  const [keyword, setKeyword] = useState('');
  const [area, setArea] = useState<string>(AREAS[0]);
  const [timeFilter, setTimeFilter] = useState<string>(TIME_FILTERS[0]);

  const loadJobs = async () => {
    setLoading(true);
    setError(null);
    const { data, error: queryError } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (queryError) {
      setError('Không tải được danh sách việc làm. Vui lòng thử lại.');
      return;
    }
    setJobs((data ?? []) as Job[]);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return jobs.filter((j) => {
      if (!adminMode) {
        if (j.hidden) return false;
        if (
          j.status === 'pending' ||
          j.status === 'Chờ duyệt' ||
          j.status === 'Cảnh báo / Tạm ẩn' ||
          j.status === 'rejected'
        ) {
          return false;
        }
      }
      if (kw) {
        const haystack = [j.title, j.category, j.description, j.location_address].join(' ').toLowerCase();
        if (!haystack.includes(kw)) return false;
      }
      if (area !== 'Tất cả' && j.location_area !== area) return false;
      if (timeFilter !== 'Tất cả' && j.start_time !== timeFilter) return false;
      return true;
    });
  }, [jobs, keyword, area, timeFilter, adminMode]);

  const chip = (active: boolean) =>
    'rounded-full px-4 py-2 text-sm font-semibold transition ' +
    (active
      ? 'bg-blue-600 text-white shadow-sm'
      : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600');

  if (adminMode) {
    return (
      <AdminPanel
        jobs={jobs}
        loading={loading}
        onExit={() => setAdminMode(false)}
        onChanged={loadJobs}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <HardHat size={22} />
            </div>
            <div className="leading-tight">
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">Việc Làm Hôm Nay</h1>
              <p className="hidden text-xs text-slate-500 sm:block">Kết nối chủ thầu & người lao động</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAdminMode(true)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
              aria-label="Quản lý"
            >
              <Settings size={18} />
              <span className="hidden sm:inline">Quản lý</span>
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-orange-500 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98] sm:px-4 sm:text-base"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">Đăng tin tuyển người</span>
              <span className="sm:hidden">Đăng tin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero / Search */}
      <section className="bg-gradient-to-b from-blue-600 to-blue-700 text-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Tìm việc làm ngay hôm nay</h2>
          <p className="mt-1 text-blue-100">Phụ hồ, bốc vác, dọn dẹp, thời vụ — gọi là có việc.</p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Từ khóa: phụ hồ, sơn nhà, bốc vác..."
                className="w-full rounded-xl border-0 py-3 pl-10 pr-4 text-base text-slate-800 shadow-sm outline-none ring-2 ring-transparent focus:ring-orange-300"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1 text-sm font-medium text-blue-100">
              <MapPin size={15} /> Khu vực:
            </span>
            {AREAS.map((a) => (
              <button key={a} onClick={() => setArea(a)} className={chip(area === a)}>
                {a}
              </button>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-blue-100">Thời gian:</span>
            {TIME_FILTERS.map((t) => (
              <button key={t} onClick={() => setTimeFilter(t)} className={chip(timeFilter === t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Job list */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {filtered.length} việc làm
            {area !== 'Tất cả' && ' · ' + area}
          </h3>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 size={22} className="animate-spin" /> Đang tải...
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-center text-red-600">{error}</div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="rounded-xl bg-white py-16 text-center text-slate-500">
            Không tìm thấy việc làm phù hợp. Thử bỏ bớt bộ lọc nhé.
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        <p>Việc Làm Hôm Nay — Kết nối nhanh việc làm ngắn hạn tại Việt Nam</p>
        <button
          onClick={() => setAdminMode(true)}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-blue-600"
        >
          <Settings size={13} /> Quản lý bài đăng
        </button>
      </footer>

      <PostJobModal open={modalOpen} onClose={() => setModalOpen(false)} onPosted={loadJobs} />
    </div>
  );
}
