/**
 * Two phones beside any screen: a family's SMS thread and the admin's lock-screen notifications.
 * STARTER VERSION — functional, minimally styled. Polish per docs/SPEC.md §5.
 */
import { Bell, MessageSquare } from 'lucide-react';
import { ui, useDemo } from '../store/store';
import { STORY } from '../data/seed';

export function PhoneDock() {
  const hid = useDemo((s) => s.ui.familyPhoneHousehold);
  const households = useDemo((s) => s.masjid.households);
  const thread = useDemo((s) => s.masjid.threads[hid]);
  const inbox = useDemo((s) => s.masjid.adminInbox);
  const role = useDemo((s) => s.ui.role);
  const h = households.find((x) => x.id === hid);
  const adminName = role === 'fatima' ? 'Sister Fatima' : role === 'bilal' ? 'Brother Bilal' : 'Imam Kareem';

  return (
    <aside aria-label="Phones" className="sticky top-12 hidden h-[calc(100vh-48px)] w-[320px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-light-outline bg-light-surface-muted p-4 xl:flex">
      <Phone label={`${h?.contactFullName ?? 'Family'}'s phone`} icon={<MessageSquare size={14} />}>
        <div className="border-b border-light-outline-subtle bg-light-surface px-3 py-2 text-center">
          <p className="text-label-md">{STORY.masjid}</p>
          <p className="font-mono text-mono-sm text-light-on-surface-variant">{STORY.smsNumber}</p>
        </div>
        <div className="flex flex-col gap-2 p-3">
          {(thread?.messages ?? []).slice(-8).map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] animate-rise px-3 py-2 text-body-sm ${
                m.from === 'family' ? 'self-end rounded-[18px_18px_4px_18px] bg-light-primary text-pure-white' : 'self-start rounded-[18px_18px_18px_4px] bg-light-surface-muted'
              }`}
            >
              {m.text}
            </div>
          ))}
          {!thread && <p className="py-8 text-center text-body-sm text-light-on-surface-variant">No texts yet</p>}
        </div>
        <label className="mx-3 mb-3 flex items-center gap-2 text-label-sm text-light-on-surface-variant">
          Showing
          <select className="flex-1 rounded-sm border border-light-outline bg-pure-white px-2 py-1 text-label-sm" value={hid} onChange={(e) => ui.setFamilyPhone(e.target.value)}>
            {households.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
      </Phone>

      <Phone label={`${adminName}'s phone`} icon={<Bell size={14} />} dark>
        <div className="flex flex-col gap-2 p-3">
          {inbox.slice(0, 6).map((n) => (
            <div key={n.id} className="animate-rise rounded-md bg-pure-white/10 p-2.5 text-pure-white backdrop-blur">
              <div className="flex items-center justify-between text-label-sm text-emerald-tint">
                <span>{n.title}</span>
                <span className="font-mono text-[10px]">{n.at}</span>
              </div>
              <p className="mt-0.5 text-body-sm">{n.body}</p>
            </div>
          ))}
          {inbox.length === 0 && <p className="py-8 text-center text-body-sm text-emerald-tint">No notifications</p>}
        </div>
      </Phone>
    </aside>
  );
}

function Phone({ label, icon, dark, children }: { label: string; icon: React.ReactNode; dark?: boolean; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-1.5 flex items-center gap-1.5 px-1 text-label-sm text-light-on-surface-variant">
        {icon}
        {label}
      </p>
      <div className="rounded-[32px] bg-phone-bezel p-2 shadow-lift">
        <div className={`max-h-[360px] overflow-y-auto rounded-[26px] ${dark ? 'bg-gradient-to-b from-deep-emerald-tv to-deep-emerald-tv-surface' : 'bg-pure-white'}`}>{children}</div>
      </div>
    </section>
  );
}
