import { useEffect, useState } from 'react';
import { IconSprite } from './components/IconSprite';
import { Mascot } from './components/Mascot';
import { BottomNav } from './features/shell/BottomNav';
import { HomeScreen } from './features/home/HomeScreen';
import { ReceiveScreen } from './features/receive/ReceiveScreen';
import { SendScreen } from './features/send/SendScreen';
import { ActivityScreen } from './features/activity/ActivityScreen';
import { ProtectionScreen } from './features/protection/ProtectionScreen';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { CreateWalletFlow } from './features/onboarding/CreateWalletFlow';
import { ImportWalletFlow } from './features/onboarding/ImportWalletFlow';
import { UnlockScreen } from './features/onboarding/UnlockScreen';
import { clearVault, hasVault, saveVault, unlockVault } from './js/core/vault';

type TabId = 'home' | 'receive' | 'send' | 'act' | 'prot';
const TABS: TabId[] = ['home', 'receive', 'send', 'act', 'prot'];

const RAIL_TIPS: Record<TabId, string> = {
  home: 'Seu cofre está em ordem. Toque nos ativos para ver detalhes.',
  receive: 'Compartilhe o endereço da rede certa. Um selo errado pode perder fundos.',
  send: 'Revise rede, endereço e taxa antes de segurar para assinar.',
  act: 'Cada movimento fica registrado aqui, com status e confirmações.',
  prot: 'Segurança em camadas: frase, biometria e bloqueio automático.',
};

function tabFromHash(hash: string): TabId {
  const h = hash.replace('#', '') as TabId;
  return TABS.includes(h) ? h : 'home';
}

export function App() {
  const [tab, setTab] = useState<TabId>(() => tabFromHash(location.hash));
  const [stealth, setStealth] = useState(false);
  const [entered, setEntered] = useState(false);
  const [locked, setLocked] = useState(() => hasVault());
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
  const done = (msg: string, pin?: string) => {
    setEntered(true); setOverlay('none'); setLocked(false); setToast(msg);
    window.setTimeout(() => setToast(''), 1900);
    if (pin) void saveVault(pin, { alias: 'Cofre Astral Principal', createdAt: Date.now(), stealthDefault: false }).catch(() => setToast('Cofre desbloqueado, mas não foi possível salvar localmente.'));
  };
  const unlock = async (pin: string) => {
    await unlockVault(pin);
    setEntered(true); setLocked(false); setToast('Cofre desbloqueado ✦');
    window.setTimeout(() => setToast(''), 1900);
  };
  const resetVault = () => { clearVault(); setLocked(false); setEntered(false); setToast('Cofre local removido'); window.setTimeout(() => setToast(''), 1900); };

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

      {!entered && overlay === 'none' && (locked
        ? <UnlockScreen onUnlock={unlock} onReset={resetVault} />
        : <OnboardingScreen onCreate={() => setOverlay('create')} onImport={() => setOverlay('import')} />)}
      {overlay === 'create' && <CreateWalletFlow mode="create" onClose={() => setOverlay('none')} onDone={done} />}
      {overlay === 'import' && <ImportWalletFlow onClose={() => setOverlay('none')} onPin={() => setOverlay('importPin')} />}
      {overlay === 'importPin' && <CreateWalletFlow mode="import" initialStep={4} onClose={() => setOverlay('import')} onDone={done} />}

      {entered && <>
        <header className="desk-brand" aria-hidden="true">
          <div className="desk-brand-mascot"><Mascot mood="guard" /></div>
          <div className="desk-brand-name">Cofre Astral</div>
          <div className="desk-brand-sub">Guardiã S+</div>
        </header>
        <aside className="desk-rail" aria-label="Painel de contexto do cofre">
          <div className="rail-card rail-mochi">
            <div className="rail-mochi-face"><Mascot mood={tab === 'send' ? 'guard' : 'happy'} /></div>
            <div>
              <div className="rail-kicker">Mochi Guardiã</div>
              <div className="rail-tip">{RAIL_TIPS[tab]}</div>
            </div>
          </div>
          <div className="rail-card rail-status">
            <div className="rail-kicker">Estado do cofre</div>
            <div className="rail-status-line"><i className={stealth ? 'dot off' : 'dot'}></i>{stealth ? 'Modo furtivo ativo' : 'Saldos visíveis'}</div>
            <div className="rail-status-line"><i className="dot"></i>11 redes conectadas</div>
            <div className="rail-status-line"><i className="dot"></i>Chaves neste dispositivo</div>
          </div>
          <div className="rail-card rail-note">
            <span aria-hidden="true">✦</span> Cada ação é revisada antes de acontecer. Você sempre tem a última palavra.
          </div>
        </aside>
      </>}
      {entered && <BottomNav active={tab} onGo={go} />}
      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
