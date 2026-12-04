import { useEffect, useMemo, useState } from 'react';
import { normalizeBip39Words } from '../../js/core/wallet-core';
import { BIP39_WORDS } from '../../data/bip39-words';
import { coins } from '../../data/coins';
import { CoinIcon } from '../../components/CoinIcon';
import { Mascot } from '../../components/Mascot';

const WM = new Map(BIP39_WORDS.map((w, i) => [w, i]));
const DEMO: Record<number, string> = {
  24: 'vessel spend analyst congress art double gain race episode pool spatial report chimney yard elite squeeze shoe flower draw off pottery kite awful summer',
  12: 'ozone drill grab fiber curtain grace pudding thank cruise elder eight picnic',
};

async function bip39Valid(ws: string[]): Promise<boolean | null> {
  if (!(window.crypto && crypto.subtle)) return null;
  const bits = ws.map(w => WM.get(w)!.toString(2).padStart(11, '0')).join('');
  const cs = ws.length / 3;
  const ent = bits.slice(0, bits.length - cs), chk = bits.slice(bits.length - cs);
  const bytes = new Uint8Array(ent.length / 8);
  for (let k = 0; k < bytes.length; k++) bytes[k] = parseInt(ent.slice(k * 8, k * 8 + 8), 2);
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return h[0].toString(2).padStart(8, '0').slice(0, cs) === chk;
}

export function ImportWalletFlow({ onClose, onPin }: { onClose: () => void; onPin: () => void }) {
  const [len, setLen] = useState(24);
  const [words, setWords] = useState<string[]>(Array(24).fill(''));
  const [active, setActive] = useState(0);
  const [input, setInput] = useState('');
  const [hidden, setHidden] = useState(false);
  const [step, setStep] = useState(0); // 0 words, 1 confirm addresses
  const [msg, setMsg] = useState<{ t: string; bad?: boolean; ok?: boolean }>({ t: '' });
  const [ok, setOk] = useState(false);
  const [checkId, setCheckId] = useState(0);

  const filled = words.slice(0, len).filter(Boolean).length;
  const suggestions = useMemo(() => {
    const v = input.toLowerCase().replace(/[^a-z]/g, '');
    if (!v) return [];
    return BIP39_WORDS.filter(w => w.startsWith(v)).slice(0, 4);
  }, [input]);

  useEffect(() => { check(); }, [words, len]); // eslint-disable-line

  async function check() {
    const my = checkId + 1; setCheckId(my);
    const ws = words.slice(0, len);
    const badIdx = ws.findIndex(w => w && !WM.has(w));
    setOk(false);
    if (badIdx >= 0) { setMsg({ t: `"${ws[badIdx]}" (nº ${badIdx + 1}) não está na lista.`, bad: true }); return; }
    if (ws.filter(Boolean).length < len) { setMsg({ t: '' }); return; }
    const valid = await bip39Valid(ws);
    if (my !== checkId + 1) return; // stale
    // Fail closed: without WebCrypto we cannot verify the BIP39 checksum, so importing must be blocked.
    if (valid === null) { setOk(false); setMsg({ t: 'Não foi possível verificar o checksum neste ambiente. Use HTTPS/navegador com WebCrypto.', bad: true }); return; }
    if (valid) { setOk(true); setMsg({ t: 'Frase válida ✓ o checksum confere', ok: true }); }
    else { setMsg({ t: 'As palavras existem, mas a frase não fecha (checksum). Confira a ordem.', bad: true }); }
  }

  function select(k: number) { setActive(k); setInput(words[k] || ''); }
  function advance() { let nx = words.findIndex((x, k) => k > active && k < len && !(x && WM.has(x))); if (nx < 0) nx = words.findIndex((x, k) => k < len && !(x && WM.has(x))); setActive(nx >= 0 ? nx : len - 1); }
  function accept(w: string) { const nw = [...words]; nw[active] = w; setWords(nw); setInput(''); advance(); setMsg({ t: '' }); }
  function commit() {
    const v = input.toLowerCase().replace(/[^a-z]/g, '');
    if (!v) return;
    if (WM.has(v)) return accept(v);
    const m = BIP39_WORDS.filter(w => w.startsWith(v));
    if (m.length === 1) return accept(m[0]);
    setMsg({ t: m.length ? 'Escolha uma sugestão ou complete a palavra' : 'Essa palavra não está na lista', bad: true });
  }
  function fill(parts: string[]) {
    if (!parts.length) return;
    const p = parts.slice(0, 24);
    let nlen = len;
    if (p.length === 12 || p.length === 24) { nlen = p.length; setLen(nlen); }
    const nw = Array(24).fill('');
    for (let i = 0; i < p.length && i < nlen; i++) nw[i] = p[i];
    setWords(nw); setActive(Math.min(p.length, nlen - 1)); setInput(''); setMsg({ t: '' });
  }

  return (
    <div className="imp-screen on" id="impScreen" aria-label="Importar cofre">
      <div className="wz-top">
        <button className="back-btn" id="impBack" aria-label="Voltar" onClick={() => { if (step === 1) { setStep(0); return; } onClose(); }}><svg className="ic"><use href="#i-back"/></svg></button>
        <div className="pips" id="ipips">{Array.from({ length: 4 }, (_, k) => <i key={k} className={k < step ? 'done' : k === step ? 'cur' : ''}></i>)}</div>
        <span className="pip-n">{step + 1}/4</span>
      </div>
      <div className="wz-stage">
        {step === 0 && <section className="iz on" id="i0">
          <div className="w-head"><div className="wz-mas sm"><Mascot mood="curious" /></div><div><h1>Reúna seus fragmentos</h1><p id="iSay">Digite as palavras. Eu ajudo a completar ✦</p></div></div>
          <div className="i-bar">
            <div className="seg2" id="iLen" role="group" aria-label="Tamanho da frase">
              <button className={len === 24 ? 'on' : ''} onClick={() => { setLen(24); }}>24 palavras</button>
              <button className={len === 12 ? 'on' : ''} onClick={() => { setLen(12); }}>12</button>
            </div>
            <button className="pill-b" onClick={async () => { try { fill(normalizeBip39Words(await navigator.clipboard.readText())); } catch { setMsg({ t: 'Toque no campo e use "Colar" do teclado', bad: true }); } }}>📋 Colar tudo</button>
            <button className="pill-b ic-b" onClick={() => setHidden(h => !h)}>{hidden ? '🙈' : '👁️'}</button>
          </div>
          <div className="slots" id="slots" role="list">
            {Array.from({ length: len }, (_, k) => {
              const w = words[k]; const valid = !!w && WM.has(w);
              const shown = w ? (valid && hidden ? '••••' : w) : '';
              return <button key={k} className={`sl ${w ? (valid ? 'f' : 'x') : ''} ${k === active ? 'a' : ''}`} onClick={() => select(k)} role="listitem"><span>{k + 1}</span>{shown}</button>;
            })}
          </div>
          <div className="i-status"><div className="prog"><i style={{ width: `${(filled / len) * 100}%` }}></i></div><span>{filled}/{len}</span><button className="mini-link" onClick={() => fill(DEMO[len].split(' '))}>🧪 teste</button></div>
          <div className={`i-msg ${msg.bad ? 'bad' : msg.ok ? 'ok' : ''}`} aria-live="polite">{msg.t}</div>
          <div className="i-dock">
            <div className="sugg" id="sugg">
              {input ? (suggestions.length ? suggestions.map(w => <button key={w} onClick={() => accept(w)}><b>{input.toLowerCase()}</b>{w.slice(input.toLowerCase().length)}</button>) : <span className="hint bad">Nenhuma palavra começa assim</span>) : <span className="hint">Comece a digitar. Eu completo ✦</span>}
            </div>
            <div className="i-input" id="iBox"><span>{active + 1}</span><input value={input} onChange={(e) => setInput(e.target.value.toLowerCase().replace(/[^a-z]/g, ''))}
              onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter' || (e.key === 'Tab' && input)) { e.preventDefault(); if (!input && e.key === 'Enter' && ok) setStep(1); else commit(); } else if (e.key === 'Backspace' && !input) { e.preventDefault(); if (active > 0) select(active - 1); } }}
              onPaste={(e) => { const p = normalizeBip39Words((e.clipboardData || (window as any).clipboardData).getData('text')); if (p.length > 1) { e.preventDefault(); fill(p); } }}
              type="text" inputMode="text" enterKeyHint="next" spellCheck={false} autoComplete="off" autoCapitalize="none" autoCorrect="off" placeholder={`palavra nº ${active + 1}`} />
              <button onClick={() => { if (input) setInput(''); else if (active > 0) select(active - 1); }}>⌫</button></div>
            <button className="btn pri" disabled={!ok} onClick={() => ok && setStep(1)}>Continuar ✦</button>
          </div>
        </section>}

        {step === 1 && <section className="iz on" id="i1">
          <div className="wz-mas"><Mascot mood="happy" /></div>
          <h1>Reconhece estes endereços?</h1>
          <p>Derivamos seu cofre aqui no aparelho. Confira se são os mesmos de antes.</p>
          <div className="addrs" id="iAddrs">{[0,1,2,3].map(k => { const c = coins[k]; return <div key={k} className="arow"><CoinIcon coin={c} /><div><b>{c.name}</b><span>{c.address.slice(0,8)}…{c.address.slice(-6)}</span></div></div>; })}</div>
          <div className="note">Exemplo ilustrativo: no app real, estes endereços vêm do núcleo criptográfico, nunca da rede.</div>
          <div className="i-cta"><button className="btn pri" onClick={onPin}>Sim, são os meus ✓</button><button className="link2" onClick={() => setStep(0)}>Não reconheço</button></div>
        </section>}
      </div>
    </div>
  );
}
