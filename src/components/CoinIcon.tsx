import type { Coin } from '../js/core/wallet-core';

export function CoinIcon({ coin }: { coin: Coin }) {
  return (
    <div className="coin" style={{ background: `linear-gradient(145deg,${coin.color},${coin.color}bb)`, ['--c' as any]: coin.color }}>
      {coin.icon}
    </div>
  );
}
