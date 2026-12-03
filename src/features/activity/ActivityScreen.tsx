import { coins } from '../../data/coins';
import { CoinIcon } from '../../components/CoinIcon';
import type { Coin } from '../../js/core/wallet-core';

type Act = { coin: Coin; title: string; value: string; when: string; status?: string };
const A: Act[] = [
  { coin: coins[1], title: 'Recebido', value: '+0,25 ETH', when: '14:02' },
  { coin: coins[2], title: 'Enviado', value: '-3,0 SOL', when: '09:41', status: 'Confirmando 2/32' },
  { coin: coins[0], title: 'Recebido', value: '+0,0100 BTC', when: 'ter' },
  { coin: coins[3], title: 'Enviado', value: '-120 XRP', when: 'seg' },
  { coin: coins[5], title: 'Recebido', value: '+800 DOGE', when: 'dom' },
];

function Row({ a }: { a: Act }) {
  const w = a.status;
  const st = w || 'Confirmada ✦';
  return (
    <div className="row card">
      <CoinIcon coin={a.coin} />
      <div>
        <div className="n">{a.title}</div>
        <div className="s">{a.coin.network} · {a.when}</div>
        <span className={`st ${w ? 'wt' : 'ok'}`}>{st}</span>
      </div>
      <div className="r"><b className={a.value.startsWith('+') ? 'up' : ''}>{a.value}</b></div>
    </div>
  );
}

export function ActivityScreen() {
  return (
    <section className="screen on" id="act">
      <h1 style={{ marginTop: 8 }}>Histórico</h1>
      <div className="sub">Registro completo de entradas e saídas</div>
      <div className="day">Hoje</div><div id="a1">{A.slice(0, 2).map((a, i) => <Row key={i} a={a} />)}</div>
      <div className="day">Esta semana</div><div id="a2">{A.slice(2).map((a, i) => <Row key={i} a={a} />)}</div>
    </section>
  );
}
