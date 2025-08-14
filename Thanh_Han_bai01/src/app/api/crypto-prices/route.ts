import { NextResponse } from 'next/server';

const COINS = [
  { symbol: 'BTCUSDT', name: 'Bitcoin' },
  { symbol: 'ETHUSDT', name: 'Ethereum' },
  { symbol: 'BNBUSDT', name: 'BNB' },
  { symbol: 'SOLUSDT', name: 'Solana' },
  { symbol: 'ADAUSDT', name: 'Cardano' },
];

export async function GET() {
  try {
    const prices: { symbol: string; price: string }[] = [];
    for (const coin of COINS) {
      const url = `https://api.mexc.com/api/v3/ticker/price?symbol=${encodeURIComponent(coin.symbol)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.price) {
        prices.push({ symbol: coin.symbol, price: "-" });
      } else {
        prices.push({ symbol: coin.symbol, price: data.price });
      }
    }
    return NextResponse.json(prices);
  } catch (e) {
    return NextResponse.json({ error: 'Không lấy được giá coin' }, { status: 500 });
  }
}
