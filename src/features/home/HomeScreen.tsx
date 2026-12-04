import { useMemo, useState } from 'react';
import { fmtBRL, fmtQty, type Coin } from '../../js/core/wallet-core';
import { activities, coins } from '../../data/coins';
import { Mascot } from '../../components/Mascot';

type TabId = 'home' | 'receive' | 'send' | 'act' | 'prot';

const quotes = [
  'Mochi-chan: Cofre sincronizado! Seus cristais estão protegidos ♡',
  'Mochi-chan: Dica: segure o selo mágico para assinar sem erros!',
  'Mochi-chan: Nenhuma chave privada sai deste aparelho. Pode confiar ♡',
  'Mochi-chan: O mercado está agitado hoje! Que tal conferir seus ativos?',
];

function CoinIcon({ coin }: { coin: Coin }) {
  return <div className="coin" style={{ background: `linear-gradient(145deg,${coin.color},${coin.color}bb)`, ['--c' as any]: coin.color }}>{coin.icon}</div>;
}

export function HomeScreen({ onGo, stealth = false, onToggleStealth }: { onGo: (id: TabId) => void; stealth?: boolean; onToggleStealth?: () => void }) {
  const [qIdx, setQIdx] = useState(0);
  const [mood, setMood] = useState<'happy' | 'wow'>('happy');
  const total = useMemo(() => coins.reduce((acc, c) => acc + c.balance * c.priceBRL, 0), []);
  const delta = total - total / 1.0342;

  function nextQuote() {
    setQIdx((i) => (i + 1) % quotes.length);
    setMood('wow');
    window.setTimeout(() => setMood('happy'), 1200);
  }

  return (
    <section className="screen on" id="home">
      <div className="top">
        <div className="mas-wrap" id="masBtn" role="button" tabIndex={0} aria-label="Conversar com Mochi-chan. Lv.12" title="Toque na Mochi-chan!" onClick={nextQuote} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQuote(); } }}>
          <Mascot mood={mood} />
          <span className="mas-badge">Lv.12</span>
        </div>
        <div>
          <h1>Olá, Sakura</h1>
          <div className="sub">Cofre Astral Principal</div>
        </div>
        <div className="pill"><i className="dot"></i>11 redes</div>
      </div>

      <div className="bubble" id="bubble" role="button" tabIndex={0} aria-label={`Próxima dica da Mochi-chan: ${quotes[qIdx]} Dica`} onClick={nextQuote} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQuote(); } }}>
        <span id="btxt" aria-live="polite">{quotes[qIdx]}</span>
        <span className="bubble-tag">Dica</span>
      </div>

      <div className="hero" id="holoCard">
        <div className="holo-sheen"></div>
        <div className="hero-top">
          <span className="lbl">Patrimônio Total</span>
          <span className="rank-badge">★ GUARDIÃ S+</span>
        </div>
        <div className="bal-row">
          <div className="bal"><small>R$</small><span id="bal">{stealth ? '•••••' : fmtBRL(total)}</span></div>
          <button className="eye-btn" id="hideBal" aria-label={stealth ? 'Mostrar saldo' : 'Ocultar saldo'} aria-pressed={stealth} onClick={() => onToggleStealth?.()}>
            <svg className="ic"><use href={stealth ? '#i-eye-off' : '#i-eye'} /></svg>
          </button>
        </div>
        <div className="chg-row">
          <span className="chg">▲ 3,42% hoje · +R$ {fmtBRL(delta)}</span>
          <span className="xp-pill">+240 XP</span>
        </div>
        <svg className="spark" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sg" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ff8cc6" stopOpacity=".48" />
              <stop offset="1" stopColor="#ff8cc6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 34C25 28 40 36 62 26S100 12 128 22 170 36 198 18 250 5 294 9V44H0Z" fill="url(#sg)" />
          <path d="M0 34C25 28 40 36 62 26S100 12 128 22 170 36 198 18 250 5 294 9" fill="none" stroke="#ffc2e2" strokeWidth="3" strokeLinecap="round" />
          <circle cx="294" cy="9" r="4.2" fill="#fff" stroke="#ff5ca8" strokeWidth="2.5" />
        </svg>
      </div>

      <div className="quick">
        <button className="q card" data-go="send" onClick={() => onGo('send')}><i><svg className="ic"><use href="#i-send" /></svg></i>Enviar</button>
        <button className="q card" data-go="receive" onClick={() => onGo('receive')}><i><svg className="ic"><use href="#i-recv" /></svg></i>Receber</button>
        <button className="q card" data-go="prot" onClick={() => onGo('prot')}><i><svg className="ic"><use href="#i-shield" /></svg></i>Segurança</button>
      </div>

      <h2>Meus ativos <small>11 redes</small></h2>
      <div id="assets">
        {coins.map((c, idx) => {
          const brl = c.balance * c.priceBRL;
          const neg = c.change.startsWith('-');
          return (
            <div key={idx} className="row card" role="button" tabIndex={0} onClick={() => onGo('send')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onGo('send'); } }}>
              <span className="sr-only">Enviar </span>
              <CoinIcon coin={c} />
              <div>
                <div className="n">{c.name} <span className="net-tag">{c.network}</span></div>
                <div className="s">{fmtQty(c.balance)} {c.symbol}</div>
              </div>
              <div className="r">
                <b className="bal-val">{stealth ? 'R$ •••••' : `R$ ${fmtBRL(brl)}`}</b>
                <span className={neg ? 'dn' : 'up'}>{neg ? '▼' : '▲'} {c.change.replace(/[+-]/, '')}%</span>
              </div>
            </div>
          );
        })}
      </div>

      <h2>Histórico recente <small data-go="act" role="button" tabIndex={0} onClick={() => onGo('act')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onGo('act'); } }}>Ver tudo →</small></h2>
      <div id="recent">
        {activities.map((a, i) => (
          <div key={i} className="row card">
            <CoinIcon coin={a.coin} />
            <div>
              <div className="n">{a.title}</div>
              <div className="s">{a.coin.network} · {a.when}</div>
              <span className={`st ${a.status.includes('Confirmando') ? 'wt' : 'ok'}`}>{a.status}</span>
            </div>
            <div className="r"><b className={a.value.startsWith('+') ? 'up' : ''}>{a.value}</b></div>
          </div>
        ))}
      </div>
    </section>
  );
}
