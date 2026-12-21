/**
 * DenunciaConservacao — impedir que a prova seja apagada com o processo a correr.
 *
 * A Lei n.º 93/2021 (art. 20.º) manda conservar a denúncia durante cinco anos
 * e, para além disso, enquanto houver processo judicial ou administrativo
 * sobre ela. O expurgo automático só conhece o primeiro prazo; o segundo
 * depende de alguém saber que o processo existe — e quem sabe é o comité.
 *
 * Suspender exige motivo e fica na trilha interna com autor. Retomar também.
 */
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { IconLock } from '@/components/icons';
import { useCapacidadesDoCaso } from '@/hooks/useCapacidadesDoCaso';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateOnly } from '@/lib/date-utils';
import { toast } from '@/lib/toast';

interface Props {
  denuncia: {
    id: string;
    empresa_id: string;
    status: string;
    conservacao_suspensa?: boolean | null;
    conservacao_motivo?: string | null;
    conservacao_suspensa_em?: string | null;
  };
  onAtualizado: () => void;
}

export function DenunciaConservacao({ denuncia, onAtualizado }: Props) {
  const { t } = useLanguage();
  const capacidades = useCapacidadesDoCaso(denuncia.id);
  const { user } = useAuth();
  const suspensaGravada = !!denuncia.conservacao_suspensa;
  const [suspensa, setSuspensa] = useState(suspensaGravada);
  const [motivo, setMotivo] = useState(denuncia.conservacao_motivo ?? '');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    setSuspensa(!!denuncia.conservacao_suspensa);
    setMotivo(denuncia.conservacao_motivo ?? '');
  }, [denuncia.id, denuncia.conservacao_suspensa, denuncia.conservacao_motivo]);

  const alterado =
    suspensa !== suspensaGravada || (suspensa && motivo.trim() !== (denuncia.conservacao_motivo ?? '').trim());

  const salvar = async () => {
    if (suspensa && !motivo.trim()) {
      toast.error(t('denunciasAdmin.conservacao.motivoObrigatorio'));
      return;
    }
    setSalvando(true);
    try {
      const agora = new Date().toISOString();
      const { error } = await supabase
        .from('denuncias')
        .update(
          suspensa
            ? {
                conservacao_suspensa: true,
                conservacao_motivo: motivo.trim(),
                conservacao_suspensa_em: suspensaGravada ? denuncia.conservacao_suspensa_em ?? agora : agora,
                conservacao_suspensa_por: user?.id ?? null,
              }
            : {
                conservacao_suspensa: false,
                conservacao_motivo: null,
                conservacao_suspensa_em: null,
                conservacao_suspensa_por: null,
              },
        )
        .eq('id', denuncia.id)
        .eq('empresa_id', denuncia.empresa_id);
      if (error) throw error;

      /* Decisão do comité sobre a prova: entra na trilha, interna e assinada. */
      if (suspensa !== suspensaGravada) {
        const { error: erroTrilha } = await supabase.from('denuncias_movimentacoes').insert({
          denuncia_id: denuncia.id,
          acao: suspensa ? 'conservacao_suspensa' : 'conservacao_retomada',
          status_anterior: denuncia.status,
          status_novo: denuncia.status,
          observacoes: suspensa ? motivo.trim() : null,
          visibilidade: 'interna',
          usuario_id: user?.id ?? null,
        });
        if (erroTrilha) throw erroTrilha;
      }

      onAtualizado();
      toast.success(t(suspensa ? 'denunciasAdmin.conservacao.suspensaOk' : 'denunciasAdmin.conservacao.retomadaOk'));
    } catch {
      toast.error(t('denunciasAdmin.conservacao.erro'));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-1.5 text-micro font-semibold uppercase tracking-wide text-muted-foreground">
            <IconLock className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t('denunciasAdmin.conservacao.titulo')}
          </p>
          <Label htmlFor={`conservacao-${denuncia.id}`} className="text-sm font-medium text-foreground">
            {t('denunciasAdmin.conservacao.rotulo')}
          </Label>
          <p className="text-micro leading-relaxed text-muted-foreground">
            {t('denunciasAdmin.conservacao.ajuda')}
          </p>
          {suspensaGravada && denuncia.conservacao_suspensa_em && (
            <p className="text-micro text-muted-foreground">
              {t('denunciasAdmin.conservacao.desde', { data: formatDateOnly(denuncia.conservacao_suspensa_em) })}
            </p>
          )}
        </div>
        <Switch
          id={`conservacao-${denuncia.id}`}
          checked={suspensa}
          onCheckedChange={setSuspensa}
          disabled={!capacidades.conservacao}
        />
      </div>

      {suspensa && (
        <div className="mt-3 space-y-2">
          <Label htmlFor={`conservacao-motivo-${denuncia.id}`} className="text-xs">
            {t('denunciasAdmin.conservacao.motivo')}
          </Label>
          <Textarea
            id={`conservacao-motivo-${denuncia.id}`}
            rows={2}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            readOnly={!capacidades.conservacao}
            placeholder={t('denunciasAdmin.conservacao.motivoPlaceholder')}
          />
        </div>
      )}

      {!capacidades.conservacao && !capacidades.carregando && (
        <p className="mt-2 text-micro text-muted-foreground">{t('denunciasAdmin.papeis.soGestorConservacao')}</p>
      )}

      {alterado && capacidades.conservacao && (
        <div className="mt-3 flex justify-end">
          <Button size="sm" variant="outline" onClick={salvar} disabled={salvando} loading={salvando}>
            {t('denunciasAdmin.conservacao.guardar')}
          </Button>
        </div>
      )}
    </div>
  );
}
