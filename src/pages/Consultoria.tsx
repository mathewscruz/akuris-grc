import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { IconAdd } from '@/components/icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/lib/toast';
import { useConsultoria } from '@/hooks/useConsultoria';
import { eLimiteDeEspacos, useCarteira, type LinhaCarteira } from '@/hooks/useCarteira';
import { entrarEmpresa } from '@/lib/consultoria/troca-de-empresa';
import { CarteiraTabela } from '@/components/consultoria/CarteiraTabela';
import { NovoEspacoDialog } from '@/components/consultoria/NovoEspacoDialog';
import { EquipaDoEspacoDialog } from '@/components/consultoria/EquipaDoEspacoDialog';
import { ArquivarEspacoDialog } from '@/components/consultoria/ArquivarEspacoDialog';

/** Carteira de clientes: a casa da consultoria. Só existe para consultorias, a partir da casa. */
export default function ConsultoriaPage() {
  const { t } = useLanguage();
  const consultoria = useConsultoria();
  const { carteira, reativar } = useCarteira();
  const [novo, setNovo] = useState(false);
  const [equipa, setEquipa] = useState<LinhaCarteira | null>(null);
  const [aArquivar, setAArquivar] = useState<LinhaCarteira | null>(null);
  const [reativando, setReativando] = useState<string | null>(null);

  if (!consultoria.carregado) return null;
  if (!consultoria.eConsultoria || consultoria.emEspaco) return <Navigate to="/dashboard" replace />;

  const { podeGerir, limiteEspacos, espacosAtivos } = consultoria;
  const noLimite = espacosAtivos >= limiteEspacos;

  const onReativar = (l: LinhaCarteira) => {
    setReativando(l.empresa_id);
    reativar.mutate(l.empresa_id, {
      onSuccess: () => toast.success(t('consultoria.carteira.reativado', { cliente: l.nome })),
      onError: (e) => toast.error(eLimiteDeEspacos(e)
        ? t('consultoria.carteira.limiteAtingido', { limite: limiteEspacos })
        : t('consultoria.carteira.erroReativar')),
      onSettled: () => setReativando(null),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('consultoria.carteira.titulo')}
        description={t('consultoria.carteira.descricao')}
        actions={podeGerir ? (
          <Button onClick={() => setNovo(true)} disabled={noLimite}>
            <IconAdd className="h-4 w-4" aria-hidden />
            {t('consultoria.carteira.novo')}
          </Button>
        ) : undefined}
      />

      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">
          {t('consultoria.carteira.uso', { usados: espacosAtivos, limite: limiteEspacos })}
        </p>
        {podeGerir && noLimite && (
          <p className="text-sm text-warning">{t('consultoria.carteira.limiteAtingido', { limite: limiteEspacos })}</p>
        )}
      </div>

      <CarteiraTabela
        linhas={carteira.data ?? []}
        loading={carteira.isLoading}
        error={carteira.isError}
        podeGerir={podeGerir}
        reativando={reativando}
        onEntrar={(l) => void entrarEmpresa(l.empresa_id)}
        onEquipa={setEquipa}
        onArquivar={setAArquivar}
        onReativar={onReativar}
        onRefresh={() => void carteira.refetch()}
      />

      {podeGerir && (
        <>
          <NovoEspacoDialog open={novo} onOpenChange={setNovo} limite={limiteEspacos} />
          <EquipaDoEspacoDialog espaco={equipa} onOpenChange={(o) => !o && setEquipa(null)} />
          <ArquivarEspacoDialog espaco={aArquivar} onOpenChange={(o) => !o && setAArquivar(null)} />
        </>
      )}
    </div>
  );
}
