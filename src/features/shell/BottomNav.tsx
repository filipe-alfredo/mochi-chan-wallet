type TabId = 'home' | 'receive' | 'send' | 'act' | 'prot';

export function BottomNav({ active, onGo }: { active: TabId; onGo: (id: TabId) => void }) {
  return (
    <nav id="nav" aria-label="Navegação principal">
      <button className={`tab ${active === 'home' ? 'on' : ''}`} data-go="home" onClick={() => onGo('home')}><svg className="ic"><use href="#i-home"/></svg>Início</button>
      <button className={`tab ${active === 'receive' ? 'on' : ''}`} data-go="receive" onClick={() => onGo('receive')}><svg className="ic"><use href="#i-recv"/></svg>Receber</button>
      <button className="fab" data-go="send" aria-label="Enviar" onClick={() => onGo('send')}><svg className="ic" style={{ width: 25, height: 25 }}><use href="#i-send"/></svg></button>
      <button className={`tab ${active === 'act' ? 'on' : ''}`} data-go="act" onClick={() => onGo('act')}><svg className="ic"><use href="#i-clock"/></svg>Histórico</button>
      <button className={`tab ${active === 'prot' ? 'on' : ''}`} data-go="prot" onClick={() => onGo('prot')}><svg className="ic"><use href="#i-shield"/></svg>Segurança</button>
    </nav>
  );
}
