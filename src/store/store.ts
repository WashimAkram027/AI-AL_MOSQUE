/**
 * The single demo store (zustand). Three slices:
 *  - ui:     where the presenter is (surface, role, tab, page, phones, demo bar)
 *  - story:  timeline position + run status + pause/speed + story clock
 *  - agent:  the Operations AI thread + composer + simulated mic
 *  - masjid: the ONE shared world every surface renders (see src/types.ts)
 *
 * Workflows never call these setters directly — the runner (src/engine/runner.ts) does.
 */
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import type { AdminTab, MasjidState, Role, Surface, WebPage } from '../types';
import type { AgentItem, ChapterId, RunStatus } from '../engine/types';
import { initialState } from '../data/seed';

export interface Toast {
  id: string;
  text: string;
  tone: 'ok' | 'danger';
}

export interface DemoState {
  ui: {
    surface: Surface;
    role: Role;
    adminTab: AdminTab;
    webPage: WebPage;
    demoBarOpen: boolean;
    phonesOpen: boolean;
    tvFull: boolean;
    /** Docked agent panel on non-Operations tabs. */
    agentDockOpen: boolean;
    /** Which family's SMS thread the family phone shows. */
    familyPhoneHousehold: string;
  };
  story: {
    /** The chapter that is selected / running / next up on the timeline. */
    chapterId: ChapterId;
    completed: ChapterId[];
    status: RunStatus;
    paused: boolean;
    speed: 1 | 2 | 4;
    /** Story clock label, e.g. "Mon 10:07 AM". */
    clock: string;
  };
  agent: {
    items: AgentItem[];
    composer: string;
    listening: boolean;
  };
  masjid: MasjidState;
  toasts: Toast[];
  /** Per-tab "what the agent just did here" strip. */
  activity: Partial<Record<AdminTab, { text: string; at: string }>>;
}

export const initialDemoState = (): DemoState => ({
  ui: {
    surface: 'signin',
    role: 'imam',
    adminTab: 'ops',
    webPage: 'home',
    demoBarOpen: true,
    phonesOpen: true,
    tvFull: false,
    agentDockOpen: true,
    familyPhoneHousehold: 'siddiqui',
  },
  story: { chapterId: 'mon-family-night', completed: [], status: 'idle', paused: false, speed: 1, clock: 'Mon 10:00 AM' },
  agent: { items: [], composer: '', listening: false },
  masjid: initialState(),
  toasts: [],
  activity: {},
});

export const demoStore = createStore<DemoState>()(() => initialDemoState());

/** React hook: `const surface = useDemo((s) => s.ui.surface)`. */
export function useDemo<T>(selector: (s: DemoState) => T): T {
  return useStore(demoStore, selector);
}

// ---------- simple UI setters (safe to call from components) ----------
const patchUi = (p: Partial<DemoState['ui']>) => demoStore.setState((s) => ({ ui: { ...s.ui, ...p } }));

export const ui = {
  setSurface: (surface: Surface) => patchUi({ surface, tvFull: false }),
  setRole: (role: Role) => patchUi({ role }),
  setAdminTab: (adminTab: AdminTab) => patchUi({ adminTab }),
  setWebPage: (webPage: WebPage) => patchUi({ webPage }),
  toggleDemoBar: () => patchUi({ demoBarOpen: !demoStore.getState().ui.demoBarOpen }),
  togglePhones: () => patchUi({ phonesOpen: !demoStore.getState().ui.phonesOpen }),
  toggleAgentDock: () => patchUi({ agentDockOpen: !demoStore.getState().ui.agentDockOpen }),
  setTvFull: (tvFull: boolean) => patchUi({ tvFull }),
  setFamilyPhone: (familyPhoneHousehold: string) => patchUi({ familyPhoneHousehold }),
  setComposer: (composer: string) => demoStore.setState((s) => ({ agent: { ...s.agent, composer } })),
  /** Direct edits from screens (e.g. typing a prayer time in the Website & TV tab). */
  patchMasjid: (fn: (m: MasjidState) => MasjidState) => demoStore.setState((s) => ({ masjid: fn(s.masjid) })),
};

let toastSeq = 0;
export function toast(text: string, tone: Toast['tone'] = 'ok') {
  if (!text) return;
  const id = `t${++toastSeq}`;
  demoStore.setState((s) => ({ toasts: [...s.toasts, { id, text, tone }].slice(-4) }));
}
export const dismissToast = (id: string) => demoStore.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
