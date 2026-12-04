import { useEffect, useMemo, useRef, useState } from 'react';
import { calcSendState, fmtBRL, fmtQty, validateAddressForNetwork } from '../../js/core/wallet-core';
import { coins } from '../../data/coins';
import { CoinIcon } from '../../components/CoinIcon';
import { Mascot } from '../../components/Mascot';

type Speed = { mult: number; time: string; label: string };
const speeds: Speed[] = [
  { mult: 0.7, time: '~25 min', label: '🐢 Lento' },
  { mult: 1, time: '~10 min', label: '✨ Padrão' },
  { mult: 1.6, time: '~2 min', label: '⚡ Turbo' },
];

export function SendScreen() {
  const [idx, setIdx] = useState(0);
  const [qty, setQty] = useState('');
  const [dest, setDest] = useState('');
  const [spd, setSpd] = useState(1);
  const [sheet, setSheet] = useState(false);
  const [done, setDone] = useState(false);
  const [toast, setToast] = useState('');
  const [holdProg, setHoldProg] = useState(0);
  const [holding, setHolding] = useState(false);
  const [signing, setSigning] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const progRef = useRef(0);

  const c = coins[idx];
  useEffect(() => {
    setDest(c.address);
    setQty((c.balance * 0.35).toFixed(4).replace('.', ','));
  }, [idx]);

  const s = useMemo(() => calcSendState({ qtyRaw: qty, coin: c, spdMult: spd }), [qty, c, spd]);
  const addrOk = validateAddressForNetwork(dest, c.symbol || c.network);
  const canReview = s.raw > 0 && !s.short && addrOk;
  const showToast = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 1900); };

  const setPct = (p: number, max: boolean) => {
    let v = c.balance * p;
    if (max) v = Math.max(0, v - c.fee * spd);
    setQty(v.toFixed(4).replace('.', ','));
  };

  const stopHold = () => {
    if (holdTimer.current) { window.clearInterval(holdTimer.current); holdTimer.current = null; }
    setHolding(false);
    if (progRef.current < 100) { progRef.current = 0; setHoldProg(0); }
  };

  const startHold = (e: React.PointerEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (signing) return;
    if (holdTimer.current) window.clearInterval(holdTimer.current);
    progRef.current = 0; setHoldProg(0); setHolding(true);
    holdTimer.current = window.setInterval(() => {
      progRef.current += 2.5;
      setHoldProg(progRef.current);
      if (progRef.current >= 100) {
        if (holdTimer.current) window.clearInterval(holdTimer.current);
        holdTimer.current = null;
        progRef.current = 0; setHoldProg(0); setHolding(false); setSigning(true);
        window.setTimeout(() => { setSigning(false); setSheet(false); setDone(true); }, 900);
      }
    }, 30);
  };

  useEffect(() => () => { if (holdTimer.current) window.clearInterval(holdTimer.current); }, []);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSheet(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sheet]);

  const ad = dest.trim();
  const maskedDest = ad.length <= 14 ? ad : <>{ad.slice(0, 6)}<u>{ad.slice(6, -6)}</u>{ad.slice(-6)}</>;

  return (
    <section className="screen on" id="send">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
        <div><h1>Enviar</h1><div className="sub">Escolha o ativo e a rede de envio</div></div>
        <div style={{ width: 50, height: 50 }}><Mascot mood="curious" /></div>
      </div>
      <div className="chips-wrap"><div className="chips" id="schips" role="tablist" aria-label="Moedas disponíveis para envio">
        {coins.map((coin, i) => (
          <button key={coin.symbol} className={`chip ${i === idx ? 'on' : ''}`} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)}>
            <CoinIcon coin={coin} />{coin.symbol}
          </button>
        ))}
      </div></div>
      <div className="amt-wrap">
        <div className="amt" id="amt">{qty || '0'}</div>
        <div className="sub" id="amtf" style={{ color: s.short ? '#d12f67' : undefined }}>
          {s.short ? `Saldo insuficiente · disp. ${fmtQty(s.disp)} ${s.sym}` : `≈ R$ ${fmtBRL(s.brl)} · disp. ${fmtQty(s.disp)} ${s.sym}`}
        </div>
        <div className="pct-row">
          <button className="pct" onClick={() => setPct(0.25, false)}>25%</button>
          <button className="pct" onClick={() => setPct(0.5, false)}>50%</button>
          <button className="pct" onClick={() => setPct(0.75, false)}>75%</button>
          <button className="pct" onClick={() => setPct(1, true)}>MAX ★</button>
        </div>
      </div>
      <div className="field card">
        <label htmlFor="dest"><span>Endereço de destino</span><span id="destOk" style={{ color: addrOk ? 'var(--accent)' : '#d12f67' }}>{addrOk ? 'Válido ✓' : 'Endereço inválido'}</span></label>
        <input id="dest" value={dest} onChange={(e) => setDest(e.target.value)} />
      </div>
      <div className="field card">
        <label htmlFor="qty"><span>Quantidade</span><span id="symLbl">{c.symbol}</span></label>
        <input id="qty" value={qty} inputMode="decimal" onChange={(e) => setQty(e.target.value)} />
      </div>
      <div className="speed-grid" id="speeds">
        {speeds.map((sp) => (
          <button key={sp.mult} className={`spd ${spd === sp.mult ? 'on' : ''}`} onClick={() => setSpd(sp.mult)}>
            {sp.label}<b>R$ {fmtBRL(c.fee * sp.mult * c.priceBRL)}</b><em>{sp.time}</em>
          </button>
        ))}
      </div>
      <div className="btns"><button className="btn pri" id="review" disabled={!canReview} onClick={() => setSheet(true)}>Revisar envio ✦</button></div>

      <aside className="send-summary card" aria-label="Resumo do envio">
        <div className="rail-kicker">Resumo do envio</div>
        <div className="kv"><span>Ativo</span><b>{c.symbol}</b></div>
        <div className="kv"><span>Rede</span><b>{c.network}</b></div>
        <div className="kv"><span>Quantidade</span><b>{qty || '0'} {c.symbol}</b></div>
        <div className="kv"><span>Valor estimado</span><b>R$ {fmtBRL(s.brl)}</b></div>
        <div className="kv"><span>Taxa</span><b>R$ {fmtBRL(c.fee * spd * c.priceBRL)}</b></div>
        <div className="kv"><span>Endereço</span><b style={{ wordBreak: 'break-all', maxWidth: 220 }}>{addrOk ? 'Válido ✓' : 'Inválido'}</b></div>
        <div className="send-summary-note">✦ Confira os dados antes de segurar para assinar.</div>
      </aside>

      <div className={`veil ${sheet ? 'on' : ''}`} id="veil" onClick={() => setSheet(false)}></div>
      <div className={`sheet ${sheet ? 'on' : ''}`} id="sheet" role="dialog" aria-modal="true" aria-label="Confirmar transação">
        <div className="grab"></div>
        <h1 style={{ fontSize: 21, marginBottom: 6 }}>Selar Transação ✦</h1>
        <div className="kv"><span>Rede</span><b>{c.network}</b></div>
        <div className="kv"><span>Ativo</span><b>{c.symbol}</b></div>
        <div className="kv"><span>Destino</span><b style={{ wordBreak: 'break-all', maxWidth: 210 }}>{maskedDest}</b></div>
        <div className="kv"><span>Valor</span><b>{fmtQty(s.raw)} {c.symbol}</b></div>
        <div className="kv"><span>Taxa de rede</span><b>{fmtQty(s.fee)} {c.symbol}</b></div>
        <div className="kv" style={{ border: 0 }}><span>Total estimado</span><b style={{ color: 'var(--accent)' }}>R$ {fmtBRL((s.raw + s.fee) * c.priceBRL)}</b></div>
        <div className="btns">
          <button className="btn sec" onClick={() => setSheet(false)}>Voltar</button>
          <button className="btn hold-btn" onPointerDown={startHold} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startHold(e as any); }}
            onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stopHold(); }}>
            <div className="hold-fill" style={{ width: `${holdProg}%` }}></div>
            <span className="hold-txt">{signing ? 'Verificando biometria…' : holding ? 'Canalizando assinatura...' : 'Segure para Assinar ✦'}</span>
          </button>
        </div>
      </div>

      <div className={`full ${done ? '' : 'off'}`} id="done" style={{ zIndex: 32 }}>
        <div className="key-visual">
          <div className="hero-stage" style={{ width: 168, height: 168 }}>
            <div className="magic-ring-inner"></div>
            <div className="mas-hero" style={{ width: 146, height: 146 }}><Mascot mood="wow" /></div>
          </div>
          <div className="brand-lockup" style={{ marginTop: -8 }}>
            <span className="jp-kicker">✦ MOCHI-CHAN WALLET ✦</span>
            <div className="fx-word w-kawaii" style={{ fontSize: 36 }}>
              <span className="stroke" aria-hidden="true">ENVIADO!</span>
              <span className="fill">ENVIADO!</span>
            </div>
          </div>
        </div>
        <div className="lore-card"><div className="lore-desc">Sua transação foi assinada localmente com sucesso e já está viajando pela rede!</div></div>
        <div className="start-actions"><button className="btn pri" onClick={() => { setDone(false); setSheet(false); }}>Fechar ✦</button></div>
      </div>
      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </section>
  );
}
