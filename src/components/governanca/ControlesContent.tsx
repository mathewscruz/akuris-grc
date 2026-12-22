import { csvRow } from '@/lib/csv-utils';
import { OwnerCell } from '@/components/ui/owner-cell';
import { matchesSearch as matchesText } from '@/lib/search-utils';
import { loadControls } from '@/lib/queries/controls';
import { readAllPages, readAllPagesByIds } from '@/lib/read-all-pages';
import { QueryError } from '@/components/ui/query-error';
import { useListState } from '@/hooks/useListState';
import { useState, useEffect, useMemo } from "react";
import { IconAdd, IconFilter, IconEdit, IconDelete, IconDownload, IconMore, IconSuccess, IconWarning, IconTime, IconShield, IconChart, IconTest, IconLink, IconTag } from '@/components/icons';
import { createPortal } from "react-dom";
import { useEmpresaId } from '@/hooks/useEmpresaId';
import { useLocation, useSearchParams } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ControleDialog from "@/components/controles/ControleDialog";
import { ControleDetalheDialog } from "@/components/controles/ControleDetalheDialog";
import CategoriasDialog from "@/components/controles/CategoriasDialog";
import TestesDialog from "@/components/controles/TestesDialog";
import ControlesVinculacaoDialog from "@/components/controles/ControlesVinculacaoDialog";
import { RelatoriosDialog } from "@/components/controles/RelatoriosDialog";
import { useControlesStats } from "@/hooks/useControlesStats";
import { StatStrip } from "@/components/ui/stat-strip";
import {
  DropdownMenu as ActionsMenu,
  DropdownMenuContent as ActionsMenuContent,
  DropdownMenuItem as ActionsMenuItem,
  DropdownMenuTrigger as ActionsMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { DataTable } from "@/components/ui/data-table";
import ConfirmDialog from '@/components/ConfirmDialog';
import { capitalizeText, formatStatus } from '@/lib/text-utils';
import { StatusBadge } from '@/components/ui/status-badge';
import { resolveCriticidadeTone, resolveControleStatusTone, resolveControleTipoTone } from '@/lib/status-tone';
import { resultadoTesteLabel, resultadoTesteTone } from '@/lib/controle-testes';
import { criticidadeControle } from '@/lib/metrics/controles';
import { shortControleId } from '@/lib/controle-id';
import { ModuleBulkActionBar } from '@/components/common/ModuleBulkActionBar';
import { useBulkStatusUpdate } from '@/hooks/useBulkStatusUpdate';
import { toast as sonnerToast } from '@/lib/toast';
import { formatDateOnly, parseDataLocal, formatarDiaParaDB} from '@/lib/date-utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { compararEscala } from '@/lib/ordem-de-escala';
import { usePermissions } from '@/hooks/usePermissions';
import { exigirLinhas } from '@/lib/supabase-write';
import { logger } from '@/lib/logger';

interface Controle {
  id: string;
  codigo?: string;
  nome: string;
  descricao?: string;
  tipo: string;
  processo?: string;
  area?: string;
  responsavel_id?: string;
  responsavel_nome?: string;
  responsavel_foto?: string;
  frequencia?: string;
  status: string;
  criticidade: string;
  data_implementacao?: string;
  proxima_avaliacao?: string;
  categoria?: {
    nome: string;
    cor: string;
  };
  testesCount?: number;
  ultimoResultado?: string | null;
}

interface Categoria {
  id: string;
  nome: string;
  descricao?: string;
  cor: string;
}

export default function ControlesContent({ actionsSlot, headerSearch, onHeaderSearchChange }: { actionsSlot?: HTMLElement | null; headerSearch?: string; onHeaderSearchChange?: (value: string) => void } = {}) {
  const { t } = useLanguage();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [controleDialogOpen, setControleDialogOpen] = useState(false);
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const bulk = useBulkStatusUpdate({ table: 'controles', queryKeys: ['controles'] });
  const [categoriasDialogOpen, setCategoriasDialogOpen] = useState(false);
  const [testesDialogOpen, setTestesDialogOpen] = useState(false);
  const [vinculacaoDialogOpen, setVinculacaoDialogOpen] = useState(false);
  const [relatoriosDialogOpen, setRelatoriosDialogOpen] = useState(false);
  const [editingControle, setEditingControle] = useState<Controle | null>(null);
  const [selectedControleForTests, setSelectedControleForTests] = useState<Controle | null>(null);
  const [selectedControleForVinculacao, setSelectedControleForVinculacao] = useState<Controle | null>(null);
  const [selectedControleForDetail, setSelectedControleForDetail] = useState<Controle | null>(null);
  const [detalheDialogOpen, setDetalheDialogOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; controleId: string }>({
    open: false,
    controleId: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useListState<string>('statusFilter', "todos");
  const [tipoFilter, setTipoFilter] = useListState<string>('tipoFilter', "todos");
  const [criticidadeFilter, setCriticidadeFilter] = useListState<string>('criticidadeFilter', "todos");
  const [auditoriaFilter, setAuditoriaFilter] = useListState<string>('auditoriaFilter', "todas");
  const [localSearch, setLocalSearch] = useListState<string>('searchValue', "");
  const searchValue = headerSearch ?? localSearch;
  const setSearchValue = onHeaderSearchChange ?? setLocalSearch;
  const [sortField, setSortField] = useListState<string>('sortField', "nome");
  const [sortDirection, setSortDirection] = useListState<'asc' | 'desc'>('sortDirection', 'asc');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { empresaId } = useEmpresaId();
  const { canCreate, canUpdate, canDelete } = usePermissions();
  const podeCriarControle = canCreate('controles');
  const podeEditarControle = canUpdate('controles');
  const podeExcluirControle = canDelete('controles');
  
  // Handle sorting
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  // Buscar estatísticas dos controles
  const { data: stats, isLoading: statsLoading, isError: statsError, refetch: retryStats } = useControlesStats();

  // Buscar auditorias para o filtro
  const { data: auditorias = [], isError: auditOptionsError, isLoading: auditOptionsLoading, refetch: retryAuditOptions } = useQuery({
    queryKey: ['auditorias-lista', empresaId],
    queryFn: async ({ signal }) => {
      const { data } = await readAllPages((from, to) => supabase
        .from('auditorias')
        .select('id, nome')
        .eq('empresa_id', empresaId!)
         .order('nome').order('id').range(from, to).abortSignal(signal), signal);
      return data;
    },
    enabled: !!empresaId,
  });

  // The loader rejects partial data instead of turning failed tests into "no tests".
  const { data: controles = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['controles', empresaId],
    queryFn: async ({ signal }) => await loadControls(empresaId!, signal) as Controle[],
    enabled: !!empresaId,
  });

  // Buscar vínculos controles-auditorias (filtrado pelos controles da empresa)
  const controleIds = useMemo(() => controles.map(c => c.id), [controles]);
  const { data: vinculos = [], isError: linksError, isLoading: linksLoading, refetch: retryLinks } = useQuery({
    queryKey: ['controles-auditorias-vinculos', empresaId, controleIds],
    queryFn: async ({ signal }) => {
      if (controleIds.length === 0) return [];
      const { data } = await readAllPagesByIds(controleIds, (ids, from, to) => supabase
        .from('controles_auditorias')
        .select('controle_id, auditoria_id')
        .in('controle_id', ids).order('id').range(from, to).abortSignal(signal), signal);
      return data || [];
    },
    enabled: !!empresaId && controleIds.length > 0
  });

  // Detectar se veio com itemId do dashboard
  useEffect(() => {
    const itemId = location.state?.itemId;
    if (itemId && controles.length > 0) {
      const controle = controles.find(c => c.id === itemId);
      if (controle) {
        setEditingControle(controle);
        setControleDialogOpen(true);
        // Limpar o state para evitar reaberturas
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state, controles]);

  // Detectar parâmetro de controle na URL (deep link do e-mail)
  useEffect(() => {
    // `?controle=` vem do e-mail; `?focus=` vem das gavetas de KPI. Duas
    // grafias para a mesma coisa, e a página só reconhecia uma.
    const controleId = searchParams.get('controle') ?? searchParams.get('focus');
    if (controleId && controles.length > 0) {
      const controle = controles.find(c => c.id === controleId);
      if (controle) {
        setSelectedControleForDetail(controle);
        setDetalheDialogOpen(true);
        // Limpar o parâmetro da URL para evitar reabrir em refresh
        searchParams.delete('controle');
        searchParams.delete('focus');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, controles, setSearchParams]);

  // Buscar categorias filtradas por empresa
  const { data: categorias = [], isError: categoriesError, isLoading: categoriesLoading, refetch: retryCategories } = useQuery({
    queryKey: ['controles_categorias', empresaId],
    queryFn: async ({ signal }) => {
      const { data, error } = await readAllPages((from, to) => supabase
        .from('controles_categorias')
        .select('*')
        .eq('empresa_id', empresaId!)
        .order('nome').order('id').range(from, to).abortSignal(signal), signal);
      
      if (error) throw error;
      return data as Categoria[];
    },
    enabled: !!empresaId
  });

  // Deletar controle
  const deleteControleMutation = useMutation({
    mutationFn: async (id: string) => {
      await exigirLinhas(
        supabase
          .from('controles')
          .delete()
          .eq('id', id)
          .select('id'),
        'SEM_PERMISSAO_OU_CONTROLE_INEXISTENTE',
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['controles'] });
      queryClient.invalidateQueries({ queryKey: ['controles-stats'] });
      queryClient.invalidateQueries({ queryKey: ['controles-auditorias-vinculos'] });
      queryClient.invalidateQueries({ queryKey: ['auditoria-itens'] });
      queryClient.invalidateQueries({ queryKey: ['auditorias-counts'] });
      queryClient.invalidateQueries({ queryKey: ['auditoria-itens-count'] });
      queryClient.invalidateQueries({ queryKey: ['controles-vinculados'] });
      queryClient.invalidateQueries({ queryKey: ['planos-acao-auditorias'] });
      queryClient.invalidateQueries({ queryKey: ['drill-down', 'auditorias_itens'] });
      queryClient.invalidateQueries({ queryKey: ['entity-options', 'auditoria_item'] });
      queryClient.invalidateQueries({ queryKey: ['global-search'] });
      toast({
        title: t("governancaComp.controles.toastDeletedTitle"),
        description: t("governancaComp.controles.toastDeletedDesc"),
      });
    },
    onError: (error: unknown) => {
      const details = error && typeof error === 'object' ? error as Record<string, unknown> : {};
      const code = typeof details.code === 'string' ? details.code : '';
      const message = typeof details.message === 'string'
        ? details.message
        : error instanceof Error ? error.message : String(error);
      const semPermissao = code === '42501' || message.includes('SEM_PERMISSAO');
      const aindaVinculado = code === '23503';

      logger.error('Erro ao excluir controle', {
        code,
        error: message,
        module: 'controles',
      });
      toast({
        title: t("governancaComp.controles.toastErrorTitle"),
        description: semPermissao
          ? t("governancaComp.controles.toastErrorPermission")
          : aindaVinculado
            ? t("governancaComp.controles.toastErrorLinked")
            : t("governancaComp.controles.toastErrorDesc"),
        variant: "destructive",
      });
    }
  });

  const handleEdit = (controle: Controle) => {
    setEditingControle(controle);
    setControleDialogOpen(true);
  };

  const handleOpenDetail = (controle: Controle) => {
    setSelectedControleForDetail(controle);
    setDetalheDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteConfirm({ open: true, controleId: id });
  };

  const confirmDelete = () => {
    deleteControleMutation.mutate(deleteConfirm.controleId);
    setDeleteConfirm({ open: false, controleId: '' });
  };

  // Filter and sort data
  const sortedControles = useMemo(() => {
    const filtered = controles.filter(controle => {
      const matchStatus = statusFilter === "todos" || controle.status === statusFilter;
      const matchTipo = tipoFilter === "todos" || controle.tipo === tipoFilter;
      // O banco guarda 'alta'/'media' (feminino) e o combo oferece a escala canónica
      // ('alto'/'medio'): comparar o valor cru devolvia sempre zero resultados.
      const matchCriticidade = criticidadeFilter === "todos" || criticidadeControle(controle) === criticidadeFilter;
      const matchAuditoria = auditoriaFilter === "todas" || 
        vinculos.some(v => v.controle_id === controle.id && v.auditoria_id === auditoriaFilter);
      const matchSearch = matchesText(searchValue, controle.codigo, controle.nome, controle.descricao);
      
      return matchStatus && matchTipo && matchCriticidade && matchAuditoria && matchSearch;
    });

    return filtered.sort((a, b) => {
      let aVal: any = a[sortField as keyof Controle];
      let bVal: any = b[sortField as keyof Controle];
      
      // Tratamento especial para datas
      if (sortField === 'proxima_avaliacao' || sortField === 'data_implementacao') {
        aVal = aVal ? new Date(aVal as string).getTime() : 0;
        bVal = bVal ? new Date(bVal as string).getTime() : 0;
      }
      
      // Tratamento para categoria (objeto aninhado)
      if (sortField === 'categoria') {
        aVal = a.categoria?.nome || '';
        bVal = b.categoria?.nome || '';
      }
      
      // Tratamento para responsável
      if (sortField === 'responsavel') {
        aVal = a.responsavel_nome || '';
        bVal = b.responsavel_nome || '';
      }
      
      /* Crítico > Alto > Médio > Baixo. Por alfabeto, «do mais crítico para o
         menos» devolvia «Médio, Crítico, Crítico, Alto» — M > C > A > B. */
      const escala = compararEscala(aVal, bVal);
      if (escala !== null) return sortDirection === 'asc' ? escala : -escala;

      // Comparação
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [controles, sortField, sortDirection, statusFilter, tipoFilter, criticidadeFilter, auditoriaFilter, vinculos, searchValue]);

  /** Filtro ou pesquisa activos: o estado vazio tem de dizer "nada encontrado",
   *  e não "comece por criar" — a base pode estar cheia. */
  const filtrosAtivos =
    statusFilter !== "todos" ||
    tipoFilter !== "todos" ||
    criticidadeFilter !== "todos" ||
    auditoriaFilter !== "todas" ||
    searchValue.trim() !== "";

  const getStatusBadge = (status: string) => {
    return (
      <StatusBadge {...resolveControleStatusTone(status)}>
        {formatStatus(status)}
      </StatusBadge>
    );
  };

  const getCriticidadeBadge = (criticidade: string) => {
    return (
      <StatusBadge {...resolveCriticidadeTone(criticidade)}>
        {formatStatus(criticidade)}
      </StatusBadge>
    );
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'preventivo': return <IconShield className="w-4 h-4 text-info" />;
      case 'detectivo': return <IconWarning className="w-4 h-4 text-warning" />;
      case 'corretivo': return <IconSuccess className="w-4 h-4 text-success" />;
      default: return <IconTime className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const controlesColumns = [
    {
      key: 'codigo' as keyof Controle,
      label: t("governancaComp.controles.columnCodigo"),
      sortable: true,
      render: (value: any, controle: Controle) => (
        <span className="font-mono text-xs text-muted-foreground">
          {shortControleId(controle.id, controle.codigo)}
        </span>
      )
    },
    {
      key: 'nome' as keyof Controle,
      label: t("governancaComp.controles.columnNome"),
      sortable: true,
      render: (value: any, controle: Controle) => (
        <button
          type="button"
          className="inline-flex min-h-10 w-full items-center text-left font-medium transition-colors hover:text-primary hover:underline"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenDetail(controle);
          }}
        >
          {controle.nome}
        </button>
      )
    },
    {
      key: 'categoria' as keyof Controle,
      label: t("governancaComp.controles.columnCategoria"),
      sortable: true,
      /*
        Categoria é taxonomia: texto, não pílula — e sem a cor livre que a
        categoria traz consigo.

        Como quase todos os controlos partilham a mesma categoria, isto
        desenhava a MESMA pílula colorida em todas as linhas: o maior bloco de
        cor do ecrã, a dizer aquilo que a coluna já diz no cabeçalho.
      */
      render: (value: any, controle: Controle) =>
        controle.categoria ? (
          <span className="text-xs text-muted-foreground">{controle.categoria.nome}</span>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
    },
    {
      key: 'tipo' as keyof Controle,
      label: t("governancaComp.controles.columnTipo"),
      sortable: true,
      render: (value: any, controle: Controle) => (
        <StatusBadge {...resolveControleTipoTone(controle.tipo)}>
          {capitalizeText(controle.tipo)}
        </StatusBadge>
      )
    },
    {
      key: 'status' as keyof Controle,
      mobilePriority: 0,
      label: t("governancaComp.controles.columnStatus"),
      sortable: true,
      render: (value: any, controle: Controle) => getStatusBadge(controle.status)
    },
    {
      key: 'criticidade' as keyof Controle,
      mobilePriority: 1,
      label: t("governancaComp.controles.columnCriticidade"),
      sortable: true,
      render: (value: any, controle: Controle) => getCriticidadeBadge(controle.criticidade)
    },
    {
      key: 'responsavel' as keyof Controle,
      mobilePriority: 3,
      label: t("governancaComp.controles.columnResponsavel"),
      sortable: true,
      render: (value: any, controle: Controle) => {
        return <OwnerCell name={controle.responsavel_nome} photo={controle.responsavel_foto} emptyLabel={t(controle.responsavel_id ? 'experience.ownerUnavailable' : 'experience.notAssigned')} />;
      }
    },
    {
      key: 'testesCount' as keyof Controle,
      label: t("governancaComp.controles.columnTestes"),
      sortable: true,
      render: (value: any, controle: Controle) => (
        controle.testesCount ? (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-sm font-medium tabular-nums">{controle.testesCount}</span>
            {controle.ultimoResultado && (
              <StatusBadge tone={resultadoTesteTone(controle.ultimoResultado)}>
                {resultadoTesteLabel(controle.ultimoResultado, t)}
              </StatusBadge>
            )}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">{t('t4.testes.semTestes')}</span>
        )
      )
    },
    {
      key: 'proxima_avaliacao' as keyof Controle,
      mobilePriority: 2,
      label: t("governancaComp.controles.columnVencimento"),
      sortable: true,
      render: (value: any, controle: Controle) => {
        if (!controle.proxima_avaliacao) {
          return <span className="text-muted-foreground">-</span>;
        }
        
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const dataAvaliacao = parseDataLocal(controle.proxima_avaliacao);
        dataAvaliacao.setHours(0, 0, 0, 0);
        const isVencido = dataAvaliacao < hoje;
        
        return (
          <span className={isVencido ? "text-destructive font-medium" : ""}>
            {formatDateOnly(controle.proxima_avaliacao)}
            {isVencido && <span className="ml-1 text-xs">{t('t4.testes.vencido')}</span>}
          </span>
        );
      }
    },
    {
      key: 'actions' as keyof Controle,
      label: t("governancaComp.controles.columnAcoes"),
      sortable: false,
      render: (value: any, controle: Controle) => (podeEditarControle || podeExcluirControle) ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {/* Botão só-ícone: sem nome acessível não aparecia sequer na árvore
                de acessibilidade. O nome do controlo distingue as linhas. */}
            <Button
              variant="ghost"
              size="sm"
              aria-label={`${t('layout.moreActions')}: ${controle.nome}`}
              className="h-8 w-8 p-0"
            >
              <IconMore className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {podeEditarControle && (
              <>
                <DropdownMenuItem onClick={() => handleEdit(controle)}>
                  <IconEdit className="h-4 w-4 mr-2" />
                  {t("governancaComp.controles.buttonEditar")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {
                  setSelectedControleForTests(controle);
                  setTestesDialogOpen(true);
                }}>
                  <IconTest className="h-4 w-4 mr-2" />
                  {t("governancaComp.controles.buttonGerenciarTestes")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {
                  setSelectedControleForVinculacao(controle);
                  setVinculacaoDialogOpen(true);
                }}>
                  <IconLink className="h-4 w-4 mr-2" />
                  {t("governancaComp.controles.buttonGerenciarVinculacoes")}
                </DropdownMenuItem>
              </>
            )}
            {podeExcluirControle && (
              <DropdownMenuItem onClick={() => handleDelete(controle.id)} className="text-destructive focus:text-destructive">
                <IconDelete className="h-4 w-4 mr-2" />
                {t("governancaComp.controles.buttonExcluir")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null
    }
  ];

  const listError = isError || auditOptionsError || linksError || categoriesError;
  const retry = () => { void refetch(); void retryStats(); void retryAuditOptions(); void retryLinks(); void retryCategories(); };
  return (
    <div className="space-y-6">
      {statsError && !listError && <QueryError onRetry={retry} />}
      {/* KPIs */}
      <StatStrip module="controles" serieTabela="controles"
        loading={statsLoading}
        error={statsError}
        items={[
          { key: 'total', label: t("governancaComp.controles.statTotal"), value: stats?.total || 0, icon: IconShield, drillDown: 'controles', breakdown: [{ label: t('experience.stripOnTrack'), value: Math.max(0, (stats?.total || 0) - ((stats?.vencidos || 0) + (stats?.vencendoAvaliacao || 0))), tone: 'done' }, { label: t("governancaComp.controles.statVencendo"), value: stats?.vencendoAvaliacao || 0, tone: 'medium' }, { label: t("governancaComp.controles.statVencidas"), value: stats?.vencidos || 0, tone: 'critical' }] },
          { key: 'vencidas', label: t("governancaComp.controles.statVencidas"), value: stats?.vencidos || 0, drillDown: 'controles_vencidos', alert: (stats?.vencendoAvaliacao || 0) > 0 ? { label: `${stats?.vencendoAvaliacao} · ${t("governancaComp.controles.statVencendo")}` } : undefined, breakdown: [{ label: t('experience.stripOnTrack'), value: Math.max(0, (stats?.total || 0) - (stats?.vencidos || 0) - (stats?.vencendoAvaliacao || 0)), tone: 'low' }, { label: t("governancaComp.controles.statVencendo"), value: stats?.vencendoAvaliacao || 0, tone: 'medium' }, { label: t("governancaComp.controles.statVencidas"), value: stats?.vencidos || 0, tone: 'critical' }] },
          {
            key: 'efetividade',
            icon: IconTest,
            label: t('cardsKpi.metricas.coberturaTestes'),
            value: !stats?.total || !stats?.controlesTestados
              ? t('cardsKpi.metricas.semDados')
              : `${Math.round((stats.controlesTestados / stats.total) * 100)}%`,
            hint: stats?.efetividade === null || stats?.efetividade === undefined
              ? t('cardsKpi.metricas.efetividadeSemTestes')
              : t('cardsKpi.metricas.coberturaComEfetividade', {
                  testados: stats?.controlesTestados ?? 0,
                  total: stats?.total ?? 0,
                  efetividade: stats.efetividade,
                }),
            progress: stats?.total
              ? Math.round(((stats?.controlesTestados ?? 0) / stats.total) * 100)
              : undefined,
            target: 100,
            direction: 'higher-is-better',
            breakdown: stats?.total ? [{ label: t('experience.stripTested'), value: stats?.controlesTestados ?? 0, tone: 'low' }, { label: t('experience.stripLastNotApplicable'), value: stats?.controlesComUltimoNaoAplicavel ?? 0, tone: 'muted' }, { label: t('experience.stripUntested'), value: Math.max(0, stats.total - (stats?.controlesTestados ?? 0) - (stats?.controlesComUltimoNaoAplicavel ?? 0)), tone: 'rest' }] : [],
            drillDown: 'controles_testados',
          },
          {
            key: 'preventivos',
            icon: IconSuccess,
            label: t('cardsKpi.metricas.preventivos'),
            value: `${stats?.percentualPreventivos ?? 0}%`,
            context: t('cardsKpi.metricas.preventivosDe', { preventivos: stats?.preventivos ?? 0, total: stats?.total ?? 0 }),
            progress: stats?.percentualPreventivos ?? 0,
            breakdown: stats?.total ? [{ label: t('cardsKpi.metricas.preventivos'), value: stats?.preventivos ?? 0, tone: 'low' }, { label: t('experience.stripOthers'), value: Math.max(0, stats.total - (stats?.preventivos ?? 0)), tone: 'rest' }] : [],
            drillDown: 'controles_preventivos',
          },
        ]}
      />

      {actionsSlot && createPortal(
        <>
        <ActionsMenu>
          <ActionsMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label={t("layout.moreActions")} title={t("layout.moreActions")}>
              <IconMore className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </ActionsMenuTrigger>
          <ActionsMenuContent align="end" className="w-56">
            <ActionsMenuItem onClick={() => {
              const headers = [t("governancaComp.controles.columnCodigo"), t("governancaComp.controles.columnNome"), t("governancaComp.controles.columnTipo"), t("governancaComp.controles.columnStatus"), t("governancaComp.controles.columnCriticidade"), t("governancaComp.controles.columnResponsavel"), t("governancaComp.controles.columnTestes")];
              const rows = sortedControles.map(c => [
                shortControleId(c.id, c.codigo),
                c.nome,
                formatStatus(c.tipo || ''),
                formatStatus(c.status || ''),
                formatStatus(c.criticidade || ''),
                c.responsavel_nome || '',
                c.testesCount || 0
              ]);
              const csvContent = [headers.join(";"), ...rows.map(r => csvRow(r))].join("\n");
              const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
              const link = document.createElement("a");
              link.href = URL.createObjectURL(blob);
              link.download = `controles_${formatarDiaParaDB(new Date())}.csv`;
              link.click();
              toast({ title: t("governancaComp.controles.toastExportTitle"), description: t("governancaComp.controles.toastExportDesc") });
            }}>
              <IconDownload className="mr-2 h-4 w-4" strokeWidth={1.5} />
              {t("governancaComp.controles.exportarCsv")}
            </ActionsMenuItem>
            <ActionsMenuItem onClick={() => setCategoriasDialogOpen(true)}>
              <IconTag className="mr-2 h-4 w-4" strokeWidth={1.5} />
              {t("governancaComp.controles.buttonCategorias")}
            </ActionsMenuItem>
            <ActionsMenuItem onClick={() => setRelatoriosDialogOpen(true)}>
              <IconChart className="mr-2 h-4 w-4" strokeWidth={1.5} />
              {t("governancaComp.controles.buttonRelatorios")}
            </ActionsMenuItem>
          </ActionsMenuContent>
        </ActionsMenu>
        {podeCriarControle && (
          <Button
            size="sm"
            onClick={() => setControleDialogOpen(true)}
          >
            <IconAdd className="mr-2 h-4 w-4" strokeWidth={1.5} />
            {t("governancaComp.controles.buttonNovo")}
          </Button>
        )}
        </>,
        actionsSlot
      )}

      {/* DataTable with sorting */}
      <Card className="rounded-lg border overflow-hidden">
        <CardContent className="p-0">
          <DataTable
            paginated
            pageSize={20}
            data={sortedControles}
            selectable
            selectedIds={selecionados}
            onSelectionChange={setSelecionados}
            columns={controlesColumns}
            onRowClick={(controle) => handleOpenDetail(controle)}
            loading={isLoading || auditOptionsLoading || linksLoading || categoriesLoading}
            error={listError}
            onRefresh={retry}
            searchable={true}
            searchPlaceholder={t("governancaComp.controles.searchPlaceholder")}
            searchValue={searchValue}
            onSearchChange={setSearchValue}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            filters={[
              {
                key: 'status',
                label: t("governancaComp.controles.filterStatus"),
                options: [
                  { value: 'todos', label: t("governancaComp.controles.filterStatusAll") },
                  { value: 'ativo', label: t("governancaComp.controles.statusAtivo") },
                  { value: 'inativo', label: t("governancaComp.controles.statusInativo") },
                  { value: 'em_revisao', label: t("governancaComp.controles.statusEmRevisao") },
                  { value: 'descontinuado', label: t("governancaComp.controles.statusDescontinuado") },
                ],
                value: statusFilter,
                onChange: setStatusFilter,
              },
              {
                key: 'tipo',
                label: t("governancaComp.controles.filterTipo"),
                options: [
                  { value: 'todos', label: t("governancaComp.controles.filterTipoAll") },
                  { value: 'preventivo', label: t("governancaComp.controles.tipoPreventivo") },
                  { value: 'detectivo', label: t("governancaComp.controles.tipoDetectivo") },
                  { value: 'corretivo', label: t("governancaComp.controles.tipoCorretivo") },
                ],
                value: tipoFilter,
                onChange: setTipoFilter,
              },
              {
                key: 'criticidade',
                label: t("governancaComp.controles.filterCriticidade"),
                options: [
                  { value: 'todos', label: t("governancaComp.controles.filterCriticidadeAll") },
                  { value: 'baixo', label: t("governancaComp.controles.criticidadeBaixo") },
                  { value: 'medio', label: t("governancaComp.controles.criticidadeMedio") },
                  { value: 'alto', label: t("governancaComp.controles.criticidadeAlto") },
                  { value: 'critico', label: t("governancaComp.controles.criticidadeCritico") },
                ],
                value: criticidadeFilter,
                onChange: setCriticidadeFilter,
              },
              {
                key: 'auditoria',
                label: t("governancaComp.controles.filterAuditoria"),
                options: [
                  { value: 'todas', label: t("governancaComp.controles.filterAuditoriaAll") },
                  ...auditorias.map(a => ({ value: a.id, label: a.nome }))
                ],
                value: auditoriaFilter,
                onChange: setAuditoriaFilter,
              },
            ]}
            emptyState={{
              icon: <IconShield className="h-12 w-12" />,
              title: filtrosAtivos
                ? t("governancaComp.controles.emptyFilteredTitle")
                : t("governancaComp.controles.emptyTitle"),
              description: filtrosAtivos
                ? t("governancaComp.controles.emptyFilteredDescription")
                : t("governancaComp.controles.emptyDescription"),
              action: filtrosAtivos || !podeCriarControle
                ? undefined
                : {
                    label: t("governancaComp.controles.emptyAction"),
                    onClick: () => setControleDialogOpen(true)
                  }
            }}
          />
        </CardContent>
      </Card>

      <ModuleBulkActionBar
        selectedCount={selecionados.size}
        busy={bulk.busy}
        statusOptions={[
          { value: 'ativo', label: t("governancaComp.controles.statusAtivo") },
          { value: 'em_revisao', label: t("governancaComp.controles.statusEmRevisao") },
          { value: 'inativo', label: t("governancaComp.controles.statusInativo") },
          { value: 'descontinuado', label: t("governancaComp.controles.statusDescontinuado") },
        ]}
        onStatusChange={async (status) => {
          if (await bulk.apply([...selecionados], status)) setSelecionados(new Set());
        }}
        onExport={() => {
          const escolhidos = sortedControles.filter((c: any) => selecionados.has(c.id));
          const headers = [t("governancaComp.controles.columnCodigo"), t("governancaComp.controles.columnNome"), t("governancaComp.controles.columnTipo"), t("governancaComp.controles.columnStatus"), t("governancaComp.controles.columnCriticidade"), t("governancaComp.controles.columnResponsavel"), t("governancaComp.controles.columnTestes")];
          const rows = escolhidos.map((c: any) => [
            shortControleId(c.id, c.codigo), c.nome, formatStatus(c.tipo || ''), formatStatus(c.status || ''), formatStatus(c.criticidade || ''),
            c.responsavel_nome || '', c.testesCount || 0
          ]);
          const csvContent = [headers.join(";"), ...rows.map((r: any[]) => csvRow(r))].join("\n");
          const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `controles_selecionados_${formatarDiaParaDB(new Date())}.csv`;
          link.click();
          sonnerToast.success(t('bulkActions.exported', { count: escolhidos.length }));
        }}
        onClear={() => setSelecionados(new Set())}
      />

      <ControleDialog
        open={controleDialogOpen}
        onOpenChange={(open) => {
          setControleDialogOpen(open);
          if (!open) setEditingControle(null);
        }}
        controle={editingControle}
        categorias={categorias}
      />

      <CategoriasDialog
        open={categoriasDialogOpen}
        onOpenChange={setCategoriasDialogOpen}
      />

      <TestesDialog
        open={testesDialogOpen}
        onOpenChange={(open) => {
          setTestesDialogOpen(open);
          if (!open) setSelectedControleForTests(null);
        }}
        controleId={selectedControleForTests?.id}
        controleNome={selectedControleForTests?.nome}
      />

      <ControlesVinculacaoDialog
        open={vinculacaoDialogOpen}
        onOpenChange={setVinculacaoDialogOpen}
        controleId={selectedControleForVinculacao?.id}
        controleNome={selectedControleForVinculacao?.nome}
      />

      <RelatoriosDialog
        open={relatoriosDialogOpen}
        onOpenChange={setRelatoriosDialogOpen}
      />

      <ControleDetalheDialog
        open={detalheDialogOpen}
        onOpenChange={(open) => {
          setDetalheDialogOpen(open);
          if (!open) setSelectedControleForDetail(null);
        }}
        controle={selectedControleForDetail}
        canEdit={podeEditarControle}
        onEdit={() => {
          setDetalheDialogOpen(false);
          if (selectedControleForDetail) {
            handleEdit(selectedControleForDetail);
          }
        }}
      />

      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm(prev => ({ ...prev, open }))}
        title={t("governancaComp.controles.deleteTitle")}
        description={t("governancaComp.controles.deleteDescription")}
        confirmText={t("governancaComp.controles.deleteConfirm")}
        variant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
