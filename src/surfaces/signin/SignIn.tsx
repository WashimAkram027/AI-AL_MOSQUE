/**
 * Role Sign-In gate — ported from docs/stitch/admin-role-sign-in.html.
 * One click signs in as a persona and lands on that role's tab.
 */
import { ArrowRight, EyeOff, Globe, Lock, Tv } from 'lucide-react';
import { demoStore, ui, useDemo } from '../../store/store';
import type { AdminTab, Role } from '../../types';
import { MosqueIcon } from '../../components/MosqueIcon';

const PERSONAS: { role: Role; initials: string; title: string; desc: string; lands: AdminTab; landsLabel: string; avatar: string }[] = [
  { role: 'imam', initials: 'IK', title: 'Imam Kareem · Admin & Operations', desc: 'Full AI command, events, Janazah broadcasts, website sync', lands: 'ops', landsLabel: 'Operations AI', avatar: 'bg-light-primary text-light-on-primary' },
  { role: 'fatima', initials: 'SF', title: 'Sister Fatima · Board Treasurer', desc: 'Strict fund ledger, pledge recovery, January tax statements, confidential Zakat access', lands: 'finances', landsLabel: 'Finances & Pledges', avatar: 'bg-gold-tint text-gold-dark border border-light-outline' },
  { role: 'bilal', initials: 'BB', title: 'Brother Bilal · Volunteer & Program Coordinator', desc: 'Text RSVPs, volunteer mobilization, Quran school turnout — Zakat files hidden', lands: 'households', landsLabel: 'Households & Programs', avatar: 'bg-emerald-tint text-deep-emerald-green border border-light-outline' },
];

export function SignIn() {
  const current = useDemo((s) => s.ui.role);
  const enter = (role: Role, tab: AdminTab) => {
    demoStore.setState((s) => ({ ui: { ...s.ui, role, adminTab: tab, surface: 'admin' } }));
  };

  return (
    <div className="grid min-h-[calc(100vh-48px)] grid-cols-1 lg:grid-cols-12">
      <aside className="flex flex-col justify-between gap-gutter-xl bg-light-primary p-gutter-xl text-light-on-primary lg:col-span-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md border border-warm-heritage-gold bg-deep-emerald-tv-surface text-warm-heritage-gold">
            <MosqueIcon size={20} />
          </span>
          <span className="font-headline text-title-lg">Masjid Al-Noor</span>
        </div>
        <div className="flex max-w-lg flex-col gap-gutter-md">
          <span className="font-label text-label-md uppercase text-gold-tint">MasjidOS · 24/7 Digital Operations Manager</span>
          <h1 className="text-balance font-display text-[40px] font-bold leading-[48px] tracking-[-0.8px]">Your Database. Your Masjid. Zero Dashboards to Learn.</h1>
          <p className="text-pretty font-body text-body-lg text-emerald-tint">Tell the Operations AI what you need. It plans, drafts, asks for your approval, and runs the work across texts, the website and the Lobby TV.</p>
        </div>
        <div className="flex max-w-lg flex-col gap-2.5 rounded-lg border border-emerald-soft bg-deep-emerald-tv-surface p-gutter-md">
          <span className="flex items-center gap-2 text-label-md"><span className="h-2 w-2 rounded-full bg-emerald-tint" />Masjid Office Node: Online</span>
          <span className="flex items-center gap-2 text-label-md text-gold-tint"><span className="h-2 w-2 rounded-full bg-warm-heritage-gold" />Hybrid Always-On Public Layer: Active</span>
          <span className="flex items-center gap-2 text-label-md text-emerald-tint"><Lock size={14} />Zero Cloud Lock-In · Full Local Sovereignty</span>
        </div>
      </aside>

      <main className="mx-auto flex w-full max-w-2xl flex-col justify-between gap-gutter-lg p-gutter-xl lg:col-span-7">
        <div className="flex flex-1 flex-col justify-center gap-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-lg">Select Demo Role to Enter Masjid Al-Noor OS</h2>
            <p className="mt-1 font-body text-body-md text-light-on-surface-variant">Role-based permissions enforce strict Zakat confidentiality and operational guardrails.</p>
          </div>
          <div className="flex flex-col gap-gutter-md">
            {PERSONAS.map((p) => (
              <button
                key={p.role}
                type="button"
                onClick={() => enter(p.role, p.lands)}
                className={`flex w-full items-center justify-between gap-gutter-md rounded-lg bg-light-surface-card p-gutter-lg text-left shadow-card transition-colors duration-state-change ease-state-change ${
                  current === p.role ? 'border-2 border-warm-heritage-gold hover:bg-soft-cream' : 'border border-light-outline hover:border-light-primary'
                }`}
              >
                <span className="flex items-start gap-gutter-md">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-headline text-title-md ${p.avatar}`}>{p.initials}</span>
                  <span className="flex flex-col gap-1">
                    <span className="font-headline text-title-lg">{p.title}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">{p.desc}</span>
                    <span className="mt-1 flex flex-wrap gap-1.5">
                      <span className="pill-em">Lands on {p.landsLabel}</span>
                      {p.role === 'bilal' && (
                        <span className="pill-gold">
                          <EyeOff size={12} /> Financial files hidden
                        </span>
                      )}
                    </span>
                  </span>
                </span>
                <ArrowRight size={20} className="shrink-0 text-light-primary" />
              </button>
            ))}
          </div>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline pt-gutter-md">
          <button type="button" className="inline-flex items-center gap-1.5 text-label-md text-light-on-surface-variant hover:text-light-primary" onClick={() => ui.setSurface('web')}>
            <Globe size={16} /> Open Public Website
          </button>
          <button type="button" className="inline-flex items-center gap-1.5 text-label-md text-light-on-surface-variant hover:text-light-primary" onClick={() => ui.setSurface('tv')}>
            <Tv size={16} /> Launch Lobby TV Mode
          </button>
        </footer>
      </main>
    </div>
  );
}
