import { NextResponse } from 'next/server';
import { performSearch, searchQuerySchema } from '@/lib/search';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') ?? '';
  const type = (url.searchParams.get('type') as 'article' | 'script' | 'template' | 'all') ?? 'all';
  const section = url.searchParams.get('section') ?? undefined;

  const limit = rateLimit(`search:${request.headers.get('x-forwarded-for') ?? 'local'}`);
  if (!limit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const parsed = searchQuerySchema.safeParse({ q, type, section });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 400 });
  }

  const results = await performSearch(parsed.data);
  return NextResponse.json({ results });
}
