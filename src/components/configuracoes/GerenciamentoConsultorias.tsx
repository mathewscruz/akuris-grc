import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { DataTable, type Column } from '@/components/ui/data-table';
import { DialogShell } from '@/components/ui/dialog-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/lib/toast';
import { formatDateOnly } from '@/lib/date-utils';
import { VirarEspacoDialog } from './VirarEspacoDialog';

interface Espaco { id: string; nome: string; consultoria_id: string; espaco_arquivado_em: string | null }
interface LinhaConsultoria {
  id: string;
  nome: string;
  limite_espacos_cliente: number;
  plano_nome: string;
  ativos: number;
  arquivados: number;
  espacos: Espaco[];
}

const CHAVE = ['admin-akuris-consultorias'];

/** Equipa Akuris: as consultorias (plano Partner), os clientes delas, o limite e a virada. */
export function GerenciamentoConsultorias() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [aberta, setAberta] = useState<LinhaConsultoria | null>(null);

  const consultorias = useQuery({
    queryKey: CHAVE,
    queryFn: async (): Promise<LinhaConsultoria[]> => {
      const [casas, espacos] = await Promise.all([
        supabase.from('empresas')
          .select('id, nome, limite_espacos_cliente, plano:planos!inner(nome, permite_espacos_cliente)')
          .eq('plano.permite_espacos_cliente', true).order('nome'),
        supabase.from('empresas').select('id, nome, consultoria_id, espaco_arquivado_em')
          .not('consultoria_id', 'is', null).order('nome'),
      ]);
      if (casas.error) throw casas.error;
      if (espacos.error) throw espacos.error;
      const porCasa = new Map<string, Espaco[]>();
      for (const e of (espacos.data ?? []) as Espaco[]) porCasa.set(e.consultoria_id, [...(porCasa.get(e.consultoria_id) ?? []), e]);
      return (casas.data ?? []).map((c) => {
        const lista = porCasa.get(c.id) ?? [];
        const plano = c.plano as unknown as { nome: string } | null;
        return {
          id: c.id, nome: c.nome, limite_espacos_cliente: c.limite_espacos_cliente, plano_nome: plano?.nome ?? '—',
          ativos: lista.filter((e) => !e.espaco_arquivado_em).length,
          arquivados: lista.filter((e) => e.espaco_arquivado_em).length,
          espacos: lista,
        };
      });
    },
  });

  const recarregar = () => void qc.invalidateQueries({ queryKey: CHAVE });
  const linhas = consultorias.data ?? [];
  const atual = aberta ? linhas.find((l) => l.id === aberta.id) ?? aberta : null;

  const colunas: Column<LinhaConsultoria>[] = [
    { key: 'nome', label: t('adminAkuris.consultorias.col.consultoria'), sortable: true, mobilePriority: 1 },
    { key: 'plano_nome', label: t('adminAkuris.consultorias.col.plano'), sortable: true },
    { key: 'ativos', label: t('adminAkuris.consultorias.col.ativos'), sortable: true,
      render: (_v, l) => `${l.ativos} / ${l.limite_espacos_cliente}` },
    { key: 'arquivados', label: t('adminAkuris.consultorias.col.arquivados'), sortable: true },
    { key: 'acoes', label: t('adminAkuris.consultorias.col.acoes'),
      render: (_v, l) => (
        <Button size="sm" variant="outline" onClick={() => setAberta(l)}>{t('adminAkuris.consultorias.gerir')}</Button>
      ) },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t('adminAkuris.consultorias.descricao')}</p>
      <DataTable
        data={linhas}
        columns={colunas}
        loading={consultorias.isLoading}
        error={consultorias.isError}
        onRefresh={recarregar}
        searchable
        exportName={t('adminAkuris.consultorias.titulo')}
        emptyState={{ title: t('adminAkuris.consultorias.vazio'), description: t('adminAkuris.consultorias.vazioDescricao') }}
      />
      <ConsultoriaDialog consultoria={atual} onOpenChange={(o) => !o && setAberta(null)} onMudou={recarregar} />
    </div>
  );
}

function ConsultoriaDialog({ consultoria, onOpenChange, onMudou }: {
  consultoria: LinhaConsultoria | null; onOpenChange: (o: boolean) => void; onMudou: () => void;
}) {
  const { t } = useLanguage();
  const [limite, setLimite] = useState<string>('');
  const [salvando, setSalvando] = useState(false);
  const [aVirar, setAVirar] = useState<Espaco | null>(null);
  const [aExcluir, setAExcluir] = useState<Espaco | null>(null);
  const valorLimite = limite === '' ? String(consultoria?.limite_espacos_cliente ?? 0) : limite;

  const salvarLimite = async () => {
    if (!consultoria) return;
    const n = Number(valorLimite);
    if (!Number.isInteger(n) || n < 0) { toast.error(t('adminAkuris.consultorias.limiteInvalido')); return; }
    setSalvando(true);
    const { error } = await supabase.from('empresas').update({ limite_espacos_cliente: n }).eq('id', consultoria.id);
    setSalvando(false);
    if (error) { toast.error(t('adminAkuris.consultorias.erroLimite')); return; }
    toast.success(t('adminAkuris.consultorias.limiteSalvo'));
    setLimite('');
    onMudou();
  };

  return (
    <>
      <DialogShell
        open={!!consultoria}
        onOpenChange={(o) => { if (!o) setLimite(''); onOpenChange(o); }}
        title={consultoria?.nome ?? ''}
        eyebrow={t('adminAkuris.consultorias.eyebrow')}
        footer={({ requestClose }) => <Button variant="outline" onClick={requestClose}>{t('adminAkuris.virada.fechar')}</Button>}
        size="lg"
      >
        <div className="space-y-6 text-sm">
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-2">
              <Label htmlFor="limite-espacos">{t('adminAkuris.consultorias.limite')}</Label>
              <Input id="limite-espacos" type="number" min={0} className="w-32" value={valorLimite}
                onChange={(e) => setLimite(e.target.value)} />
            </div>
            <Button onClick={salvarLimite} loading={salvando}
              disabled={valorLimite === String(consultoria?.limite_espacos_cliente ?? 0)}>
              {t('adminAkuris.consultorias.salvarLimite')}
            </Button>
          </div>

          <div className="space-y-2">
            <p className="font-medium">{t('adminAkuris.consultorias.clientes')}</p>
            {(consultoria?.espacos.length ?? 0) === 0 ? (
              <p className="text-muted-foreground">{t('adminAkuris.consultorias.semClientes')}</p>
            ) : (
              <ul className="divide-y divide-border rounded-lg border border-border">
                {consultoria!.espacos.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{e.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {e.espaco_arquivado_em
                          ? t('adminAkuris.consultorias.arquivadoEm', { data: formatDateOnly(e.espaco_arquivado_em) })
                          : t('adminAkuris.consultorias.ativo')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setAVirar(e)}>{t('adminAkuris.consultorias.virar')}</Button>
                      {e.espaco_arquivado_em && (
                        <Button size="sm" variant="destructive" onClick={() => setAExcluir(e)}>{t('adminAkuris.consultorias.excluir')}</Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogShell>

      <VirarEspacoDialog espaco={aVirar} onOpenChange={(o) => !o && setAVirar(null)} onDone={onMudou} />
      <ExcluirEspacoDialog espaco={aExcluir} onOpenChange={(o) => !o && setAExcluir(null)} onDone={onMudou} />
    </>
  );
}

/** Excluir de vez um cliente arquivado: reutiliza a exclusão segura de empresas, com o nome escrito. */
function ExcluirEspacoDialog({ espaco, onOpenChange, onDone }: {
  espaco: Espaco | null; onOpenChange: (o: boolean) => void; onDone: () => void;
}) {
  const { t } = useLanguage();
  const [confirmacao, setConfirmacao] = useState('');
  const [excluindo, setExcluindo] = useState(false);

  const excluir = async () => {
    if (!espaco) return;
    setExcluindo(true);
    const { data, error } = await supabase.functions.invoke('delete-empresa-safe', {
      body: { empresa_id: espaco.id, confirm_name: confirmacao },
    });
    setExcluindo(false);
    const falha = error || (data as { error?: string } | null)?.error;
    if (falha) { toast.error(t('adminAkuris.consultorias.erroExcluir')); return; }
    toast.success(t('adminAkuris.consultorias.excluido', { cliente: espaco.nome }));
    setConfirmacao('');
    onDone();
    onOpenChange(false);
  };

  return (
    <DialogShell
      open={!!espaco}
      onOpenChange={(o) => { if (!o) setConfirmacao(''); onOpenChange(o); }}
      title={t('adminAkuris.consultorias.excluirTitulo', { cliente: espaco?.nome ?? '' })}
      description={t('adminAkuris.consultorias.excluirDescricao')}
      onSubmit={excluir}
      submitLabel={t('adminAkuris.consultorias.excluir')}
      isSubmitting={excluindo}
      submitDisabled={confirmacao.trim() !== (espaco?.nome ?? '').trim()}
      submitBlockedReason={t('adminAkuris.consultorias.escrevaONome')}
      size="sm"
    >
      <div className="space-y-2 text-sm">
        <Label htmlFor="excluir-espaco-nome">{t('adminAkuris.consultorias.escrevaONome')}</Label>
        <Input id="excluir-espaco-nome" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
      </div>
    </DialogShell>
  );
}
