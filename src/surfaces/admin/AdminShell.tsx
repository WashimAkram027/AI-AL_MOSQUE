/**
 * Admin OS shell: emerald sidebar + active tab.
 * Ported from the Stitch sidebar used in docs/stitch/admin-*.html.
 */
import clsx from 'clsx';
import { ArrowLeftRight, BarChart3, Globe, Landmark, Lock, Sparkles, Tv, Users } from 'lucide-react';
import { ui, useDemo } from '../../store/store';
import type { AdminTab } from '../../types';
import { MosqueIcon } from '../../components/MosqueIcon';
import { OperationsAI } from './tabs/OperationsAI';
import { Placeholder } from '../Placeholder';
import { ActivityStrip } from './ActivityStrip';

const TABS: { id: AdminTab; label: string; Icon: typeof Sparkles }[] = [
  { id: 'ops', label: 'Operations AI', Icon: Sparkles },
  { id: 'pulse', label: 'Board Pulse', Icon: BarChart3 },
  { id: 'households', label: 'Households & Programs', Icon: Users },
  { id: 'finances', label: 'Finances & Pledges', Icon: Landmark },
  { id: 'webtv', label: 'Website & Lobby TV', Icon: Tv },
];

const ROLES = {
  imam: { name: 'Imam Kareem', title: 'Admin & Operations', initials: 'IK' },
  fatima: { name: 'Sister Fatima', title: 'Board Treasurer', initials: 'SF' },
  bilal: { name: 'Brother Bilal', title: 'Volunteer & Program Coordinator', initials: 'BB' },
} as const;

export function AdminShell() {
  const tab = useDemo((s) => s.ui.adminTab);
  const role = useDemo((s) => s.ui.role);
  const clock = useDemo((s) => s.story.clock);
  const r = ROLES[role];

  return (
    <div className="flex min-h-[calc(100vh-48px)] flex-wrap items-stretch">
      <aside className="flex shrink-0 basis-64 flex-col justify-between gap-gutter-lg bg-light-primary p-gutter-md text-light-on-primary max-md:basis-full" aria-label="Admin OS sidebar">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-warm-heritage-gold bg-deep-emerald-tv-surface text-warm-heritage-gold">
              <MosqueIcon size={16} />
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-title-md">MasjidOS</span>
              <span className="text-label-sm text-emerald-tint">Masjid Al-Noor</span>
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-md border border-emerald-soft bg-deep-emerald-tv-surface p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warm-heritage-gold text-label-md text-light-on-secondary">{r.initials}</span>
              <span className="flex flex-col">
                <span className="text-label-md">{r.name}</span>
                <span className="text-label-sm text-emerald-tint">{r.title}</span>
              </span>
            </div>
            <button type="button" className="inline-flex items-center gap-1.5 text-label-md text-gold-tint hover:text-pure-white" onClick={() => ui.setSurface('signin')}>
              <ArrowLeftRight size={14} /> Switch Role
            </button>
          </div>
          <nav className="flex flex-col gap-1" aria-label="Admin sections">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? 'page' : undefined}
                onClick={() => ui.setAdminTab(id)}
                className={clsx(
                  'flex w-full items-center gap-2.5 rounded-md border-l-2 px-3 py-2.5 text-left text-label-lg transition-colors duration-state-change',
                  tab === id ? 'border-warm-heritage-gold bg-emerald-soft text-pure-white' : 'border-transparent text-emerald-tint hover:bg-emerald-soft',
                )}
              >
                <Icon size={18} className={tab === id ? 'text-warm-heritage-gold' : ''} />
                <span className="flex-1">{label}</span>
                {id === 'finances' && role === 'bilal' && <Lock size={14} className="text-warm-heritage-gold" aria-label="Restricted" />}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-label-lg text-emerald-tint hover:bg-emerald-soft" onClick={() => ui.setSurface('web')}>
            <Globe size={18} /> View Public Website
          </button>
          <div className="flex items-center gap-2 rounded-md border border-emerald-soft bg-deep-emerald-tv-surface px-3 py-2.5 text-label-sm text-emerald-tint">
            <span className="h-2 w-2 rounded-full bg-emerald-tint" />
            <span className="flex-1">In-House DB Synced</span>
            <span className="font-mono text-gold-tint">{clock}</span>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-gutter-lg p-gutter-lg">
        {tab !== 'ops' && <ActivityStrip tab={tab} />}
        {tab === 'ops' && <OperationsAI />}
        {tab === 'pulse' && <Placeholder area="Board Pulse" spec="docs/SPEC.md §4.2 · Stitch: docs/stitch/board-pulse-household-crm.html" milestone="M2" />}
        {tab === 'households' && <Placeholder area="Households & Programs" spec="docs/SPEC.md §4.3 · Stitch: docs/stitch/admin-households-programs.html" milestone="M2" />}
        {tab === 'finances' && <Placeholder area="Finances & Pledges" spec="docs/SPEC.md §4.4 · Stitch: docs/stitch/admin-finances-pledges-tax.html" milestone="M2" />}
        {tab === 'webtv' && <Placeholder area="Website & Lobby TV" spec="docs/SPEC.md §4.5 · Stitch: docs/stitch/admin-website-prayer-times-tv.html" milestone="M2" />}
      </main>
    </div>
  );
}
