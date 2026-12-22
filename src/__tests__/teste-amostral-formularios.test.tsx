/**
 * Regressões de formulários do teste amostral: aviso de alterações não
 * guardadas e rótulos nos relatórios.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { persistExplicitLocale } from '@/lib/i18n-locale';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: vi.fn(),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  },
}));
vi.mock('@/components/AuthProvider', () => ({ useAuth: () => ({ user: { id: 'u-1' }, profile: { empresa_id: 'e-1', user_id: 'u-1' } }) }));
vi.mock('@/components/riscos/UserSelect', () => ({ UserSelect: () => null }));
vi.mock('@/components/common/EntidadeSelect', () => ({ EntidadeSelect: () => null }));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
persistExplicitLocale('pt-BR');
afterEach(() => { cleanup(); localStorage.clear(); persistExplicitLocale('pt-BR'); });

import { PlanoAcaoDialog } from '@/components/planos-acao/PlanoAcaoDialog';
import { rot } from '@/components/relatorios/generateTemplatePDF';

describe('Planos de Ação — aviso de alterações não guardadas', () => {
  const abrir = (onOpenChange = vi.fn()) => {
    render(<LanguageProvider><PlanoAcaoDialog open onOpenChange={onOpenChange} onSave={() => {}} /></LanguageProvider>);
    return onOpenChange;
  };
  it('cancelar sem editar fecha sem pedir confirmação', () => {
    const fechar = abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar', hidden: true }));
    expect(screen.queryByRole('alertdialog', { hidden: true })).toBeNull();
    expect(fechar).toHaveBeenCalledWith(false);
  });
  it('depois de editar, cancelar pede confirmação', () => {
    const fechar = abrir();
    fireEvent.change(screen.getAllByRole('textbox', { hidden: true })[0], { target: { value: 'Plano fictício' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar', hidden: true }));
    expect(screen.getByRole('alertdialog', { hidden: true })).toBeInTheDocument();
    expect(fechar).not.toHaveBeenCalled();
  });
});

describe('Relatórios — rótulos em vez de valores internos', () => {
  it('códigos de lista saem sem underscore; texto livre fica intacto', () => {
    for (const v of ['em_andamento', 'sob_demanda', 'nao_conforme', 'legitimo_interesse', 'em_implementacao']) {
      expect(rot(v)).not.toContain('_');
      expect(rot(v)).not.toBe(v);
    }
    expect(rot('Política de Backup v2')).toBe('Política de Backup v2');
    expect(rot(null)).toBe('-');
  });
});
