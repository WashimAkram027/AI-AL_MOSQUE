import { useDemo } from '../store/store';
import { DemoBar } from '../components/DemoBar';
import { Toasts } from '../components/Toasts';
import { PhoneDock } from '../components/PhoneDock';
import { SignIn } from '../surfaces/signin/SignIn';
import { AdminShell } from '../surfaces/admin/AdminShell';
import { Placeholder } from '../surfaces/Placeholder';

export function App() {
  const surface = useDemo((s) => s.ui.surface);
  const phonesOpen = useDemo((s) => s.ui.phonesOpen);
  const showPhones = phonesOpen && surface !== 'signin' && surface !== 'tv';

  return (
    <div className="flex min-h-screen flex-col">
      <DemoBar />
      <div className="flex flex-1 items-stretch">
        <div className="min-w-0 flex-1">
          {surface === 'signin' && <SignIn />}
          {surface === 'admin' && <AdminShell />}
          {surface === 'web' && <Placeholder area="Public Website" spec="docs/SPEC.md §6 · Stitch: docs/stitch/public-*.html" milestone="M3" />}
          {surface === 'tv' && <Placeholder area="Lobby TV (16:9)" spec="docs/SPEC.md §7 · Stitch: docs/stitch/lobby-tv-wall-display.html" milestone="M3" dark />}
          {surface === 'split' && <Placeholder area="Web ↔ TV split view" spec="docs/SPEC.md §8 · Stitch: docs/stitch/website-lobby-tv-split-view.html" milestone="M4" />}
        </div>
        {showPhones && <PhoneDock />}
      </div>
      <Toasts />
    </div>
  );
}
