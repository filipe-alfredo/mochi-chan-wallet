import { useMemo, useState } from 'react';
import { coins } from '../../data/coins';
import { CoinIcon } from '../../components/CoinIcon';
import { Mascot } from '../../components/Mascot';
import { qrMatrix } from '../../utils/qr';

export function ReceiveScreen() {
  const [idx, setIdx] = useState(0);
  const [toast, setToast] = useState('');
  const c = coins[idx];
  const qr = useMemo(() => qrMatrix(c.address), [c.address]);

  const showToast = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 1900); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(c.address); showToast('Endereço copiado ✦'); }
    catch { showToast('Não foi possível copiar. Selecione o endereço manualmente.'); }
  };

  return (
    <section className="screen on" id="receive">
      <h1 style={{ marginTop: 8 }}>Receber Ativos</h1>
      <div className="sub">Selecione a rede mágica e compartilhe o selo</div>
      <div className="chips-wrap"><div className="chips" id="rchips" role="tablist" aria-label="Redes para receber">
        {coins.map((coin, i) => (
          <button key={coin.symbol} className={`chip ${i === idx ? 'on' : ''}`} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)}>
            <CoinIcon coin={coin} />{coin.symbol}
          </button>
        ))}
      </div></div>
      <div className="qr-box">
        <i className="qr-corner qc1"></i><i className="qr-corner qc2"></i>
        <i className="qr-corner qc3"></i><i className="qr-corner qc4"></i>
        <svg id="qr" viewBox={`0 0 ${qr.size + 4} ${qr.size + 4}`} role="img" aria-label="QR Code do endereço">
          {qr.cells.map(([x, y], i) => <rect key={i} x={x + 2} y={y + 2} width="1" height="1" fill="#221246" />)}
        </svg>
        <div className="mas-center"><Mascot mood="happy" /></div>
      </div>
      <div className="addr" id="addr">{c.address}</div>
      <div className="warn"><span>⚠️</span><span id="wtxt">Envie apenas {c.symbol} pela rede {c.network}. Tokens de outras redes podem se perder no vazio astral.</span></div>
      <div className="btns">
        <button className="btn sec" id="copy" onClick={copy}>Copiar endereço</button>
        <button className="btn pri" id="share" onClick={() => showToast('Invocando menu de compartilhamento…')}>Compartilhar ✦</button>
      </div>
      <div className={`toast ${toast ? 'on' : ''}`} id="toast" role="status" aria-live="polite">{toast}</div>
    </section>
  );
}
