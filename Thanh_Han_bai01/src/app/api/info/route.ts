import { NextResponse } from 'next/server';
import { upsertScore, getLeaderboard } from '../../../lib/database';
import { getAddress } from '@chopinframework/next';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const limit = Math.min(100, Math.max(1, limitParam ? parseInt(limitParam, 10) : 10));
    const leaderboard = await getLeaderboard(limit);
    return NextResponse.json({ leaderboard });
  } catch (e) {
    console.error('Leaderboard GET error', e);
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { address: bodyAddress, points } = body as { address?: string; points?: number };

    if (typeof points !== 'number' || points <= 0 || points > 100000) {
      return NextResponse.json({ error: 'Invalid points' }, { status: 400 });
    }

    const sessionAddress = await getAddress();
    if (!sessionAddress) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!bodyAddress || bodyAddress.toLowerCase() !== sessionAddress.toLowerCase()) {
      return NextResponse.json({ error: 'Address mismatch' }, { status: 403 });
    }

    await upsertScore(sessionAddress, points);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Leaderboard POST error', e);
    return NextResponse.json({ error: 'Failed to update leaderboard' }, { status: 500 });
  }
}
