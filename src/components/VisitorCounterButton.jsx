import { useEffect, useState } from 'react';
import { BarChart3, Users, X } from 'lucide-react';
import {
  getTurkeyPeriodKeys,
  subscribeVisitorStats,
} from '../utils/visitorTracker';

export default function VisitorCounterButton() {
  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState({
    online: 1,
    daily: 0,
    weekly: 0,
    monthly: 0,
    yearly: 0,
    loading: true,
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);

    const unsub = subscribeVisitorStats(
      (next) => {
        setErrorMsg('');
        setStats(next);
      },
      () => {
        setErrorMsg('İstatistikler şu anda yüklenemedi.');
        setStats((prev) => ({ ...prev, loading: false }));
      }
    );

    return () => {
      window.removeEventListener('keydown', handleKey);
      unsub();
    };
  }, [open]);

  const { dayKey, weekKey, monthKey, yearKey } = getTurkeyPeriodKeys();

  const cards = [
    {
      label: 'Günlük',
      sub: dayKey,
      value: stats.daily,
      accent: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      label: 'Haftalık',
      sub: weekKey,
      value: stats.weekly,
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Aylık',
      sub: monthKey,
      value: stats.monthly,
      accent: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      label: 'Yıllık',
      sub: yearKey,
      value: stats.yearly,
      accent: 'text-purple-600 bg-purple-50 border-purple-100',
    },
  ];

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ziyaretçi İstatistikleri"
          title="Ziyaretçi İstatistikleri"
          className="group inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/85 hover:bg-white text-gray-400 hover:text-gray-700 border border-gray-200/80 shadow-sm hover:shadow transition-all"
        >
          <BarChart3 size={16} className="group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Ziyaretçi İstatistikleri"
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Kapat"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users size={18} />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-gray-800 leading-tight">
                  Ziyaretçi Sayacı
                </h2>
                <p className="text-xs text-gray-400 font-medium">
                  Tekil ziyaretçi istatistikleri
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-3 rounded-xl bg-red-50 border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 text-center">
                {errorMsg}
              </div>
            )}

            {/* Anlık Ziyaretçi */}
            <div className="mb-3 rounded-2xl bg-emerald-50 border border-emerald-100 px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <div>
                  <div className="text-sm font-bold text-emerald-900">
                    Anlık Ziyaretçi
                  </div>
                  <div className="text-[11px] font-medium text-emerald-700/80">
                    Şu anda sitede aktif
                  </div>
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-700 tabular-nums">
                {stats.loading ? '—' : stats.online.toLocaleString('tr-TR')}
              </div>
            </div>

            {/* Günlük, Haftalık, Aylık, Yıllık */}
            <div className="grid grid-cols-2 gap-2.5">
              {cards.map((c) => (
                <div
                  key={c.label}
                  className={`rounded-2xl border px-3.5 py-3 ${c.accent}`}
                >
                  <div className="text-xs font-bold opacity-85">{c.label}</div>
                  <div className="text-xl font-black mt-0.5 tabular-nums">
                    {stats.loading ? '—' : c.value.toLocaleString('tr-TR')}
                  </div>
                  <div className="text-[10px] font-semibold opacity-60 mt-0.5">
                    {c.sub}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-center text-[11px] font-medium text-gray-400">
              egiticioyun.tr • Canlı tekil sayaç
            </div>
          </div>
        </div>
      )}
    </>
  );
}
