import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { IncidentesAreaDeTrabalho } from '@/components/incidentes/IncidentesAreaDeTrabalho';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (chave: string, p?: Record<string, unknown>) => (p ? `${chave}:${JSON.stringify(p)}` : chave), language: 'pt' }),
}));
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }));

Element.prototype.scrollIntoView = vi.fn();
const item = (n: number) => ({ id: `i${n}`, titulo: `Incidente ${n}`, criticidade: 'alto', status: 'aberto', data_deteccao: '2026-11-01' });
const base = { filtrosAtivos: 0, onEscolher: vi.fn(), onVoltar: vi.fn() };

describe('área de trabalho de Incidentes (piloto)', () => {
  it('escolher outro item pede a troca; escolher o atual não', () => {
    const onEscolher = vi.fn();
    render(<IncidentesAreaDeTrabalho {...base} onEscolher={onEscolher} itens={[item(1), item(2)]} atualId="i1"><div /></IncidentesAreaDeTrabalho>);
    fireEvent.click(screen.getByRole('button', { name: /Incidente 1/ }));
    expect(onEscolher).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Incidente 2/ }));
    expect(onEscolher).toHaveBeenCalledWith('i2');
  });

  it('avisa quando o incidente aberto saiu dos filtros e quando não há resultados', () => {
    const { rerender } = render(<IncidentesAreaDeTrabalho {...base} itens={[item(2)]} atualId="i1"><div /></IncidentesAreaDeTrabalho>);
    expect(screen.getByRole('status')).toHaveTextContent('areaForaDoFiltro');
    rerender(<IncidentesAreaDeTrabalho {...base} itens={[]} atualId="i1"><div /></IncidentesAreaDeTrabalho>);
    expect(screen.getByText('sweepRiscos.incidentes.areaVazia')).toBeInTheDocument();
  });

  it('enquanto carrega não mostra lista nem estado vazio', () => {
    render(<IncidentesAreaDeTrabalho {...base} carregando itens={[]} atualId="i1"><div /></IncidentesAreaDeTrabalho>);
    expect(screen.queryByText('sweepRiscos.incidentes.areaVazia')).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });
});
