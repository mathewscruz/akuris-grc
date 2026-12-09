import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { IconBriefcase } from '@/components/icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useConsultoria } from '@/hooks/useConsultoria';
import { entrarEmpresa } from '@/lib/consultoria/troca-de-empresa';

/**
 * Faixa fixa enquanto o consultor está dentro de um cliente: deixa sempre à vista
 * em que empresa se está a gravar, e o caminho de volta para a consultoria.
 */
export function FaixaEspacoCliente() {
  const { t } = useLanguage();
  const { emEspaco, casa, espacoAtual } = useConsultoria();
  const [voltando, setVoltando] = useState(false);

  if (!emEspaco || !casa || !espacoAtual) return null;

  const voltar = async () => {
    setVoltando(true);
    const ok = await entrarEmpresa(casa.id);
    if (!ok) setVoltando(false);
  };

  return (
    <div
      role="status"
      className="flex items-center gap-3 border-b border-info/30 bg-info/10 px-4 py-2 text-sm text-foreground"
    >
      <IconBriefcase className="h-4 w-4 shrink-0 text-info" />
      <span className="min-w-0 flex-1 truncate">
        {t('consultoria.faixa.texto', { cliente: espacoAtual.nome, consultoria: casa.nome })}
      </span>
      <Button variant="outline" size="sm" onClick={voltar} loading={voltando}>
        {t('consultoria.faixa.voltar')}
      </Button>
    </div>
  );
}
