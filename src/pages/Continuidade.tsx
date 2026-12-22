import { Link } from 'react-router-dom';
import { useListState } from '@/hooks/useListState';
import { useState, useMemo } from 'react';
import { useFocusRow } from '@/hooks/useFocusRow';
import { matchesSearch } from '@/lib/search-utils';
import { IconAdd, IconEdit, IconDelete, IconDownload, IconView, IconMore, IconWarning, IconTime, IconShield, IconFileCheck, IconTest, IconChecklist, IconCalendarClock } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';
import { StatStrip } from '@/components/ui/stat-strip';

import { DataTable, Column } from '@/components/ui/data-table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/AuthProvider';
import { useContinuidadeStats } from '@/hooks/useContinuidadeStats';
import { useToast } from '@/hooks/use-toast';
import { formatDateOnly, intlLocale, parseDataLocal } from '@/lib/date-utils';
import { exportCSV } from '@/lib/csv-utils';
import { PlanoDialog } from '@/components/continuidade/PlanoDialog';
import { PlanoDetalheDialog } from '@/components/continuidade/PlanoDetalheDialog';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { OwnerCell } from '@/components/ui/owner-cell';
import { RecordProgress } from '@/components/ui/record-progress';
import { StatusBadge } from '@/components/ui/status-badge';
import { resolveCriticidadeTone, resolvePlanoStatusTone } from '@/lib/status-tone';


const tipoMap: Record<string, string> = {
  bcp: 'BCP',
  drp: 'DRP',
  ambos: 'BCP + DRP',
};

export default function Continuidade() {
  /*
    O `?focus=<id>` que a busca global, o `EntidadeSelect` e o sino já
    emitiam para aqui não tinha do lado de cá quem o lesse: a página abria a
    lista inteira e o registo procurado ficava por encontrar à mão. O
    `DataTable` já marca cada linha com `data-focus-id`; faltava só chamar o
    gancho que a procura e a destaca.
  */
  useFocusRow();
  const { t } = useLanguage();
  const { profile } = useAuth();
  const empresaId = profile?.empresa_id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: stats, isLoading: statsLoading, isError: statsError } = useContinuidadeStats();

  const [planoDialog, setPlanoDialog] = useState<{ open: boolean; plano?: any }>({ open: false });
  const [detalheDialog, setDetalheDialog] = useState<{ open: boolean; plano?: any }>({ open: false });
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string }>({ open: false, id: '' });
  const [searchTerm, setSearchTerm] = useListState('searchTerm', '');

  const { data: planos = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['continuidade-planos', empresaId],
    queryFn: async () => {
      if (!empresaId) return [];
      const { data, error } = await supabase
        .from('continuidade_planos')
        .select('*, sistema:sistemas_privilegiados(id, nome_sistema)')
        .eq('empresa_id', empresaId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!empresaId,
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['continuidade-planos'] });
    queryClient.invalidateQueries({ queryKey: ['continuidade-stats'] });
  };

  const { data: detalhesLista } = useQuery({
    queryKey: ['continuidade-detalhes-lista', empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      if (!empresaId) return null;
      const [people, tasks] = await Promise.all([
        supabase.from('profiles').select('user_id,nome,foto_url').eq('empresa_id', empresaId),
        supabase.from('continuidade_tarefas').select('plano_id,status').eq('empresa_id', empresaId),
      ]);
      if (people.error) throw people.error;
      if (tasks.error) throw tasks.error;
      return { people: people.data ?? [], tasks: tasks.data ?? [] };
    },
  });

  // Insights executivos
  const insights = useMemo(() => {
    const hoje = new Date();
    const em30dias = new Date(hoje.getTime() + 30 * 86400000);
    const proximasRevisoes = planos
      .filter((p: any) => p.proxima_revisao && parseDataLocal(p.proxima_revisao) <= em30dias)
      .sort((a: any, b: any) => parseDataLocal(a.proxima_revisao).getTime() - parseDataLocal(b.proxima_revisao).getTime())
      .slice(0, 5);
    const semResponsavel = planos.filter((p: any) => !p.responsavel_id).length;
    const semRTO = planos.filter((p: any) => p.rto_horas == null).length;
    return { proximasRevisoes, semResponsavel, semRTO };
  }, [planos]);

  // A caixa de busca existia mas não estava ligada a nada: escrevia-se e o
  // campo ficava vazio. Filtra pelo que se lê na tabela -- nome, tipo, estado.
  const planosFiltrados = useMemo(() => {
    if (!searchTerm.trim()) return planos;
    return (planos as any[]).filter((p) =>
      matchesSearch(searchTerm, p.nome, p.tipo, p.status, p.descricao, p.sistema?.nome_sistema),
    );
  }, [planos, searchTerm]);

  const handleDelete = async () => {
    try {
      const { error } = await supabase.from('continuidade_planos').delete().eq('id', deleteConfirm.id);
      if (error) throw error;
      toast({ title: t('fin.continuidade.excluido') });
      refreshAll();
    } catch (error: any) {
      toast({ title: t('fin.comum.erroExcluir'), description: error.message, variant: 'destructive' });
    }
    setDeleteConfirm({ open: false, id: '' });
  };

  const columns: Column<any>[] = [
    {
      key: 'nome',
      label: t('fin.comum.nome'),
      sortable: true,
      render: (_val, row) => (
        <button onClick={() => setDetalheDialog({ open: true, plano: row })} className="text-left hover:text-primary transition-colors font-medium">
          {row.nome}
        </button>
      ),
    },
    {
      key: 'tipo',
      label: t('fin.comum.tipo'),
      render: (_val, row) => <span className="text-muted-foreground">{tipoMap[row.tipo] || row.tipo}</span>,
    },
    {
      key: 'status',
      mobilePriority: 0,
      label: t('fin.comum.status'),
      render: (_val, row) => {
        const st = row.status || 'rascunho';
        return <StatusBadge {...resolvePlanoStatusTone(st)}>{t(`continuidadeComp.status.${st}`)}</StatusBadge>;
      },
    },
    {
      key: 'sistema', label: t('continuidadeComp.planoDialog.fieldSistema'),
      render: (_v, row) => row.sistema?.id ? (
        <Link to={`/sistemas?focus=${row.sistema.id}`} onClick={(e) => e.stopPropagation()} className="text-foreground underline-offset-4 hover:underline hover:text-primary">{row.sistema.nome_sistema}</Link>
      ) : <span className="text-muted-foreground">{row.sistema?.nome_sistema || '—'}</span>,
    },
    {
      key: 'criticidade', label: t('continuidadeComp.planoDialog.fieldCriticidade'), sortable: true,
      render: (_v, row) => <StatusBadge {...resolveCriticidadeTone(row.criticidade)}>{t(`continuidadeComp.planoDialog.criticidade.${row.criticidade || 'media'}`)}</StatusBadge>,
    },
    {
      key: 'rto_horas',
      mobilePriority: 2,
      label: t('continuidadeComp.planoDialog.fieldRto'),
      render: (_val, row) => row.rto_horas != null ? `${row.rto_horas}h` : '—',
    },
    {
      key: 'responsavel_id', label: t('fin.comum.responsavel'),
      render: (_, row) => {
        const person = detalhesLista?.people.find(person => person.user_id === row.responsavel_id);
        return <OwnerCell name={person?.nome} photo={person?.foto_url} emptyLabel={t(row.responsavel_id ? 'experience.ownerUnavailable' : 'experience.notAssigned')} />;
      },
    },
    {
      key: 'progresso', label: t('layout.progress'),
      render: (_, row) => {
        const tasks = detalhesLista?.tasks.filter(task => task.plano_id === row.id);
        const value = tasks?.length ? tasks.filter(task => task.status === 'concluida').length / tasks.length * 100 : null;
        return <RecordProgress value={value} label={t('layout.progress')} />;
      },
    },
    {
      key: 'rpo_horas',
      mobilePriority: 3,
      label: t('continuidadeComp.planoDialog.fieldRpo'),
      render: (_val, row) => row.rpo_horas != null ? `${row.rpo_horas}h` : '—',
    },
    {
      key: 'proxima_revisao',
      kind: 'date',
      mobilePriority: 1,
      label: t('fin.comum.proxRevisao'),
      render: (_val, row) => row.proxima_revisao ? formatDateOnly(row.proxima_revisao) : '—',
    },
    {
      key: 'actions',
      label: t('fin.comum.acoes'),
      render: (_val, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={t('layout.moreActions')} title={t('layout.moreActions')}>
              <IconMore className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setDetalheDialog({ open: true, plano: row })}>
               <IconView className="h-4 w-4 mr-2" /> {t('sweepDados.continuidade.visualizar')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPlanoDialog({ open: true, plano: row })}>
               <IconEdit className="h-4 w-4 mr-2" /> {t('sweepDados.continuidade.editar')}
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteConfirm({ open: true, id: row.id })}>
              <IconDelete className="h-4 w-4 mr-2" />{t('fin.comum.excluir')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  // Exportar fica no botão padrão da tabela (CSV/PDF).
  const exportarDaPagina = () => {
              exportCSV(
                [t('fin.comum.nome'), t('fin.comum.tipo'), t('fin.comum.status'), t('continuidadeComp.planoDialog.fieldSistema'), t('continuidadeComp.planoDialog.fieldCriticidade'), t('continuidadeComp.planoDialog.fieldRto'), t('continuidadeComp.planoDialog.fieldRpo'), t('fin.comum.proxRevisao'), t('fin.comum.versao'), t('fin.comum.criadoEm')],
                planosFiltrados.map((p: any) => [
                  p.nome || '', tipoMap[p.tipo] || p.tipo || '',
                  p.status ? t(`continuidadeComp.status.${p.status}`) : '',
                  p.sistema?.nome_sistema || '',
                  t(`continuidadeComp.planoDialog.criticidade.${p.criticidade || 'media'}`),
                  p.rto_horas != null ? String(p.rto_horas) : '',
                  p.rpo_horas != null ? String(p.rpo_horas) : '',
                  p.proxima_revisao ? parseDataLocal(p.proxima_revisao).toLocaleDateString(intlLocale()) : '',
                  p.versao || '',
                  p.created_at ? new Date(p.created_at).toLocaleDateString(intlLocale()) : ''
                ]),
                'continuidade_planos'
              );
            };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageHeader
        title={t('fin.continuidade.title')}
        description={t('fin.continuidade.desc')}
        actions={
          <Button onClick={() => setPlanoDialog({ open: true })}>
            <IconAdd className="h-4 w-4 mr-2" /> {t('sweepDados.continuidade.novoPlano')}
          </Button>
        }
        secondaryActions={[
        ]}
      />

      <StatStrip module="continuidade" serieTabela="continuidade_planos"
        loading={statsLoading}
        error={statsError || isError}
        items={[
          { key: 'total', label: t('cardsKpi.continuidade.totalPlanos'), value: stats?.total ?? 0, drillDown: 'continuidade', breakdown: [{ label: t('cardsKpi.sweep.continuidade.planosAtivos'), value: stats?.ativos ?? 0, tone: 'done' }, { label: t('cardsKpi.continuidade.emRevisao'), value: stats?.emRevisao ?? 0, tone: 'medium' }, { label: t('experience.stripRest'), value: Math.max(0, (stats?.total ?? 0) - ((stats?.ativos ?? 0) + (stats?.emRevisao ?? 0))), tone: 'rest' }] },
          { key: 'testes', label: t('cardsKpi.continuidade.testesRealizados'), value: stats?.testesRealizados ?? 0, drillDown: 'continuidade_testes' },
          { key: 'tarefasPendentes', label: t('cardsKpi.sweep.continuidade.tarefasPendentes'), value: stats?.tarefasPendentes ?? 0, alert: (stats?.tarefasPendentes ?? 0) > 0 ? { label: `${stats?.tarefasPendentes} · ${t('cardsKpi.sweep.continuidade.tarefasPendentes')}` } : undefined, drillDown: 'continuidade_tarefas' },
        ]}
      />

      {/* Insights Executivos */}
      {!isError && !statsError && planos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <IconCalendarClock className="h-4 w-4 text-warning" />
                 {t('sweepDados.continuidade.proximasRevisoesTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {insights.proximasRevisoes.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('fin.continuidade.semRevisoes')}</p>
              ) : (
                <ul className="space-y-2">
                  {insights.proximasRevisoes.map((p: any) => (
                    <li key={p.id} className="flex items-center justify-between text-sm">
                      <button onClick={() => setDetalheDialog({ open: true, plano: p })} className="text-left hover:text-primary truncate flex-1">
                        {p.nome}
                      </button>
                      <span className="ml-3 tabular-nums text-muted-foreground">{formatDateOnly(p.proxima_revisao)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <IconWarning className="h-4 w-4 text-destructive" />
                 {t('sweepDados.continuidade.itensAtencaoTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('fin.continuidade.semResponsavel')}</span>
                <span className={insights.semResponsavel > 0 ? 'font-medium tabular-nums text-destructive' : 'tabular-nums'}>{insights.semResponsavel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('cardsKpi.sweep.continuidade.semRto')}</span>
                <span className={insights.semRTO > 0 ? 'font-medium tabular-nums text-warning' : 'tabular-nums'}>{insights.semRTO}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{t('cardsKpi.continuidade.coberturaTestes')}</span>
                  <span className="tabular-nums">
                    {planos.length === 0
                      ? t('t4.continuidade.semTestes')
                      : t('t4.continuidade.coberturaPlanos', {
                          testados: stats?.planosTestados ?? 0,
                          total: planos.length,
                        })}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{t('t4.continuidade.coberturaRegistrosHint')}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Lista de Planos com DataTable */}
      <Card className="rounded-lg border overflow-hidden">
        <CardContent className="p-0">
          <DataTable onExport={exportarDaPagina}
            paginated
            pageSize={20}
            data={planosFiltrados}
            columns={columns}
            onRowClick={(row) => setDetalheDialog({ open: true, plano: row })}
            searchable
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder={t('fin.continuidade.buscar')}
            loading={isLoading}
            error={isError}
            onRefresh={() => void refetch()}
            emptyState={{
              icon: <IconShield className="h-8 w-8" />,
              title: t('fin.continuidade.nenhum'),
              description: t('experience.continuityFirstRun'),
              action: { label: t('sweepDados.continuidade.novoPlano'), onClick: () => setPlanoDialog({ open: true }) },
            }}
          />
        </CardContent>
      </Card>

      {/* Dialogs */}
      <PlanoDialog
        open={planoDialog.open}
        onOpenChange={o => setPlanoDialog(p => ({ ...p, open: o }))}
        plano={planoDialog.plano}
        onSuccess={refreshAll}
      />

      <PlanoDetalheDialog
        open={detalheDialog.open}
        onOpenChange={o => setDetalheDialog(p => ({ ...p, open: o }))}
        plano={detalheDialog.plano}
        onSuccess={refreshAll}
      />

      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={o => setDeleteConfirm(p => ({ ...p, open: o }))}
        title={t('fin.continuidade.excluirTitle')}
        description={t('fin.continuidade.excluirDesc')}
        confirmText={t('fin.comum.excluir')}
        cancelText={t('fin.comum.cancelar')}
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
