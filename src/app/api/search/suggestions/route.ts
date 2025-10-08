import { NextResponse } from 'next/server';
import { getSuggestions } from '@/lib/search';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const term = searchParams.get('term') ?? '';
  const identifier = `search-suggest:${request.headers.get('x-forwarded-for') ?? 'local'}`;
  const limit = rateLimit(identifier);
  if (!limit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const suggestions = await getSuggestions(term);
  return NextResponse.json({ suggestions });
}
