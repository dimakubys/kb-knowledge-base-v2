import { render, screen } from '@testing-library/react';
import { MarkdownRenderer } from '@/components/markdown-renderer';

describe('MarkdownRenderer', () => {
  it('sanitizes dangerous HTML', () => {
    render(<MarkdownRenderer content={'# Заголовок\n<script>alert(1)</script>'} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Заголовок');
    expect(document.querySelector('script')).toBeNull();
  });
});
