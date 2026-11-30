import { Phone, MessageCircle, MapPin, Users, Clock, Flame, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Job } from '@/lib/supabase';

type Props = {
  job: Job;
};

export default function JobCard({ job }: Props) {
  const urgent = job.status === 'Cần gấp hôm nay';
  const filled = job.status === 'Đủ người';
  const warn = job.status === 'Cảnh báo / Tạm ẩn';

  const phoneDigits = job.phone.replace(/[^0-9]/g, '');
  const zaloPhone = phoneDigits.startsWith('0') ? '84' + phoneDigits.slice(1) : phoneDigits;

  const statusClass = urgent
    ? 'bg-orange-100 text-orange-700'
    : filled
    ? 'bg-slate-100 text-slate-500'
    : 'bg-amber-100 text-amber-700';

  const statusIcon = urgent ? <Flame size={14} /> : filled ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${statusClass}`}>
          {statusIcon}
          {job.status}
        </span>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          {job.category}
        </span>
      </div>

      <h3 className="mt-3 text-xl font-bold leading-snug text-slate-900">{job.title}</h3>

      <p className="mt-2 text-lg font-extrabold text-orange-600">{job.salary}</p>

      <div className="mt-3 space-y-1.5 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <MapPin size={16} className="text-blue-600" />
          <span className="font-medium text-slate-700">{job.location_area}</span>
          <span className="text-slate-400">·</span>
          <span>{job.location_address}</span>
        </p>
        <p className="flex items-center gap-2">
          <Users size={16} className="text-blue-600" />
          Cần <span className="font-semibold text-slate-800">{job.headcount}</span> người
        </p>
        <p className="flex items-center gap-2">
          <Clock size={16} className="text-blue-600" />
          {job.start_time}
        </p>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-500">{job.description}</p>

      <p className="mt-3 text-sm text-slate-600">
        Liên hệ: <span className="font-semibold text-slate-800">{job.contractor_name}</span>
      </p>

      <div className="mt-4 flex gap-3">
        <a
          href={`tel:${phoneDigits}`}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-base font-bold text-white transition hover:bg-blue-700 active:scale-[0.98]"
        >
          <Phone size={18} />
          Gọi ngay
        </a>
        <a
          href={`https://zalo.me/${zaloPhone}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-base font-bold text-white transition hover:bg-orange-600 active:scale-[0.98]"
        >
          <MessageCircle size={18} />
          Nhắn Zalo
        </a>
      </div>
    </div>
  );
}
