import { useState } from 'react';
import { Mascot } from '../../components/Mascot';

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <div className={`tg ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} tabIndex={0}
      onClick={onChange} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(); } }} />
  );
}

export function ProtectionScreen({ stealth, onToggleStealth }: { stealth: boolean; onToggleStealth: () => void }) {
  const [bio, setBio] = useState(true);
  const [lock, setLock] = useState(true);
  return (
    <section className="screen on" id="prot">
      <h1 style={{ marginTop: 8 }}>Segurança</h1>
      <div className="sub">Suas chaves privadas nunca deixam este dispositivo</div>
      <div className="card prot">
        <div className="mas-shield"><Mascot mood="guard" /></div>
        <div style={{ fontFamily: "'Fredoka',sans-serif", fontSize: 18, marginTop: 6 }}>Cofre Blindado por Hardware</div>
        <span className="lvl">🛡️ Nível detectado: StrongBox</span>
        <div className="sub" style={{ marginTop: 10, fontSize: 12 }}>Exemplo ilustrativo. O app mostrará o nível real de proteção do seu aparelho.</div>
      </div>
      <div className="set card"><div>Frase de recuperação<span>12/24 palavras seladas offline</span></div><b style={{ marginLeft: 'auto', color: 'var(--mint)' }}>✓</b></div>
      <div className="set card"><div>Biometria mágica<span>Exigida para abrir e assinar</span></div><Toggle on={bio} onChange={() => setBio(v => !v)} label="Biometria mágica" /></div>
      <div className="set card"><div>Bloqueio automático<span>Ativa escudo após 1 min</span></div><Toggle on={lock} onChange={() => setLock(v => !v)} label="Bloqueio automático" /></div>
      <div className="set card"><div>Modo furtivo<span>Oculta saldos na tela inicial</span></div><Toggle on={stealth} onChange={onToggleStealth} label="Modo furtivo" /></div>
    </section>
  );
}
