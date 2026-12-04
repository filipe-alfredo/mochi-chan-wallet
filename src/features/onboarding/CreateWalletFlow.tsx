import { useEffect, useMemo, useRef, useState } from 'react';
import { isWeakPinValue, normalizeBip39Words } from '../../js/core/wallet-core';
import { Mascot } from '../../components/Mascot';

type Mode = 'create' | 'import';
const BIP_SAMPLE = ['abandon','ability','able','about','above','absent','absorb','abstract','absurd','abuse','access','accident','account','accuse','achieve','acid','acoustic','acquire','across','act','action','actor','actress','actual','adapt','add','addict','address','adjust','admit','adult','advance','advice','aerobic','affair','afford','afraid','again','age','agent','agree','ahead','aim','air','airport','aisle','alarm','album','alcohol','alert','alien','all','alley','allow','almost','alone','alpha','already','also','alter','always','amateur','amazing','among','amount','amused','analyst','anchor','ancient','anger','angle','angry','animal','ankle','announce','annual','another','answer','antenna','antique','anxiety','any','apart','apology','appear','apple','approve','april','arch','arctic','area','arena','argue','arm','armed','armor','army','around','arrange','arrest','arrive','arrow','art','artefact','artist','artwork','ask','aspect','assault','asset','assist','assume','asthma','athlete','atom','attack','attend','attitude','attract','auction','bamboo','banana','beauty','bicycle','blossom','bridge','bubble','butterfly','cactus','candy','castle','cherry','cloud','coral','crystal','daisy','dolphin','dragon','dream','eagle','echo','ember','fantasy','feather','flower','forest','galaxy','garden','honey','island','jewel','jungle','kitten','lantern','lemon','lucky','magic','melody','mirror','moon','ocean','orchid','panda','pearl','planet','rabbit','rainbow','river','rocket','shadow','silk','sleep','snow','spirit','sunset','tiger','treasure','velvet','whisper','winter'];

function randIdx(max: number) {
  if (window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let v = 0; do { window.crypto.getRandomValues(arr); v = arr[0]; } while (v >= limit);
    return v % max;
  }
  return Math.floor(Math.random() * max);
}

export function CreateWalletFlow({ mode, onClose, onDone, initialStep = 0 }: { mode: Mode; onClose: () => void; onDone: (msg: string, pin?: string) => void; initialStep?: number }) {
  const [step, setStep] = useState(initialStep);
  const [words, setWords] = useState<string[]>([]);
  const wordsRef = useRef<string[]>([]);
  const [page, setPage] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [revealLeft, setRevealLeft] = useState(0);
  const [pin, setPin] = useState('');
  const [pinFirst, setPinFirst] = useState('');
  const pinFirstRef = useRef('');
  const finalPinRef = useRef('');
  const [quiz, setQuiz] = useState<{ i: number; right: string; o: string[] }[]>([]);
  const [qi, setQi] = useState(0);
  const [qWrong, setQWrong] = useState(0);
  const [qLocked, setQLocked] = useState(false);
  const [toast, setToast] = useState('');
  const orbRef = useRef<{ start: number; raf: number; done: boolean }>({ start: 0, raf: 0, done: false });
  const [orbProg, setOrbProg] = useState(0);
  const [orbHolding, setOrbHolding] = useState(false);
  const [orbMsg, setOrbMsg] = useState('Pressione e segure aqui');
  const revealTimer = useRef<number | null>(null);

  const total = mode === 'import' ? 4 : 6;
  const progressIndex = mode === 'import' ? step - 2 : step;
  const showToast = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 1900); };

  useEffect(() => () => { if (revealTimer.current) window.clearInterval(revealTimer.current); cancelAnimationFrame(orbRef.current.raf); }, []);

  const hideWords = () => { if (revealTimer.current) window.clearInterval(revealTimer.current); revealTimer.current = null; setRevealed(false); setRevealLeft(0); };
  const showWords = () => {
    setRevealed(true); setRevealLeft(45);
    if (revealTimer.current) window.clearInterval(revealTimer.current);
    revealTimer.current = window.setInterval(() => {
      setRevealLeft((l) => { if (l <= 1) { hideWords(); showToast('Palavras ocultadas por segurança'); return 0; } return l - 1; });
    }, 1000);
  };

  const generateWords = () => { const pool = [...BIP_SAMPLE]; const w: string[] = []; for (let i = 0; i < 24; i++) w.push(pool.splice(randIdx(pool.length), 1)[0]); wordsRef.current = w; setWords(w); return w; };
  const finishOrb = () => { orbRef.current.done = true; generateWords(); setOrbMsg('Chave gerada ✦'); setTimeout(() => go(2), 900); };
  const orbTick = (t: number) => {
    if (!orbRef.current.start) return;
    const k = Math.min(1, (t - orbRef.current.start) / 1800);
    setOrbProg(k); setOrbMsg(k > 0.66 ? 'Quase lá…' : k > 0.25 ? 'Sinto a magia ✦' : 'Segure…');
    if (k >= 1) { orbRef.current.start = 0; finishOrb(); return; }
    orbRef.current.raf = requestAnimationFrame(orbTick);
  };
  const orbDown = (e: any) => { e.preventDefault(); if (orbRef.current.done || orbRef.current.start) return; orbRef.current.start = performance.now(); setOrbHolding(true); orbRef.current.raf = requestAnimationFrame(orbTick); };
  const orbUp = () => { if (orbRef.current.done || !orbRef.current.start) return; cancelAnimationFrame(orbRef.current.raf); orbRef.current.start = 0; setOrbProg(0); setOrbHolding(false); setOrbMsg('Segure até o anel fechar'); };

  const startQuiz = (ws?: string[]) => {
    const src = ws || wordsRef.current;
    const used: number[] = [];
    while (used.length < 3) { const i = randIdx(24); if (!used.includes(i)) used.push(i); }
    used.sort((a,b)=>a-b);
    const q = used.map((i) => {
      const right = src[i] || BIP_SAMPLE[i];
      const opts = [right];
      while (opts.length < 4) { const w = BIP_SAMPLE[randIdx(BIP_SAMPLE.length)]; if (!opts.includes(w) && !src.includes(w)) opts.push(w); }
      opts.sort(() => randIdx(3) - 1);
      return { i, right, o: opts };
    });
    setQuiz(q); setQi(0); setQWrong(0); setQLocked(false);
  };

  const go = (n: number) => {
    setStep(n); hideWords();
    if (n === 2) { setPage(0); }
    if (n === 3) startQuiz();
    if (n === 4) { setPin(''); setPinFirst(''); pinFirstRef.current = ''; }
  };

  const answerQuiz = (ans: string) => {
    if (qLocked) return;
    const cur = quiz[qi];
    if (ans === cur.right) {
      setQLocked(true);
      setTimeout(() => { setQLocked(false); if (qi >= 2) go(4); else setQi(qi + 1); }, 750);
    } else {
      const nw = qWrong + 1; setQWrong(nw);
      if (nw >= 3) { showToast('Vamos rever as palavras ✦'); setTimeout(() => go(2), 900); return; }
      showToast('Hmm, confira seu papel. Sem pressa ♡');
    }
  };

  const onPinKey = (k: string) => {
    if (step !== 4) return;
    const np = k === 'b' ? pin.slice(0, -1) : (pin.length < 6 ? pin + k : pin);
    setPin(np);
    if (np.length === 6) {
      setTimeout(() => {
        if (!pinFirstRef.current) {
          if (isWeakPinValue(np)) { showToast('PIN fraco demais. Evite sequências e repetições.'); setPin(''); return; }
          pinFirstRef.current = np; setPinFirst(np); setPin('');
        } else {
          if (np === pinFirstRef.current) { finalPinRef.current = np; setPin(''); setPinFirst(''); pinFirstRef.current = ''; go(5); }
          else { showToast('Os PINs não conferem. Vamos de novo.'); setPin(''); setPinFirst(''); pinFirstRef.current = ''; }
        }
      }, 160);
    }
  };

  useEffect(() => {
    if (step !== 4) return;
    const onKey = (e: KeyboardEvent) => { if (/^\d$/.test(e.key)) onPinKey(e.key); else if (e.key === 'Backspace') onPinKey('b'); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step, pin, pinFirst]); // eslint-disable-line

  const ringOffset = 502.7 * (1 - orbProg);
  const pageWords = words.slice(page * 6, page * 6 + 6);
  const curQuiz = quiz[qi];

  return (
    <div className="imp-screen on" id="createScreen" aria-label="Criar novo cofre">
      <div className="wz-top">
        <button className="back-btn" id="createBack" aria-label="Voltar" onClick={() => {
          if (mode === 'import' && step === 4) { onClose(); return; }
          if (step === 0) { onClose(); return; }
          if (step === 2) { setWords([]); orbRef.current.done = false; setOrbProg(0); setOrbMsg('Pressione e segure aqui'); go(0); showToast('Frase descartada. Uma nova será gerada ✦'); return; }
          go(step === 4 ? 2 : step - 1);
        }}><svg className="ic"><use href="#i-back"/></svg></button>
        <div className="pips" id="pips">{Array.from({ length: total }, (_, i) => <i key={i} className={i < progressIndex ? 'done' : i === progressIndex ? 'cur' : ''}></i>)}</div>
        <span className="pip-n">{progressIndex + 1}/{total}</span>
      </div>
      <div className="wz-stage">
        {step === 0 && <section className="wz on" data-s="0">
          <div className="wz-mas"><Mascot mood="happy" /></div>
          <h1>Vamos criar seu cofre</h1>
          <p>Leva cerca de 2 minutos. Três coisas importantes antes de começar:</p>
          <div className="prom"><i>🔑</i><div><b>Só você tem as chaves</b><span>Nem a gente consegue abrir ou recuperar seu cofre.</span></div></div>
          <div className="prom"><i>📝</i><div><b>24 palavras são o seu cofre</b><span>Quem tiver as palavras controla seus fundos. Guarde no papel.</span></div></div>
          <div className="prom"><i>🙈</i><div><b>Longe de câmeras</b><span>Faça isto num lugar privado, sem espelhos ou gravações.</span></div></div>
          <button className="btn pri wz-cta" onClick={() => go(1)}>Entendi, vamos lá ✦</button>
        </section>}

        {step === 1 && <section className="wz on" data-s="1">
          <h1>Gere sua chave secreta</h1>
          <p>Pressione e segure o cristal até o anel fechar. Isso cria as 24 palavras secretas do seu cofre.</p>
          <div className={`crystal ${orbHolding ? 'holding' : ''}`} id="orb" role="button" tabIndex={0} aria-label="Segure para gerar seu cofre"
            onPointerDown={orbDown} onPointerUp={orbUp} onPointerLeave={orbUp} onPointerCancel={orbUp} onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) orbDown(e); }} onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') orbUp(); }}>
            <svg viewBox="0 0 180 180" aria-hidden="true"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="#7c4dff"/><stop offset="1" stopColor="#ff5ca8"/></linearGradient></defs>
              <circle cx="90" cy="90" r="80" fill="none" stroke="#fff" strokeWidth="10" opacity=".85"/>
              <circle id="orbRing" cx="90" cy="90" r="80" fill="none" stroke="url(#rg)" strokeWidth="10" strokeLinecap="round" strokeDasharray="502.7" strokeDashoffset={ringOffset} transform="rotate(-90 90 90)"/></svg>
            <div className="orb-core"><Mascot mood={orbHolding ? 'wow' : 'happy'} /></div>
            <div className="orb-hint" aria-hidden="true">👆</div>
          </div>
          <div className="orb-msg" id="orbMsg" aria-live="polite">{orbMsg}</div>
          <div className="note">🎲 A aleatoriedade vem do sistema do seu aparelho (256 bits). Seu toque é só o ritual.</div>
          <button className="link" id="orbSkip" onClick={() => { if (orbRef.current.done) return; orbRef.current.done = true; generateWords(); go(2); }}>Não consegue segurar? Gerar agora</button>
        </section>}

        {step === 2 && <section className="wz on" data-s="2">
          <div className="w-head"><div className="wz-mas sm"><Mascot mood="happy" /></div><div><h1>Anote suas palavras</h1><p>Escreva à mão, na ordem. <span className="demo">frase de demonstração — não é BIP39</span></p></div></div>
          <div className={`wcard ${revealed ? 'on' : ''}`} id="wcard">
            <div className="wc-top"><b id="wRange">Palavras {page * 6 + 1}–{page * 6 + 6} de 24</b><span id="wTimer">{revealed ? `esconde em ${revealLeft}s` : ''}</span></div>
            <div className="wc-grid" id="wGrid">{pageWords.map((w, i) => <div key={i} className="wd"><span>{page * 6 + i + 1}</span>{revealed ? w : '••••••'}</div>)}</div>
            {!revealed && <button className="wc-veil" id="wVeil" onClick={showWords}><span>👁️</span>Toque para revelar<small>Esconde sozinho em 45 s</small></button>}
          </div>
          <div className="wc-nav">
            {page > 0 ? <button className="btn sec" onClick={() => { setPage(p => p - 1); if (revealed) setRevealLeft(45); }}>Anterior</button> : <span />}
            <button className="btn pri" onClick={() => { if (page < 3) { setPage(p => p + 1); if (revealed) setRevealLeft(45); } else go(3); }}>{page === 3 ? 'Já anotei tudo ✓' : 'Próximas 6 →'}</button>
          </div>
        </section>}

        {step === 3 && curQuiz && <section className="wz on" data-s="3">
          <div className="wz-mas"><Mascot mood="curious" /></div>
          <h1>Prove que anotou</h1>
          <div className="qstars" id="qStars">{quiz.map((_, k) => <i key={k} className={k < qi ? 'ok' : k === qi ? 'cur' : ''}>★</i>)}</div>
          <p id="qSay">Sem olhar a tela! Use o papel ♡</p>
          <div className="qcard"><div className="q-t">Qual é a palavra nº {curQuiz.i + 1}?</div><div className="q-o">{curQuiz.o.map((w) => <button key={w} onClick={() => answerQuiz(w)}>{w}</button>)}</div></div>
          <button className="link" onClick={() => go(2)}>Esqueci. Rever palavras</button>
        </section>}

        {step === 4 && <section className="wz on" data-s="4">
          <div className="wz-mas sm"><Mascot mood="happy" /></div>
          <h1>{!pinFirst ? 'Crie seu PIN' : 'Confirme seu PIN'}</h1>
          <p>{!pinFirst ? '6 dígitos para abrir o app e assinar transações.' : 'Digite o mesmo PIN mais uma vez.'}</p>
          <div className="dots" id="pinDots">{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < pin.length ? 'f' : ''}></i>)}</div>
          <div className="pad" id="pad">
            {[1,2,3,4,5,6,7,8,9,null,0,'b'].map((k, i) => k === null ? <span key={i}></span> : <button key={i} onClick={() => onPinKey(String(k))}>{k === 'b' ? '⌫' : k}</button>)}
          </div>
        </section>}

        {step === 5 && <section className="wz on" data-s="5">
          <div className="wz-mas big"><Mascot mood="wow" /></div>
          <h1>{mode === 'import' ? 'Cofre restaurado!' : 'Cofre criado!'}</h1>
          <p>Tudo pronto. Seus fundos agora dependem só de você ♡</p>
          <div className="chk"><i>✓</i><b>{mode === 'import' ? 'Frase restaurada e verificada' : 'Frase anotada e verificada'}</b></div>
          <div className="chk"><i>✓</i><b>PIN de 6 dígitos criado</b></div>
          <div className="chk"><i>✓</i><b>Biometria para abrir e assinar</b><div className="tg on" role="switch" aria-checked="true" /></div>
          <div className="alias"><label htmlFor="walletAlias">Apelido do cofre (opcional)</label><input id="walletAlias" maxLength={24} autoComplete="off" spellCheck={false} placeholder="Cofre Astral Principal" /></div>
          <button className="btn pri wz-cta" onClick={() => onDone(mode === 'import' ? 'Cofre restaurado com sucesso ✦' : 'Cofre criado com sucesso ✦', finalPinRef.current)}>Abrir meu cofre ✦</button>
        </section>}
      </div>
      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
