import { formatSearchSnippet } from '@/lib/search';

describe('formatSearchSnippet', () => {
  it('wraps mark tags with themed styles', () => {
    const snippet = 'Текст <mark>подсветка</mark>';
    const formatted = formatSearchSnippet(snippet);
    expect(formatted).toContain('class="rounded-md bg-light-accent/30');
    expect(formatted).toContain('</mark>');
  });
});
