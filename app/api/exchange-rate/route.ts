import { NextResponse } from 'next/server';
import { resolveUsdRubRate } from '@/lib/server/exchange-rate';

export async function GET(request: Request) {
  const debug = new URL(request.url).searchParams.get('debug') === '1';
  const outcome = await resolveUsdRubRate();

  if (outcome.ok) {
    return NextResponse.json({
      rate: outcome.rate,
      source: outcome.source,
      fetchedAt: outcome.fetchedAt,
      ...(debug ? { debug: true } : {})
    });
  }

  console.error('[exchange-rate] All sources failed', JSON.stringify(outcome.attempts, null, 2));

  return NextResponse.json(
    {
      error: outcome.error,
      ...(debug ? { attempts: outcome.attempts } : {})
    },
    { status: 503 }
  );
}
