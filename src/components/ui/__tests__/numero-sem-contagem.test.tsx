import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AnimatedMetricValue, StatStrip } from '@/components/ui/stat-strip';
import { CountUp } from '@/components/dashboard/bento/BentoTile';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'pt' }) }));

describe('indicadores mostram sempre o valor real', () => {
  it('na primeira carga não passa por números intermédios', () => {
    const vistos: string[] = [];
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    const { container, rerender } = render(<AnimatedMetricValue value={13} />);
    vistos.push(container.textContent!);
    rerender(<AnimatedMetricValue value={21} />);
    vistos.push(container.textContent!);
    expect(vistos).toEqual(['13', '21']);
    expect(raf).not.toHaveBeenCalled();
    raf.mockRestore();
  });

  it('o Dashboard também não conta a partir de zero', () => {
    const { container } = render(<CountUp value={87} />);
    expect(container.textContent).toBe('87');
  });

  it('a carregar (troca de empresa) não mostra nenhum valor anterior', () => {
    const { container } = render(<StatStrip loading items={[{ key: 'total', label: 'Total', value: 8 }]} />);
    expect(container.textContent).not.toContain('8');
  });

  it('a atualizar na mesma empresa mantém o valor e sinaliza a atualização', () => {
    const { container } = render(<StatStrip refreshing items={[{ key: 'total', label: 'Total', value: 8 }]} />);
    expect(container.textContent).toContain('8');
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });
});
