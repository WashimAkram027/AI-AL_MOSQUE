/**
 * Workflow engine contract.
 *
 * A Chapter is one scripted agentic workflow (e.g. "Monday — launch Family Night").
 * It is a list of Steps the runner plays in order. Some steps are GATES that wait
 * for the presenter (answer a question, approve a package, decide an escalation).
 * Everything else plays on a virtual clock that respects Pause and Speed.
 *
 * Steps never touch React. They change the world only through `Effect`s on
 * `MasjidState`, and they describe what the chat thread shows via `AgentItem`s.
 * `foldChapter()` applies a chapter's effects with default answers, which is how
 * "jump to Wednesday" produces exactly the state you'd get by playing Monday.
 */
import type { AdminNotification, AdminTab, BannerSpec, Effect, MasjidState } from '../types';

export type ChapterId = 'mon-family-night' | 'wed-salah-change' | 'thu-sponsor-dinner' | 'sat-recap' | 'janazah';

// ---------------------------------------------------------------- steps

export interface PlanItem {
  label: string; // "Checking the salah schedule"
  result: string; // "Maghrib Iqamah 5:33 PM → doors open 5:45 PM"
  /** Which part of the product the agent "used" — rendered as a small source chip. */
  source?: string;
  /** Virtual ms this item spends in the running state before flipping to done. */
  ms: number;
}

export interface AskOption {
  id: string;
  label: string; // shown as a tap-to-answer chip, then as the user's bubble
  isDefault?: boolean; // used by foldChapter and by Skip
  reply: string; // agent's acknowledgement
  effect?: Effect;
  /** Merged into the chapter's next package before it is shown. */
  packagePatch?: PackagePatch;
}

export interface SmsDraft {
  label: string; // "Invitation text"
  audience: string; // "214 households · first names personalized"
  text: string; // may contain [First Name]
}

export interface PackageSpec {
  id: string;
  title: string; // "Ready to send: Friday Family Night"
  summary: string;
  banner?: BannerSpec;
  /** Before → after table (schedule changes). */
  diff?: { label: string; before: string; after: string }[];
  /** Live fundraising card preview. */
  campaign?: { title: string; raised: number; goal: number; note: string };
  sms?: SmsDraft;
  extraSms?: SmsDraft;
  destinations: string[];
  guardrails: string[];
  approveLabel: string; // "Approve & Send"
  tone?: 'default' | 'danger'; // danger = Janazah styling
  /** Scripted edits the presenter can ask for in chat while the package is in review. */
  revisions?: Revision[];
}
export type PackagePatch = Partial<Omit<PackageSpec, 'banner'>> & { banner?: Partial<BannerSpec> };

export interface Revision {
  match: RegExp;
  /** What the simulated mic "says" when a package is in review (first revision only). */
  example?: string;
  say: string; // "Updated — warmer tone and a line about bringing a dessert."
  patch: PackagePatch;
}

export interface ExecTask {
  label: string; // "Sending 214 personal texts"
  ms: number;
  /** Animated counter shown while running, e.g. 0 → 214 texts. */
  count?: { to: number; unit: string };
  effect?: Effect;
}

export interface EscalationOption {
  id: string;
  label: string; // "Approve"
  isDefault?: boolean;
  agentReply: string; // what the agent texts the family after you decide
  effect?: Effect;
}

export interface Reply {
  /** Virtual ms after the stream step starts (at 1x speed). */
  at: number;
  /** Household that replied, or a pseudo id like 'confidential' (not shown on the family phone). */
  householdId: string;
  from: string; // "Tariq Siddiqui"
  text: string; // what the family texted
  /** Agent's text back. Omit when no reply is needed (it is shown as "Acknowledged"). */
  agent?: string;
  effect?: Effect;
  /** Push notification on the admin's phone. */
  notify?: { body: string; kind: AdminNotification['kind'] };
  /** Judgment call: the agent pauses this thread and asks the admin. The stream keeps going. */
  escalate?: { question: string; options: EscalationOption[] };
  /** Aggregate row instead of a single conversation: "+58 more families RSVP'd". */
  bulk?: { count: number; label: string };
  /** Small tag on the stream row. */
  flag?: 'rsvp' | 'question' | 'gift' | 'escalated' | 'opt-out' | 'fund-rule' | 'ack';
}

export interface RecapSpec {
  title: string;
  stats: { label: string; value: string; financial?: boolean }[];
  bullets: string[];
  actions: { id: string; label: string; toast: string; effect?: Effect; primary?: boolean }[];
  /** Also delivered to the admin's phone as a text from Operations AI. */
  smsToAdmin?: string;
}

export type Step =
  | { type: 'plan'; title: string; items: PlanItem[] }
  | { type: 'ask'; id: string; question: string; options: AskOption[] }
  | { type: 'say'; text: string | ((s: MasjidState) => string); tone?: AgentNoteTone }
  | { type: 'package'; spec: PackageSpec }
  | { type: 'execute'; title: string; tasks: ExecTask[]; doneSay?: string }
  | { type: 'stream'; title: string; replies: Reply[] }
  | { type: 'notify'; body: string; kind: AdminNotification['kind'] }
  | { type: 'recap'; recap: (s: MasjidState) => RecapSpec };

// ---------------------------------------------------------------- chapters

export interface Chapter {
  id: ChapterId;
  /** Timeline order; interrupts (Janazah) use -1. */
  order: number;
  kind: 'story' | 'interrupt';
  dayShort: string; // "Mon"
  dayLabel: string; // "Mon, Nov 30"
  clockStart: string; // "10:00 AM" — story clock when the chapter begins
  title: string; // "Launch Family Night"
  /** Admin tabs this chapter is meant to showcase (drives the activity strip). */
  showcases: AdminTab[];
  /** What the simulated mic "hears" and types into the composer. */
  prompt: string;
  /** Free-text routing: any match starts this chapter. */
  match: RegExp[];
  /** Optional input check before starting (e.g. iqamah earlier than adhan). Return a block message to refuse. */
  guard?: (input: string, s: MasjidState) => string | null;
  /** Chapter starts on its own when selected on the timeline (Saturday recap). */
  proactive?: boolean;
  steps: Step[];
}

// ---------------------------------------------------------------- thread items (what the chat renders)

export type AgentNoteTone = 'default' | 'success' | 'warning' | 'danger';
export type ItemStatus = 'pending' | 'running' | 'done';

export type AgentItem =
  | { id: string; kind: 'user'; text: string; via: 'typed' | 'voice' | 'chip' }
  | { id: string; kind: 'note'; text: string; tone: AgentNoteTone }
  | { id: string; kind: 'plan'; title: string; items: (PlanItem & { status: ItemStatus })[] }
  | { id: string; kind: 'ask'; stepId: string; question: string; options: { id: string; label: string }[]; answeredId?: string }
  | { id: string; kind: 'package'; spec: PackageSpec; status: 'review' | 'approved'; version: number }
  | { id: string; kind: 'exec'; title: string; tasks: { label: string; status: ItemStatus; progress: number; total?: number; unit?: string }[] }
  | { id: string; kind: 'stream'; title: string; entries: StreamEntry[]; done: boolean }
  | { id: string; kind: 'escalation'; from: string; question: string; options: { id: string; label: string }[]; decidedId?: string }
  | { id: string; kind: 'recap'; spec: RecapSpec; doneActions: string[] }
  | { id: string; kind: 'blocked'; text: string };

export interface StreamEntry {
  id: string;
  at: string; // story time label
  from: string;
  text: string;
  agent?: string;
  flag?: Reply['flag'];
  bulk?: { count: number; label: string };
}

export type RunStatus = 'idle' | 'running' | 'awaiting' | 'done';
