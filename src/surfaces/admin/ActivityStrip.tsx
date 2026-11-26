import { Sparkles } from 'lucide-react';
import { ui, useDemo } from '../../store/store';
import type { AdminTab } from '../../types';

/** "What the agent just did on this tab" — shown at the top of every non-Operations tab. */
export function ActivityStrip({ tab }: { tab: AdminTab }) {
  const a = useDemo((s) => s.activity[tab]);
  if (!a) return null;
  return (
    <div className="flex animate-rise flex-wrap items-center justify-between gap-2 rounded-md border border-light-outline bg-emerald-tint px-4 py-2.5">
      <span className="flex items-center gap-2 text-label-md text-deep-emerald-green">
        <Sparkles size={14} className="text-warm-heritage-gold" />
        Operations AI · {a.text}
      </span>
      <span className="flex items-center gap-3">
        <span className="font-mono text-mono-sm text-light-on-surface-variant">{a.at}</span>
        <button type="button" className="text-label-md text-light-primary underline underline-offset-4" onClick={() => ui.setAdminTab('ops')}>
          Open thread
        </button>
      </span>
    </div>
  );
}
