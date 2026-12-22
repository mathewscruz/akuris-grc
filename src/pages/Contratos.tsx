import { csvRow } from '@/lib/csv-utils';
import { OwnerCell } from '@/components/ui/owner-cell';
import { matchesSearch as matchesText } from '@/lib/search-utils';
import { readAllPages, readAllPagesByIds } from '@/lib/read-all-pages';
import { useListState } from '@/hooks/useListState';
import { QueryError } from '@/components/ui/query-error';
import { useState, useMemo, useEffect, useRef } from 'react';
import { IconHistory, IconAdd, IconSearch, IconEdit, IconDelete, IconDownload, IconUpload, IconMore, IconInfo, IconFile, IconMoney, IconTrendUp, IconOrg, IconChart, IconFlag } from '@/components/icons';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useFocusRow } from '@/hooks/useFocusRow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable, type Column } from '@/components/ui/data-table';
import { useTableSort } from '@/components/ui/sortable-table-head';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { StatStrip } from '@/components/ui/stat-strip';
import { PageHeader } from '@/components/ui/page-header';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PageSkeleton } from '@/components/ui/page-skeleton';
import { undoableAction } from '@/lib/undoable-action';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEmpresaId } from '@/hooks/useEmpresaId';
import { logger } from '@/lib/logger';
import { ContratoDialogWizard } from '@/components/contratos/ContratoDialogWizard';
import { FornecedoresManager, type FornecedoresManagerHandle } from '@/components/due-diligence/FornecedoresManager';
import { MarcosDialog } from '@/components/contratos/MarcosDialog';
import { DocumentosDialog } from '@/components/contratos/DocumentosDialog';
import { AditivosDialog } from '@/components/contratos/AditivosDialog';
import ImportContratosDialog from '@/components/contratos/ImportContratosDialog';
import RelatoriosContratos from '@/components/contratos/RelatoriosContratos';
import TemplatesContratos from '@/components/contratos/TemplatesContratos';
import { useContratosStats } from '@/hooks/useContratosStats';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useEmpresaMoeda } from '@/hooks/useEmpresaMoeda';
import { formatDateOnly, formatarDiaParaDB} from '@/lib/date-utils';
import { formatStatus } from '@/lib/text-utils';
import { ModuleBulkActionBar } from '@/components/common/ModuleBulkActionBar';
import { useBulkStatusUpdate } from '@/hooks/useBulkStatusUpdate';
import { toast as sonnerToast } from '@/lib/toast';
import { resolveContratoStatusTone, resolveCriticidadeTone } from '@/lib/status-tone';
import { estadoContrato } from '@/lib/metrics';
import { rowOpenProps } from '@/lib/row-interaction';
import { RecordDetailDrawer, recordNav } from '@/components/common/RecordDetailDrawer';
import { useContratoLigacoes } from '@/hooks/useDetalheLigacoes';
import { diasAte, estadoVencimento } from '@/lib/detalhe-alertas';
import { TrilhaAuditoria } from '@/components/common/TrilhaAuditoria';
import { useSupplierCount } from '@/hooks/useSupplierCount';

interface Contrato {
  id: string;
  numero_contrato: string;
  nome: string;
  tipo: string;
  status: string;
  valor: number;
  moeda: string;
  data_inicio: string;
  data_fim: string;
  data_assinatura: string;
  renovacao_automatica: boolean;
  prazo_renovacao: number;
  gestor_contrato: string;
  fornecedor_id: string;
  area_solicitante: string;
  objeto: string;
  observacoes: string;
  clausulas_especiais: string;
  penalidades: string;
  sla_principal: string;
  confidencial: boolean;
  fornecedores?: {
    nome: string;
    avaliacao_risco: string;
  } | null;
}

export default function Contratos() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { formatNaMoedaDo, formatSoma } = useEmpresaMoeda();
  useFocusRow();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const focoTratado = useRef<string | null>(null);
  const { empresaId } = useEmpresaId();
  const { data: supplierCount } = useSupplierCount();
  const queryClient = useQueryClient();
  const [selecionadosContratos, setSelecionadosContratos] = useState<Set<string>>(new Set());
  const bulkContratos = useBulkStatusUpdate({ table: 'contratos', queryKeys: ['contratos', 'contratos-stats'] });
  const [searchTerm, setSearchTerm] = useListState('searchTerm', '');
  const [statusFilter, setStatusFilter] = useListState('statusFilter', 'todos');
  const [tipoFilter, setTipoFilter] = useListState('tipoFilter', 'todos');
  const [selectedContrato, setSelectedContrato] = useState<Contrato | null>(null);
  const [detalheContrato, setDetalheContrato] = useState<Contrato | null>(null);
  const { data: contratoLig, isLoading: contratoLigLoading } = useContratoLigacoes(detalheContrato?.id);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [marcosDialogOpen, setMarcosDialogOpen] = useState(false);
  const [documentosDialogOpen, setDocumentosDialogOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState('contratos');
  // Cada aba tem a sua acção no cabeçalho: contrato numa, fornecedor na outra.
  const gestorFornecedores = useRef<FornecedoresManagerHandle>(null);
  const [aditivosDialogOpen, setAditivosDialogOpen] = useState(false);
  const [trilhaDialogOpen, setTrilhaDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [relatoriosOpen, setRelatoriosOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string }>({
    open: false,
    id: '',
  });
  const { toast } = useToast();
  
  // Paginação
  
  // Buscar estatísticas dos contratos
  const { data: statsContratos, isLoading: statsLoading, isError: statsError } = useContratosStats();

  // React Query para contratos
  const { data: contratos = [], isLoading: loadingContratos, isError: contractsError, refetch: retryContracts } = useQuery({
    queryKey: ['contratos', empresaId],
    queryFn: async ({ signal }) => {
      if (!empresaId) return [];
      const { data, error } = await readAllPages((from, to) => supabase
        .from('contratos')
        .select('*')
        .eq('empresa_id', empresaId)
        .order('created_at', { ascending: false }).order('id').range(from, to).abortSignal(signal), signal);

      if (error) throw error;
      
      if (data && data.length > 0) {
        const fornecedorIds = [...new Set(data.map(c => c.fornecedor_id).filter(Boolean))];
        const { data: fornecedoresData } = await readAllPagesByIds(fornecedorIds, (ids, from, to) => supabase
          .from('fornecedores')
          .select('id, nome, avaliacao_risco')
          .eq('empresa_id', empresaId).in('id', ids).order('id').range(from, to).abortSignal(signal), signal);

        return data.map(contrato => ({
          ...contrato,
          fornecedores: fornecedoresData?.find(f => f.id === contrato.fornecedor_id) || null
        })) as Contrato[];
      }
      return [];
    },
    enabled: !!empresaId,
  });

  // React Query para fornecedores
  // "Responsável" na gaveta de detalhe mostrava o UUID cru de
  // `gestor_contrato`. O mesmo campo, na tabela do Gap Analysis, resolve para
  // nome — aqui faltava o lookup.
  const { data: perfis = [], isError: profilesError, isLoading: profilesLoading, refetch: retryProfiles } = useQuery({
    queryKey: ['contratos-perfis', empresaId],
    enabled: !!empresaId,
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ signal }) => {
      const { data } = await readAllPages((from, to) => supabase
        .from('profiles')
        .select('user_id, nome, email')
        .eq('empresa_id', empresaId!).order('user_id').range(from, to).abortSignal(signal), signal);
      return data;
    },
  });
  const nomePorUsuario = useMemo(
    () => new Map(perfis.map((p) => [p.user_id, p.nome || p.email || ''])),
    [perfis],
  );

  const { data: fornecedores = [], isLoading: loadingFornecedores } = useQuery({
    queryKey: ['fornecedores', empresaId],
    queryFn: async ({ signal }) => {
      if (!empresaId) return [];
      const [{ data, error }, { data: avaliacoes, error: avaliacoesError }] = await Promise.all([
        readAllPages((from, to) => supabase
          .from('fornecedores')
          .select('*')
          .eq('empresa_id', empresaId)
          .order('nome').order('id').range(from, to).abortSignal(signal), signal),
        readAllPages((from, to) => supabase
          .from('due_diligence_assessments')
          .select('fornecedor_id, fornecedor_email')
          .eq('empresa_id', empresaId).order('id').range(from, to).abortSignal(signal), signal),
      ]);

      if (error) throw error;
      if (avaliacoesError) throw avaliacoesError;
      const fornecedoresAvaliados = new Set((avaliacoes || []).map((a) => a.fornecedor_id).filter(Boolean));
      const emailsAvaliados = new Set((avaliacoes || []).map((a) => a.fornecedor_email?.trim().toLowerCase()).filter(Boolean));
      // Esta lista alimenta o selector do wizard de contrato e o selo de risco
      // na gaveta do contrato. A contagem de contratos por fornecedor -- que a
      // antiga aba mostrava -- vive agora no gestor unico (Due Diligence).
      return (data || []).map((fornecedor) => ({
        ...fornecedor,
        _hasAssessment:
          fornecedoresAvaliados.has(fornecedor.id) ||
          (!!fornecedor.email && emailsAvaliados.has(fornecedor.email.trim().toLowerCase())),
      }));
    },
    enabled: !!empresaId,
  });

  // Aplica a aba indicada via query param (ex.: deep link da busca global).
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'fornecedores' || tab === 'contratos') {
      setCurrentTab(tab);
    }
  }, [searchParams]);

  // Deep link vindo da busca global (Cmd+K): abre o registo focado.
  useEffect(() => {
    const focusId = searchParams.get('focus');
    if (!focusId) return;
    // Cada navegação abre o registo uma só vez: sem isto, cada recarga das
    // listas voltava a abrir o painel que a pessoa já tinha fechado.
    const chave = `${location.key}:${focusId}`;
    if (focoTratado.current === chave) return;
    const contrato = contratos.find((c) => c.id === focusId);
    if (contrato) {
      focoTratado.current = chave;
      setCurrentTab('contratos');
      // Abre o detalhe (com Editar à mão), como a ligação para o fornecedor.
      setDetalheContrato(contrato);
      return;
    }
    if (fornecedores.some((f) => f.id === focusId)) {
      // O gestor de fornecedores recebe o `focoId` e abre o registo sozinho.
      setCurrentTab('fornecedores');
    }
  }, [searchParams, contratos, fornecedores, location.key]);

  const loading = loadingContratos || loadingFornecedores;

  const statsFornecedores = useMemo(() => ({
    total: fornecedores.length,
    ativos: fornecedores.filter((f) => f.status === 'ativo').length,
    nuncaAvaliados: fornecedores.filter((f) => !f._hasAssessment).length,
    incompletos: fornecedores.filter((f) =>
      !f.categoria || (!f.cnpj && f.tipo !== 'pessoa_fisica') || (!f.contato_responsavel && !f.email),
    ).length,
  }), [fornecedores]);

  const invalidateData = () => {
    queryClient.invalidateQueries({ queryKey: ['contratos'] });
    queryClient.invalidateQueries({ queryKey: ['fornecedores'] });
    queryClient.invalidateQueries({ queryKey: ['contratos-stats'] });
  };

  const handleEdit = (item: Contrato) => {
    setSelectedContrato(item);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    const targetId = deleteConfirm.id;
    setDeleteConfirm({ open: false, id: '' });
    undoableAction({
      message: t('common.contractDeleted'),
      undoLabel: t('common.undo'),
      onCommit: async () => {
        const { error } = await supabase.from('contratos').delete().eq('id', targetId).eq('empresa_id', empresaId!);
        if (error) throw error;
        invalidateData();
      },
    }).catch((error) => {
      logger.error('Erro ao excluir', { error: error instanceof Error ? error.message : String(error) });
      toast({ title: t('fin.comum.erro'), description: t('common.contractDeleteError'), variant: 'destructive' });
    });
  };


  /** Estado derivado (camada única de métricas): vencido não fica "ativo". */
  const getContratoStatusBadge = (contrato: { status: string; data_fim: string | null }) => {
    const estado = estadoContrato(contrato);
    const label = estado === 'vigente' ? 'ativo' : estado === 'a_vencer' ? 'ativo' : estado;
    return (
      <StatusBadge {...resolveContratoStatusTone(label)}>
        {formatStatus(label)}
      </StatusBadge>
    );
  };

  const getRiskBadge = (risk: string, prefixo?: string) => {
    return (
      <StatusBadge {...resolveCriticidadeTone(risk)}>
        {prefixo ? `${prefixo}: ${formatStatus(risk)}` : formatStatus(risk)}
      </StatusBadge>
    );
  };

  const handleExportCSV = () => {
    const headers = [t('fin.comum.numero'), t('fin.comum.nome'), t('fin.comum.fornecedor'), t('fin.comum.tipo'), t('fin.comum.status'), t('fin.comum.valor'), t('fin.comum.inicio'), t('fin.comum.fim')];
    const rows = filteredContratos.map(c => [
      c.numero_contrato,
      c.nome,
      c.fornecedores?.nome || '',
      c.tipo,
      c.status,
      c.valor || 0,
      c.data_inicio ? formatDateOnly(c.data_inicio) : '',
      c.data_fim ? formatDateOnly(c.data_fim) : ''
    ]);

    const csvContent = [
      headers.join(";"),
      ...rows.map(row => csvRow(row))
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `contratos_${formatarDiaParaDB(new Date())}.csv`;
    link.click();
    toast({ title: t('fin.comum.exportacaoConcluida'), description: t('fin.comum.csvBaixado') });
  };

  const filteredContratos = useMemo(() => {
    return contratos.filter(contrato => {
      const matchesSearch = matchesText(searchTerm, contrato.nome, contrato.numero_contrato, contrato.fornecedores?.nome);
      const matchesStatus = statusFilter === 'todos' || estadoContrato(contrato) === statusFilter || (statusFilter === 'ativo' && ['vigente','a_vencer'].includes(estadoContrato(contrato)));
      const matchesTipo = tipoFilter === 'todos' || contrato.tipo === tipoFilter;
      
      return matchesSearch && matchesStatus && matchesTipo;
    });
  }, [contratos, searchTerm, statusFilter, tipoFilter]);

  // Ordenação A-Z / Z-A
  const contratoAccessors = useMemo(() => ({
    fornecedor: (c: any) => c.fornecedores?.nome ?? '',
    valor: (c: any) => (c.valor === null || c.valor === undefined ? null : Number(c.valor)),
  }), []);
  const { sorted: sortedContratos, sort: sortContratos, toggleSort: toggleSortContratos } = useTableSort(filteredContratos as any[], contratoAccessors);

  /*
    A paginacao manual saiu -- o `DataTable` traz a sua, ja traduzida.

    A ORDENACAO fica, e e de proposito. `useTableSort` leva acessadores para
    os campos que nao existem na linha: "fornecedor" vem de
    `c.fornecedores.nome`, e "valor" tem de ser comparado como numero e nao
    como texto. Deixar o `DataTable` ordenar sozinho -- ele le
    `item[coluna.key]` -- faria a coluna Fornecedor deixar de ordenar e a
    coluna Valor ordenar 1000 antes de 900.
  */

  if (contractsError || profilesError) return <QueryError onRetry={() => { void retryContracts(); void retryProfiles(); }} />;

  if (loading) {
    return <PageSkeleton />;
  }

  /*
    Contratos era a ultima tabela artesanal do produto -- Table cru, com a sua
    propria ordenacao, a sua propria paginacao e a sua propria barra de
    ferramentas. Custava tres coisas:

     · **No telemovel era ilegivel.** O `DataTable` troca a tabela por cartoes
       abaixo de `md`; aqui a tabela ficava, espremida em 375px, com os
       cabecalhos a partirem-se numa coluna de letras -- "N O M E",
       "F O R N E C E D O R" -- e o texto das celulas cortado a meio da
       palavra: "Lice/ncia/men/to M36/5".
     · **A paginacao estava so em portugues.** "Mostrando 1 a 10 de 3" era
       texto cravado, fora do `t()`.
     · Um segundo sitio para corrigir sempre que a tabela do produto muda.
  */
  const colunasContratos: Column<any>[] = [
    {
      key: 'nome',
      label: t('fin.comum.nome'),
      sortable: true,
      render: (_: any, c: any) => (
        <div>
          <div className="font-medium">{c.nome}</div>
          <div className="text-sm text-muted-foreground">{c.numero_contrato}</div>
        </div>
      ),
    },
    {
      key: 'fornecedor',
      label: t('fin.comum.fornecedor'),
      sortable: true,
      render: (_: any, c: any) => c.fornecedores?.nome && c.fornecedor_id ? <button type="button" className="text-left text-muted-foreground hover:text-primary hover:underline" onClick={event => { event.stopPropagation(); navigate(`/due-diligence?fornecedor=${encodeURIComponent(c.fornecedor_id)}`); }}>{c.fornecedores.nome}</button> : '—',
    },
    {
      key: 'status',
      label: t('fin.comum.status'),
      sortable: true,
      render: (_: any, c: any) => getContratoStatusBadge(c),
    },
    {
      key: 'gestor_contrato',
      label: t('experience.assignedTo'),
      mobilePriority: 2,
      render: (_: any, c: any) => <OwnerCell name={nomePorUsuario.get(c.gestor_contrato)} emptyLabel={t('experience.notAssigned')} />,
    },
    {
      key: 'tipo',
      label: t('fin.comum.tipo'),
      sortable: true,
      render: (_: any, c: any) => (
        <span className="text-muted-foreground">{formatStatus(c.tipo)}</span>
      ),
    },
    {
      key: 'valor',
      label: t('fin.comum.valor'),
      sortable: true,
      /* A moeda DO CONTRATO, não a da empresa: os três contratos desta
         base estão gravados em BRL e a coluna mostrava-os com «€». */
      render: (_: any, c: any) => (c.valor != null ? formatNaMoedaDo(Number(c.valor), c.moeda) : 'N/A'),
    },
    {
      key: 'data_fim',
      label: t('cardsKpi.sweep.contratos.vencimento'),
      sortable: true,
      render: (_: any, c: any) => (
        <span className="whitespace-nowrap">{formatDateOnly(c.data_fim)}</span>
      ),
    },
    {
      key: 'acoes',
      label: t('fin.comum.acoes'),
      render: (_: any, contrato: any) => (
        <div className="flex items-center justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" onClick={(e) => e.stopPropagation()} aria-label={t('layout.moreActions')} title={t('layout.moreActions')}>
                <IconMore className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onClick={() => handleEdit(contrato)}>
                <IconEdit className="mr-2 h-4 w-4" />
                {t('sweepDados.contratos.editar')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => { setSelectedContrato(contrato); setDocumentosDialogOpen(true); }}>
                <IconFile className="mr-2 h-4 w-4" />
                {t('sweepDados.contratos.documentos')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSelectedContrato(contrato); setMarcosDialogOpen(true); }}>
                <IconFlag className="mr-2 h-4 w-4" />
                {t('sweepDados.contratos.marcos')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSelectedContrato(contrato); setTrilhaDialogOpen(true); }}>
                <IconHistory className="mr-2 h-4 w-4" />{t('fin.contratos.trilhaAuditoria')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setSelectedContrato(contrato); setAditivosDialogOpen(true); }}>
                <IconAdd className="mr-2 h-4 w-4" />
                {t('sweepDados.contratos.aditivos')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDelete(contrato.id)}
                className="text-destructive"
              >
                <IconDelete className="mr-2 h-4 w-4" />{t('fin.comum.excluir')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];


  return (
    <TooltipProvider>
      <div className="space-y-6">
        <PageHeader
          title={t('modules.contratos.title')}
          description={t('modules.contratos.description')}
          actions={
            currentTab === 'contratos' ? (
              <Button onClick={() => { setSelectedContrato(null); setDialogOpen(true); }}>
                <IconAdd className="h-4 w-4 mr-2" />
                {t('fin.contratos.novo')}
              </Button>
            ) : (
              <Button onClick={() => gestorFornecedores.current?.abrirNovo()}>
                <IconAdd className="h-4 w-4 mr-2" />
                {t('fin.fornecedores.novo')}
              </Button>
            )
          }
          secondaryActions={currentTab === 'contratos' ? [
            { label: t('cardsKpi.denuncias.relatorios'), icon: <IconChart className="h-4 w-4" />, onClick: () => setRelatoriosOpen(true) },
            { label: t('modules.dueDiligence.templates'), icon: <IconFile className="h-4 w-4" />, onClick: () => setTemplatesOpen(true) },
            { label: t('p3Import.importButtonLabel'), icon: <IconUpload className="h-4 w-4" />, onClick: () => setImportDialogOpen(true), separatorBefore: true },
          ] : []}
        />

        <Tabs value={currentTab} onValueChange={setCurrentTab}>
          <TabsList moduleTitle={t('modules.contratos.title')}>
            {/*
              O nome da aba fica, tambem no telemovel.

              Escondia-se com `hidden sm:inline` e sobrava um icone de 25px de
              largura: pequeno demais para o polegar, e sem palavra que diga se
              aquilo e «Contratos» ou «Fornecedores» -- duas coisas que o mesmo
              icone nao distingue. Duas abas com nome cabem folgadas em 375px, e
              a `TabsList` ja rola na horizontal se algum dia nao couberem.
            */}
            <TabsTrigger value="contratos" count={contratos.length} className="flex items-center gap-2">
              <IconFile className="h-4 w-4" />
              <span>{t('cardsKpi.sweep.contratos.contratos')}</span>
            </TabsTrigger>
            <TabsTrigger value="fornecedores" count={supplierCount ?? undefined} className="flex items-center gap-2">
              <IconOrg className="h-4 w-4" />
              <span>{t('cardsKpi.sweep.contratos.fornecedores')}</span>
            </TabsTrigger>
          </TabsList>

        {currentTab === 'contratos' ? <StatStrip module="contratos" serieTabela="contratos"
          loading={statsLoading}
          error={statsError}
          items={[
            {
              key: 'total',
              label: t('cardsKpi.contratos.totalContratos'),
              value: statsContratos?.total || 0,
              drillDown: 'contratos',
            },
            {
              key: 'valor',
              label: t('cardsKpi.contratos.valorVigente'),
              /* Uma soma por moeda. Somar BRL com EUR e carimbar «€» dá
                 um número que não é nenhum dos dois. */
              value: formatSoma(statsContratos?.valorTotalPorMoeda, true),
              hint: t('cardsKpi.contratos.valorVigenteHint'),
              drillDown: 'contratos_vigentes',
            },
            {
              key: 'valorVencido',
              label: t('cardsKpi.contratos.valorVencido'),
              value: formatSoma(
                statsContratos?.valorVencidoPorMoeda,
                true,
                statsContratos?.valorTotalPorMoeda,
              ),
              tone: (statsContratos?.valorVencido || 0) > 0 ? 'destructive' : undefined,
              hint: t('cardsKpi.contratos.valorVencidoHint'),
              drillDown: 'contratos_vencidos',
            },
            {
              key: 'vencendo',
              label: t('cardsKpi.sweep.contratos.vencimentos'),
              value: statsContratos?.vencendo30Dias || 0,
              tone: 'warning',
              hint: t('fin.comum.proximos30'),
              drillDown: 'contratos_vencendo',
            },
            {
              key: 'renovacao',
              label: t('fin.contratos.renovacaoAutomatica'),
              value: statsContratos?.renovacaoAutomatica || 0,
              drillDown: 'contratos_renovacao',
            },
          ]}
        /> : <StatStrip module="contratos"
          loading={loadingFornecedores}
          items={[
            { key: 'fornecedores', label: t('cardsKpi.contratos.fornecedoresTotal'), value: statsFornecedores.total },
            { key: 'fornecedoresAtivos', label: t('cardsKpi.contratos.fornecedoresAtivos'), value: statsFornecedores.ativos },
            {
              key: 'nuncaAvaliados',
              label: t('cardsKpi.contratos.fornecedoresNuncaAvaliados'),
              value: statsFornecedores.nuncaAvaliados,
              tone: statsFornecedores.nuncaAvaliados > 0 ? 'warning' : undefined,
            },
            {
              key: 'cadastroIncompleto',
              label: t('cardsKpi.contratos.fornecedoresIncompletos'),
              value: statsFornecedores.incompletos,
              tone: statsFornecedores.incompletos > 0 ? 'warning' : undefined,
            },
          ]}
        />}

        <RelatoriosContratos open={relatoriosOpen} onOpenChange={setRelatoriosOpen} hideTrigger />
        <TemplatesContratos open={templatesOpen} onOpenChange={setTemplatesOpen} hideTrigger />

        {/* Tabs */}

          <TabsContent value="contratos" className="space-y-4">
            <Card className="rounded-lg border overflow-hidden">
              <CardContent className="p-0">
                <DataTable
                  data={sortedContratos}
                  columns={colunasContratos}
                  selectable
                  selectedIds={selecionadosContratos}
                  onSelectionChange={setSelecionadosContratos}
                  sortField={sortContratos?.field}
                  sortDirection={sortContratos?.direction}
                  onSort={toggleSortContratos}
                  loading={loadingContratos || profilesLoading}
                  onRowClick={(c) => setDetalheContrato(c)}
                  onExport={handleExportCSV}
                  searchValue={searchTerm}
                  onSearchChange={setSearchTerm}
                  searchPlaceholder={t('fin.contratos.buscar')}
                  filters={[
                    {
                      key: 'status',
                      label: t('fin.comum.status'),
                      value: statusFilter,
                      onChange: setStatusFilter,
                      options: [
                        { value: 'todos', label: t('campos.filtros.todos') },
                        { value: 'ativo', label: t('campos.opcoes.ativo') },
                        { value: 'a_vencer', label: t('fin.contratos.aVencer') },
                        { value: 'vencido', label: t('campos.opcoes.vencido') },
                        { value: 'rascunho', label: t('campos.opcoes.rascunho') },
                        { value: 'negociacao', label: t('fin.contratos.negociacao') },
                        { value: 'aprovacao', label: t('fin.comum.aprovacao') },
                        { value: 'suspenso', label: t('campos.opcoes.suspenso') },
                        { value: 'encerrado', label: t('campos.opcoes.encerrado') },
                      ],
                    },
                    {
                      key: 'tipo',
                      label: t('fin.comum.tipo'),
                      value: tipoFilter,
                      onChange: setTipoFilter,
                      options: [
                        { value: 'todos', label: t('campos.filtros.todos') },
                        { value: 'servicos', label: t('campos.opcoes.servicos') },
                        { value: 'licenciamento', label: t('campos.opcoes.licenciamento') },
                        { value: 'manutencao', label: t('fin.comum.manutencao') },
                        { value: 'consultoria', label: t('campos.opcoes.consultoria') },
                        { value: 'produto', label: t('campos.opcoes.produto') },
                      ],
                    },
                  ]}
                  emptyState={{
                    icon: <IconFile className="h-8 w-8" />,
                    title: t('fin.contratos.nenhum'),
                    description: t('cardsKpi.contratos.emptyContratos'),
                    action: {
                      label: t('fin.contratos.novo'),
                      onClick: () => { setSelectedContrato(null); setDialogOpen(true); },
                    },
                  }}
                  paginated
                  pageSize={10}
                />
              </CardContent>
            </Card>
            <ModuleBulkActionBar
              selectedCount={selecionadosContratos.size}
              busy={bulkContratos.busy}
              statusOptions={[
                { value: 'rascunho', label: t('campos.opcoes.rascunho') },
                { value: 'ativo', label: t('campos.opcoes.ativo') },
                { value: 'suspenso', label: t('campos.opcoes.suspenso') },
                { value: 'encerrado', label: t('campos.opcoes.encerrado') },
              ]}
              onStatusChange={async (status) => {
                if (await bulkContratos.apply([...selecionadosContratos], status)) setSelecionadosContratos(new Set());
              }}
              onExport={() => {
                const escolhidos = sortedContratos.filter((c: any) => selecionadosContratos.has(c.id));
                const headers = [t('fin.comum.numero'), t('fin.comum.nome'), t('fin.comum.fornecedor'), t('fin.comum.tipo'), t('fin.comum.status'), t('fin.comum.valor'), t('fin.comum.inicio'), t('fin.comum.fim')];
                const rows = escolhidos.map((c: any) => [
                  c.numero_contrato, c.nome, c.fornecedores?.nome || '', c.tipo, c.status,
                  c.valor || 0,
                  c.data_inicio ? formatDateOnly(c.data_inicio) : '',
                  c.data_fim ? formatDateOnly(c.data_fim) : ''
                ]);
                const csvContent = [headers.join(";"), ...rows.map((row: any[]) => csvRow(row))].join("\n");
                const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = `contratos_selecionados_${formatarDiaParaDB(new Date())}.csv`;
                link.click();
                sonnerToast.success(t('bulkActions.exported', { count: escolhidos.length }));
              }}
              onClear={() => setSelecionadosContratos(new Set())}
            />
          </TabsContent>

          {/* Fornecedores Tab */}
          <TabsContent value="fornecedores" className="space-y-4">
            {/*
              Um só gestor de fornecedores, partilhado com Due Diligence: mesma
              tabela, consulta à Receita, PJ/PF e avaliação de risco. O `focoId`
              vindo da busca global abre o fornecedor pedido. As avaliações de
              due diligence ficam no seu módulo — aqui não se injectam acções.
            */}
            <FornecedoresManager
              ref={gestorFornecedores}
              headerSearch={searchTerm}
              onHeaderSearchChange={setSearchTerm}
              botaoNovoNoCabecalho
              focoId={searchParams.get('focus')}
              focoChave={location.key}
            />
          </TabsContent>

        </Tabs>

        {/* Dialogs */}
        <ContratoDialogWizard
          contrato={selectedContrato}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSuccess={invalidateData}
          fornecedores={fornecedores}
        />


        <MarcosDialog
          contrato={selectedContrato}
          open={marcosDialogOpen}
          onOpenChange={setMarcosDialogOpen}
        />

        <DocumentosDialog
          contrato={selectedContrato}
          open={documentosDialogOpen}
          onOpenChange={setDocumentosDialogOpen}
        />

        <AditivosDialog
          contrato={selectedContrato}
          open={aditivosDialogOpen}
          onOpenChange={setAditivosDialogOpen}
        />

        <ImportContratosDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          onSuccess={invalidateData}
        />

        {selectedContrato && (
          <TrilhaAuditoria
            open={trilhaDialogOpen}
            onOpenChange={setTrilhaDialogOpen}
            registroId={selectedContrato.id}
            registroNome={selectedContrato.nome}
            tabela="contratos"
          />
        )}

        <ConfirmDialog
          open={deleteConfirm.open}
          onOpenChange={(open) => setDeleteConfirm(prev => ({ ...prev, open }))}
          title={t('sweepDados.contratos.excluirTitleContrato')}
          description={t('sweepDados.contratos.excluirDescContrato')}
          confirmText={t('fin.comum.excluir')}
          variant="destructive"
          onConfirm={confirmDelete}
        />
        <RecordDetailDrawer
          open={!!detalheContrato}
          onOpenChange={(o) => !o && setDetalheContrato(null)}
          icon={IconFile}
          eyebrow={t('detalheRegisto.eyContrato')}
          code={detalheContrato?.numero_contrato}
          title={detalheContrato?.nome}
          subtitle={detalheContrato?.fornecedores?.nome}
          {...recordNav(sortedContratos as Contrato[], detalheContrato, setDetalheContrato)}
          badges={detalheContrato ? (
            <>
              {getContratoStatusBadge(detalheContrato)}
              {/* O risco é do FORNECEDOR, não do contrato — sem o prefixo, um
                  "Baixo" ao lado do nome do contrato lia-se como risco dele. */}
              {detalheContrato.fornecedores?.avaliacao_risco
                ? getRiskBadge(detalheContrato.fornecedores.avaliacao_risco, t('fin.contratos.riscoFornecedor'))
                : null}
            </>
          ) : undefined}
          actions={detalheContrato ? (
            <div>
              <Button size="sm" onClick={() => { const c = detalheContrato; setDetalheContrato(null); handleEdit(c); }}>
                <IconEdit className="mr-2 h-4 w-4" />{t('fin.comum.editar')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setSelectedContrato(detalheContrato); setTrilhaDialogOpen(true); }}>
                <IconHistory className="mr-2 h-4 w-4" />{t('detalheRegisto.atividade')}
              </Button>
            </div>
          ) : undefined}
          kpis={detalheContrato ? (() => {
            const dias = diasAte(detalheContrato.data_fim);
            const pend = (contratoLig?.marcos || []).filter((m: any) => !m.data_realizada && m.status !== 'concluido').length;
            return [
              { label: t('detalheRegisto.kValor'), value: detalheContrato.valor != null ? formatNaMoedaDo(detalheContrato.valor, (detalheContrato as any).moeda) : '—' },
              { label: t('detalheRegisto.kDiasFim'), value: dias == null ? '—' : dias, tone: dias == null ? 'neutral' : dias < 0 ? 'danger' : dias <= 60 ? 'warning' : 'neutral' },
              { label: t('detalheRegisto.kAditivos'), value: contratoLig?.aditivos.length ?? '—' },
              { label: t('detalheRegisto.kMarcos'), value: contratoLig ? pend : '—', tone: pend > 0 ? 'warning' : 'neutral' },
            ] as any;
          })() : undefined}
          alert={detalheContrato && detalheContrato.status !== 'encerrado' ? (() => {
            const e = estadoVencimento(detalheContrato.data_fim);
            const d = diasAte(detalheContrato.data_fim) ?? 0;
            if (e === 'vencido') return { tone: 'danger' as const, title: t('detalheRegisto.alertaVencido'), body: t('detalheRegisto.alertaVencidoBody', { n: -d }) };
            if (e === 'aVencer') return { tone: 'warning' as const, title: t('detalheRegisto.alertaAVencer', { n: d }), body: t('detalheRegisto.alertaAVencerBody') };
            return null;
          })() : null}
          sections={detalheContrato ? [
            { title: t('detalheRegisto.secIdentificacao'), fields: [
              { label: t('fin.comum.fornecedor'), value: detalheContrato.fornecedores?.nome },
              { label: t('fin.comum.tipo'), value: formatStatus(detalheContrato.tipo) },
              { label: t('detalheRegisto.responsavel'), value: detalheContrato.gestor_contrato ? (nomePorUsuario.get(detalheContrato.gestor_contrato) || detalheContrato.gestor_contrato) : null },
              { label: t('trilhaCampos.areaSolicitante'), value: (detalheContrato as any).area_solicitante },
              { label: t('trilhaCampos.sla'), value: (detalheContrato as any).sla_principal, full: true },
            ] },
            { title: t('detalheRegisto.secPrazos'), fields: [
              { label: t('fin.comum.dataInicio'), value: detalheContrato.data_inicio ? formatDateOnly(detalheContrato.data_inicio) : null },
              { label: t('detalheRegisto.dataFim'), value: detalheContrato.data_fim ? formatDateOnly(detalheContrato.data_fim) : null },
              { label: t('trilhaCampos.dataAssinatura'), value: (detalheContrato as any).data_assinatura ? formatDateOnly((detalheContrato as any).data_assinatura) : null },
              { label: t('detalheRegisto.kRenovacao'), value: (detalheContrato as any).renovacao_automatica == null ? null : t((detalheContrato as any).renovacao_automatica ? 'detalheRegisto.sim' : 'detalheRegisto.nao') },
            ] },
            { title: t('detalheRegisto.secDescricao'), fields: [
              { label: t('fin.contratos.objeto'), value: detalheContrato.objeto, full: true },
              { label: t('detalheRegisto.observacoes'), value: detalheContrato.observacoes, full: true },
            ] },
          ] : undefined}
          linksLoading={contratoLigLoading}
          links={detalheContrato ? [
            { title: t('detalheRegisto.grpFornecedor'), items: detalheContrato.fornecedor_id && detalheContrato.fornecedores?.nome ? [{ id: detalheContrato.fornecedor_id, label: detalheContrato.fornecedores.nome, href: `/contratos?tab=fornecedores&focus=${detalheContrato.fornecedor_id}` }] : [] },
            { title: t('detalheRegisto.grpAditivos'), items: (contratoLig?.aditivos || []).map((a: any) => ({ id: a.id, label: `${a.numero_aditivo || ''} · ${formatStatus(a.tipo)}`, meta: [formatStatus(a.status), a.valor_novo != null ? formatNaMoedaDo(a.valor_novo, (detalheContrato as any).moeda) : null].filter(Boolean).join(' · ') })) },
            { title: t('detalheRegisto.grpMarcos'), items: (contratoLig?.marcos || []).map((m: any) => ({ id: m.id, label: m.nome, meta: [m.data_prevista ? formatDateOnly(m.data_prevista) : null, formatStatus(m.status), m.valor != null ? formatNaMoedaDo(m.valor, (detalheContrato as any).moeda) : null].filter(Boolean).join(' · ') })) },
          ] : undefined}
          timeline={(contratoLig?.aditivos || []).map((a: any) => ({ date: a.data_assinatura || a.created_at, title: `${t('detalheRegisto.grpAditivos')} ${a.numero_aditivo || ''}`, detail: formatStatus(a.tipo) }))}
          createdAt={(detalheContrato as any)?.created_at}
          updatedAt={(detalheContrato as any)?.updated_at}
        />

      </div>
    </TooltipProvider>
  );
}
