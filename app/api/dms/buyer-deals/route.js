import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Deal proposals and deals are handled in DMS.
// This endpoint returns an empty list until the upgraded Marketplace connection flow is added.
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const buyerId = searchParams.get('buyerId');
    const role = searchParams.get('role');

    if (!buyerId && !role) {
      return NextResponse.json({ error: 'Missing buyerId' }, { status: 400 });
    }

    return NextResponse.json({ deals: [] }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch buyer deals:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
