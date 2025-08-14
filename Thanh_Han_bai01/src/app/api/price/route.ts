import { NextResponse } from 'next/server';

// Simple server-side proxy to avoid client CORS / network issues
// Supports ?symbol=BTCUSDT (default)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = (searchParams.get('symbol') || 'BTCUSDT').toUpperCase();
    const upstream = `https://api.mexc.com/api/v3/ticker/price?symbol=${encodeURIComponent(symbol)}`;
    const res = await fetch(upstream, { cache: 'no-store' });
    if (!res.ok) {
      return NextResponse.json({ error: 'Upstream error' }, { status: 502 });
    }
    const data = await res.json();
    if (!data || !data.price) {
      return NextResponse.json({ error: 'Invalid upstream response' }, { status: 500 });
    }
    return NextResponse.json({ symbol, price: parseFloat(data.price) });
  } catch (e) {
    console.error('Price proxy error', e);
    return NextResponse.json({ error: 'Failed to fetch price' }, { status: 500 });
  }
}
