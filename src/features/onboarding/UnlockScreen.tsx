import { useState } from 'react';
import { Mascot } from '../../components/Mascot';

export function UnlockScreen({ onUnlock, onReset }: { onUnlock: (pin: string) => Promise<void>; onReset: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const key = async (k: string) => {
    if (busy) return;
    const next = k === 'b' ? pin.slice(0, -1) : (pin.length < 6 ? pin + k : pin);
    setPin(next);
    setError('');
    if (next.length !== 6) return;
    setBusy(true);
    try { await onUnlock(next); }
    catch { setError('PIN incorreto ou cofre corrompido. Tente de novo.'); setPin(''); }
    finally { setBusy(false); }
  };

  return (
    <div className="full" id="unlock" aria-label="Desbloquear cofre">
      <div className="key-visual">
        <div className="hero-stage">
          <div className="magic-ring"></div>
          <div className="magic-ring-inner"></div>
          <div className="mas-hero"><Mascot mood="guard" /></div>
        </div>
        <div className="brand-lockup">
          <div className="jp-kicker">✦ COFRE BLOQUEADO ✦</div>
          <div className="fx-word w-kawaii" style={{ fontSize: 26 }}><span className="stroke" aria-hidden="true">BEM-VINDA DE VOLTA</span><span className="fill">BEM-VINDA DE VOLTA</span></div>
        </div>
      </div>
      <div className="start-actions" style={{ maxWidth: 360 }}>
        <h1 style={{ fontSize: 22 }}>Digite seu PIN</h1>
        <p className="sub">6 dígitos para abrir o cofre neste aparelho.</p>
        <div className="dots" id="unlockDots">{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < pin.length ? 'f' : ''}></i>)}</div>
        <div className="pad" id="unlockPad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'b'].map((k, i) => k === null
            ? <span key={i}></span>
            : <button key={i} disabled={busy} onClick={() => key(String(k))}>{k === 'b' ? '⌫' : k}</button>)}
        </div>
        <p className="sub" id="unlockError" role="status" aria-live="polite" style={{ minHeight: 18, color: error ? '#d12f67' : 'var(--ink-soft)' }}>{busy ? 'Verificando…' : error}</p>
        <button className="link2" onClick={onReset}>Esqueci o PIN — recomeçar</button>
      </div>
    </div>
  );
}
