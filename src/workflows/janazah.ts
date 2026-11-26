/**
 * INTERRUPT — Emergency Janazah broadcast. Can be fired at any point in the story
 * (chip, demo bar, or typing "janazah"). Shows urgent messages jumping the queue.
 * Talk track + UI notes: docs/workflows/05-janazah-interrupt.md
 */
import type { Effect } from '../types';
import type { Chapter } from '../engine/types';
import { notifyAdmin, pipe } from './fx';

const activate: Effect = (s) => ({ ...s, janazah: { ...s.janazah, active: true } });

export const janazah: Chapter = {
  id: 'janazah',
  order: -1,
  kind: 'interrupt',
  dayShort: 'Any',
  dayLabel: 'Any time',
  clockStart: '',
  title: 'Emergency Janazah alert',
  showcases: ['ops', 'webtv'],
  prompt: 'Send an emergency Janazah alert for Brother Abdul-Hakim Yusuf, after Asr today.',
  match: [/janaza|janazah|funeral|passed away/i],
  steps: [
    {
      type: 'plan',
      title: 'Preparing an urgent broadcast',
      items: [
        { label: 'Marking as urgent', result: 'Bypasses weekly text caps (Janazah/Urgent preference)', source: 'Guardrails', ms: 500 },
        { label: 'Finding recipients', result: '342 households · 9 opted out of urgent alerts', source: 'Households', ms: 500 },
        { label: 'Preparing the website banner & TV override', result: 'Respectful, high-contrast layout', source: 'Website & TV', ms: 500 },
      ],
    },
    {
      type: 'package',
      spec: {
        id: 'pkg-janazah',
        tone: 'danger',
        title: 'Emergency Janazah Broadcast',
        summary: 'SMS to 333 households · website banner · Lobby TV override',
        sms: {
          label: 'Urgent text',
          audience: '333 households (urgent alerts ON)',
          text: 'Inna lillahi wa inna ilayhi raji’un. Janazah prayer for Brother Abdul-Hakim Yusuf — today after Asr (4:15 PM), Main Prayer Hall, Masjid Al-Noor. Please keep the family in your du’a.',
        },
        destinations: ['333 urgent texts', 'Website banner', 'Lobby TV #01 override'],
        guardrails: ['Bypasses frequency caps', 'Respects urgent-alert opt-outs', 'Turn the override off any time from Website & Lobby TV'],
        approveLabel: 'Approve & Broadcast',
      },
    },
    {
      type: 'execute',
      title: 'Broadcasting',
      tasks: [
        { label: 'Switching Lobby TV #01 to Janazah mode', ms: 400, effect: activate },
        { label: 'Posting the website banner', ms: 400 },
        { label: 'Sending 333 urgent texts', ms: 1400, count: { to: 333, unit: 'texts' }, effect: pipe(notifyAdmin('Janazah broadcast delivered to 333 households', 'alert')) },
      ],
      doneSay: 'The Janazah announcement is live on the website and the Lobby TV. You can end the override from Website & Lobby TV.',
    },
  ],
};
