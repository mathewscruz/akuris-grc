import { DataTable, type Column } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { IconArchive, IconArrowRight, IconUndo, IconUsers } from '@/components/icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateTime } from '@/lib/date-utils';
import type { LinhaCarteira } from '@/hooks/useCarteira';

interface Props {
  linhas: LinhaCarteira[];
  loading: boolean;
  error: boolean;
  podeGerir: boolean;
  reativando: string | null;
  onEntrar: (linha: LinhaCarteira) => void;
  onEquipa: (linha: LinhaCarteira) => void;
  onArquivar: (linha: LinhaCarteira) => void;
  onReativar: (linha: LinhaCarteira) => void;
  onRefresh: () => void;
}

const traco = (v: number | string | null | undefined) => (v === null || v === undefined ? '—' : v);

/** Os clientes da consultoria lado a lado, com o essencial de cada um e as ações. */
export function CarteiraTabela({ linhas, loading, error, podeGerir, reativando, onEntrar, onEquipa, onArquivar, onReativar, onRefresh }: Props) {
  const { t } = useLanguage();

  const colunas: Column<LinhaCarteira>[] = [
    { key: 'nome', label: t('consultoria.carteira.col.cliente'), sortable: true, mobilePriority: 1,
      render: (_v, l) => (
        <span className="font-medium">
          {l.nome}
          {l.arquivado && <span className="ml-2 text-xs text-muted-foreground">({t('consultoria.carteira.arquivado')})</span>}
        </span>
      ) },
    { key: 'aderencia_media', label: t('consultoria.carteira.col.aderencia'), sortable: true,
      render: (v) => (v === null || v === undefined ? '—' : `${Math.round(Number(v))}%`) },
    { key: 'riscos_altos', label: t('consultoria.carteira.col.riscos'), sortable: true, render: (v) => traco(v) },
    { key: 'incidentes_abertos', label: t('consultoria.carteira.col.incidentes'), sortable: true, render: (v) => traco(v) },
    { key: 'tarefas_atrasadas', label: t('consultoria.carteira.col.tarefas'), sortable: true, render: (v) => traco(v) },
    { key: 'creditos_gastos', label: t('consultoria.carteira.col.creditos'), sortable: true, render: (v) => traco(v) },
    { key: 'ultima_atividade', label: t('consultoria.carteira.col.atividade'), sortable: true,
      render: (v) => (v ? formatDateTime(v) : '—') },
    { key: 'acoes', label: t('consultoria.carteira.col.acoes'),
      render: (_v, l) => (
        <div className="flex items-center justify-end gap-1">
          {!l.arquivado && (
            <Button size="sm" variant="outline" onClick={() => onEntrar(l)}>
              <IconArrowRight className="h-4 w-4" aria-hidden />
              {t('consultoria.carteira.entrar')}
            </Button>
          )}
          {podeGerir && !l.arquivado && (
            <>
              <Button size="icon-sm" variant="ghost" onClick={() => onEquipa(l)}
                aria-label={t('consultoria.carteira.equipa')} title={t('consultoria.carteira.equipa')}>
                <IconUsers className="h-4 w-4" />
              </Button>
              <Button size="icon-sm" variant="ghost" onClick={() => onArquivar(l)}
                aria-label={t('consultoria.carteira.arquivar')} title={t('consultoria.carteira.arquivar')}>
                <IconArchive className="h-4 w-4" />
              </Button>
            </>
          )}
          {podeGerir && l.arquivado && (
            <Button size="sm" variant="ghost" loading={reativando === l.empresa_id} onClick={() => onReativar(l)}>
              <IconUndo className="h-4 w-4" aria-hidden />
              {t('consultoria.carteira.reativar')}
            </Button>
          )}
        </div>
      ) },
  ];

  return (
    <DataTable
      data={linhas}
      columns={colunas}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      searchable
      searchPlaceholder={t('consultoria.carteira.pesquisar')}
      exportName={t('consultoria.carteira.titulo')}
      emptyState={{ title: t('consultoria.carteira.vazio'), description: t('consultoria.carteira.vazioDescricao') }}
    />
  );
}
