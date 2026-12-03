import { coinToTuple, type Coin, type CoinTuple } from '../js/core/wallet-core';

export const coins: Coin[] = [
  { name: 'Bitcoin', symbol: 'BTC', color: '#f7931a', icon: '₿', balance: 0.0421, priceBRL: 521142.5, change: '+2,1', address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', network: 'Bitcoin', fee: 0.00012 },
  { name: 'Ethereum', symbol: 'ETH', color: '#627eea', icon: 'Ξ', balance: 2.184, priceBRL: 18450.0, change: '+4,8', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', network: 'Ethereum', fee: 0.0018 },
  { name: 'Solana', symbol: 'SOL', color: '#9b5cf5', icon: '◎', balance: 41.7, priceBRL: 985.4, change: '+6,3', address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', network: 'Solana', fee: 0.00025 },
  { name: 'XRP', symbol: 'XRP', color: '#2b3541', icon: '✕', balance: 1250, priceBRL: 13.40, change: '-1,2', address: 'rPEPPER7kfTD9w2To4CQk6UCfuHM9c6GDY', network: 'XRP Ledger', fee: 0.02 },
  { name: 'Litecoin', symbol: 'LTC', color: '#345d9d', icon: 'Ł', balance: 9.8, priceBRL: 495.2, change: '+0,9', address: 'ltc1qg9stkxrszkdqsuj92lm4c7akvk36zvhqw7p6ec', network: 'Litecoin', fee: 0.001 },
  { name: 'Dogecoin', symbol: 'DOGE', color: '#c9a52d', icon: 'Ð', balance: 6400, priceBRL: 1.82, change: '+8,7', address: 'DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L', network: 'Dogecoin', fee: 2.5 },
  { name: 'Polygon', symbol: 'POL', color: '#8247e5', icon: '⬡', balance: 2940, priceBRL: 3.15, change: '+1,6', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', network: 'Polygon', fee: 0.05 },
  { name: 'Arbitrum', symbol: 'ARB', color: '#28a0f0', icon: '◈', balance: 1120, priceBRL: 4.85, change: '+3,1', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', network: 'Arbitrum', fee: 0.01 },
  { name: 'Optimism', symbol: 'OP', color: '#ff3b57', icon: '◉', balance: 640, priceBRL: 9.40, change: '-2,2', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', network: 'Optimism', fee: 0.01 },
  { name: 'Avalanche', symbol: 'AVAX', color: '#e84142', icon: '▲', balance: 28.4, priceBRL: 162.3, change: '+1,0', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', network: 'Avalanche', fee: 0.005 },
  { name: 'Bitcoin Cash', symbol: 'BCH', color: '#0ac18e', icon: '₿', balance: 1.2, priceBRL: 2450.0, change: '-0,4', address: 'bitcoincash:qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a', network: 'Bitcoin Cash', fee: 0.0002 },
];

/** Legacy tuple view for compatibility bridges. */
export const coinTuples: CoinTuple[] = coins.map(coinToTuple);

export interface ActivityItem {
  coin: Coin;
  title: string;
  value: string;
  when: string;
  status: string;
}

export const activities: ActivityItem[] = [
  { coin: coins[1], title: 'Recebido', value: '+0,25 ETH', when: '14:02', status: 'Confirmada ✦' },
  { coin: coins[2], title: 'Enviado', value: '-3,0 SOL', when: '09:41', status: 'Confirmando 2/32' },
  { coin: coins[0], title: 'Recebido', value: '+0,0100 BTC', when: 'ter', status: 'Confirmada ✦' },
];
