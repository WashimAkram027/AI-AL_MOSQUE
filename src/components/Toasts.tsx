import { useEffect } from 'react';
import { CheckCircle2, Megaphone } from 'lucide-react';
import { dismissToast, useDemo, type Toast } from '../store/store';

export function Toasts() {
  const toasts = useDemo((s) => s.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 top-16 z-[99] flex max-w-[calc(100%-32px)] flex-col gap-2">
      {toasts.map((t) => (
        <ToastRow key={t.id} t={t} />
      ))}
    </div>
  );
}

function ToastRow({ t }: { t: Toast }) {
  useEffect(() => {
    const id = setTimeout(() => dismissToast(t.id), 3800);
    return () => clearTimeout(id);
  }, [t.id]);
  return (
    <div
      className={`pointer-events-auto flex max-w-[420px] animate-slide items-center gap-2.5 rounded-md border px-4 py-3 text-label-lg text-pure-white shadow-lift ${
        t.tone === 'danger' ? 'border-alert-red bg-[#7F1D1D]' : 'border-emerald-soft bg-light-primary'
      }`}
    >
      {t.tone === 'danger' ? <Megaphone size={16} className="text-warm-heritage-gold" /> : <CheckCircle2 size={16} className="text-warm-heritage-gold" />}
      <span>{t.text}</span>
    </div>
  );
}
