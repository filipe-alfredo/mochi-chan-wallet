import { useEffect, useState } from 'react';
import { IconSprite } from './components/IconSprite';
import { BottomNav } from './features/shell/BottomNav';
import { HomeScreen } from './features/home/HomeScreen';
import { ReceiveScreen } from './features/receive/ReceiveScreen';
import { SendScreen } from './features/send/SendScreen';
import { ActivityScreen } from './features/activity/ActivityScreen';
import { ProtectionScreen } from './features/protection/ProtectionScreen';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { CreateWalletFlow } from './features/onboarding/CreateWalletFlow';
import { ImportWalletFlow } from './features/onboarding/ImportWalletFlow';

type TabId = 'home' | 'receive' | 'send' | 'act' | 'prot';
const TABS: TabId[] = ['home', 'receive', 'send', 'act', 'prot'];

function tabFromHash(hash: string): TabId {
  const h = hash.replace('#', '') as TabId;
  return TABS.includes(h) ? h : 'home';
}

export function App() {
  const [tab, setTab] = useState<TabId>(() => tabFromHash(location.hash));
  const [stealth, setStealth] = useState(false);
  const [entered, setEntered] = useState(false);
  const [overlay, setOverlay] = useState<'none' | 'create' | 'import' | 'importPin'>('none');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const onHash = () => setTab(tabFromHash(location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { document.body.classList.toggle('stealth', stealth); }, [stealth]);

  const go = (id: TabId) => { location.hash = id; setTab(id); };
  const toggleStealth = () => setStealth((v) => !v);
  const done = (msg: string) => { setEntered(true); setOverlay('none'); setToast(msg); window.setTimeout(() => setToast(''), 1900); };

  return (
    <div className="phone" id="ph">
      <IconSprite />
      <div className="bg-grid"></div>
      <div className="orb o1"></div><div className="orb o2"></div><div className="orb o3"></div>

      {tab === 'home' && <HomeScreen onGo={go} stealth={stealth} onToggleStealth={toggleStealth} />}
      {tab === 'receive' && <ReceiveScreen />}
      {tab === 'send' && <SendScreen />}
      {tab === 'act' && <ActivityScreen />}
      {tab === 'prot' && <ProtectionScreen stealth={stealth} onToggleStealth={toggleStealth} />}

      {!entered && overlay === 'none' && <OnboardingScreen onCreate={() => setOverlay('create')} onImport={() => setOverlay('import')} />}
      {overlay === 'create' && <CreateWalletFlow mode="create" onClose={() => setOverlay('none')} onDone={done} />}
      {overlay === 'import' && <ImportWalletFlow onClose={() => setOverlay('none')} onPin={() => setOverlay('importPin')} />}
      {overlay === 'importPin' && <CreateWalletFlow mode="import" initialStep={4} onClose={() => setOverlay('import')} onDone={done} />}

      {entered && <BottomNav active={tab} onGo={go} />}
      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
