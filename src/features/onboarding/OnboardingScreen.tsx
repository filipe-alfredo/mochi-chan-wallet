import { useState } from 'react';
import { coins } from '../../data/coins';
import { Mascot } from '../../components/Mascot';

export function OnboardingScreen({ onCreate, onImport }: { onCreate: () => void; onImport: () => void }) {
  const [how, setHow] = useState(false);
  return (
    <>
      <div className="full" id="onb">
        <div className="key-visual">
          <div className="hero-stage">
            <div className="magic-ring"></div>
            <div className="magic-ring-inner"></div>
            <div className="mas-hero"><Mascot mood="happy" /></div>
            <div className="orbit" id="orbit">
              {coins.map((c, i) => (
                <div key={c.symbol} className="oc" style={{ ['--a' as any]: `${(-90 + i * 360 / coins.length).toFixed(1)}deg` }}>
                  <button className="ob" style={{ ['--c' as any]: c.color }} aria-label={c.name}>{c.icon}</button>
                </div>
              ))}
            </div>
          </div>
          <div className="brand-lockup">
            <div className="jp-kicker">✦ MOCHI-CHAN KEY GUARDIAN ✦</div>
            <div className="logo-stack">
              <span className="logo-spark">✦</span>
              <div className="fx-word w-kawaii"><span className="stroke" aria-hidden="true">MOCHI-CHAN</span><span className="fill">MOCHI-CHAN</span></div>
              <div className="fx-word w-vault"><span className="stroke" aria-hidden="true">Wallet</span><span className="fill">Wallet</span></div>
            </div>
          </div>
        </div>
        <aside className="desk-onb-copy" aria-hidden="true">
          <div className="jp-kicker">✦ UM COFRE SÓ SEU ✦</div>
          <h2 className="desk-onb-title">Sua cripto, com cara de casa.</h2>
          <p className="desk-onb-sub">Crie ou restaure seu cofre em poucos passos. As chaves ficam neste aparelho — a Mochi só ajuda a cuidar delas.</p>
          <div className="desk-onb-promises">
            <div><i>🔑</i><span><b>Só você abre</b><small>Ninguém mais tem suas chaves.</small></span></div>
            <div><i>📝</i><span><b>24 palavras no papel</b><small>Quem as tem, controla o cofre.</small></span></div>
            <div><i>✨</i><span><b>Sem complicação</b><small>Um ritual simples, feito com calma.</small></span></div>
          </div>
        </aside>
        <div className="start-actions">
          <button className="btn pri two" id="start" onClick={onCreate}><span>Criar cofre novo ✦</span><span className="b2">Leva cerca de 2 minutos</span></button>
          <button className="btn sec two" id="imp" onClick={onImport}><span>Já tenho um cofre</span><span className="b2">Importar com 12 ou 24 palavras</span></button>
          <button className="link2" id="howBtn" onClick={() => setHow(true)}>Como funciona?</button>
        </div>
      </div>
      <div className={`veil ${how ? 'on' : ''}`} id="howVeil" onClick={() => setHow(false)}></div>
      <div className={`sheet ${how ? 'on' : ''}`} id="howSheet" role="dialog" aria-modal="true" aria-label="Como funciona">
        <div className="grab"></div>
        <h1 style={{ fontSize: 21, marginBottom: 4 }}>Como funciona</h1>
        <div className="how-step"><i>1</i><div><b>Anote 24 palavras</b><span>No papel. Só você vê.</span></div></div>
        <div className="how-step"><i>2</i><div><b>Crie PIN e biometria</b><span>Protegem o app neste aparelho.</span></div></div>
        <div className="how-step" style={{ border: 0 }}><i>3</i><div><b>Pronto: o cofre é seu</b><span>Nem a gente acessa seus fundos.</span></div></div>
        <button className="btn pri" id="howOk" style={{ width: '100%', marginTop: 12 }} onClick={() => setHow(false)}>Entendi, vamos lá ✦</button>
        <div className="how-ver">MOCHI-CHAN WALLET · V2.6.0</div>
      </div>
    </>
  );
}
