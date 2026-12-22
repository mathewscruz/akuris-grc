import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

import { AkurisPulse } from '@/components/ui/AkurisPulse';
import { formatarDiaParaDB, intlLocale } from '@/lib/date-utils';
import { csvRow } from '@/lib/csv-utils';
import { linhasDeValores } from '@/lib/trilha-valores';
import { formatStatus } from '@/lib/text-utils';
import { formatDateOnly } from '@/lib/date-utils';
import { useEmpresaId } from '@/hooks/useEmpresaId';
interface TrilhaAuditoriaProps {
  ativoId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: string;
  old_values?: any;
  new_values?: any;
  changed_fields?: string[];
  created_at: string;
  profiles?: {
    nome: string;
    email: string;
  } | null;
}

const TrilhaAuditoriaAtivos: React.FC<TrilhaAuditoriaProps> = ({ ativoId, open, onOpenChange }) => {
  const { t } = useLanguage();
  const [filtroAcao, setFiltroAcao] = useState<string>('');
  const { empresaId } = useEmpresaId();

  /*
    Nome do ativo e as manutenções dele. As manutenções não passam pela
    auditoria (só as alterações do próprio ativo são registadas), por isso a
    trilha lê-as da lista de manutenções e mostra-as como eventos.
  */
  const { data: contexto } = useQuery({
    queryKey: ['trilha-ativo-contexto', empresaId, ativoId],
    enabled: open && !!ativoId && !!empresaId,
    queryFn: async () => {
      const [ativo, manut] = await Promise.all([
        supabase.from('ativos').select('nome').eq('empresa_id', empresaId!).eq('id', ativoId!).maybeSingle(),
        supabase.from('ativos_manutencoes').select('id, tipo_manutencao, descricao, status, data_manutencao, created_at')
          .eq('empresa_id', empresaId!).eq('ativo_id', ativoId!).order('created_at', { ascending: false }),
      ]);
      return { nome: ativo.data?.nome ?? null, manutencoes: manut.data ?? [] };
    },
  });
  const manutencoes = !filtroAcao || filtroAcao === 'ALL' || filtroAcao === 'INSERT' ? (contexto?.manutencoes ?? []) : [];

  const { data: auditLogs = [], isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['audit-logs-ativos', ativoId, filtroAcao],
    queryFn: async () => {
      let query = supabase
        .from('audit_logs')
        .select(`
          *,
          profiles:user_id (nome, email)
        `)
        .eq('table_name', 'ativos')
        .order('created_at', { ascending: false });

      if (ativoId) {
        query = query.eq('record_id', ativoId);
      }

      if (filtroAcao && filtroAcao !== 'ALL') {
        query = query.eq('action', filtroAcao);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(item => ({
        ...item,
        profiles: item.profiles && typeof item.profiles === 'object' && !Array.isArray(item.profiles) && 'nome' in item.profiles 
          ? item.profiles as { nome: string; email: string }
          : null
      })) as AuditLog[];
    },
    enabled: open,
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'INSERT':
        return <Badge variant="default">{t('contratosAtivos.trilhaAuditoriaAtivos.actionInsert')}</Badge>;
      case 'UPDATE':
        return <Badge variant="secondary">{t('contratosAtivos.trilhaAuditoriaAtivos.actionUpdate')}</Badge>;
      case 'DELETE':
        return <Badge variant="destructive">{t('contratosAtivos.trilhaAuditoriaAtivos.actionDelete')}</Badge>;
      default:
        return <Badge variant="outline">{action}</Badge>;
    }
  };

  const formatChangedFields = (fields?: string[]) => {
    if (!fields || fields.length === 0) return '-';
    return fields.join(', ');
  };

  const getFieldDisplayName = (fieldName: string) => {
    const fieldMap: { [key: string]: string } = {
      nome: t('contratosAtivos.trilhaAuditoriaAtivos.fieldNome'),
      tipo: t('contratosAtivos.trilhaAuditoriaAtivos.fieldTipo'),
      descricao: t('contratosAtivos.trilhaAuditoriaAtivos.fieldDescricao'),
      proprietario: t('contratosAtivos.trilhaAuditoriaAtivos.fieldProprietario'),
      localizacao: t('contratosAtivos.trilhaAuditoriaAtivos.fieldLocalizacao'),
      valor_negocio: t('contratosAtivos.trilhaAuditoriaAtivos.fieldValorNegocio'),
      criticidade: t('contratosAtivos.trilhaAuditoriaAtivos.fieldCriticidade'),
      status: t('contratosAtivos.trilhaAuditoriaAtivos.fieldStatus'),
      data_aquisicao: t('contratosAtivos.trilhaAuditoriaAtivos.fieldDataAquisicao'),
      fornecedor: t('contratosAtivos.trilhaAuditoriaAtivos.fieldFornecedor'),
      versao: t('contratosAtivos.trilhaAuditoriaAtivos.fieldVersao'),
      tags: t('contratosAtivos.trilhaAuditoriaAtivos.fieldTags'),
      imei: t('contratosAtivos.trilhaAuditoriaAtivos.fieldImei'),
      cliente: t('contratosAtivos.trilhaAuditoriaAtivos.fieldCliente'),
      quantidade: t('contratosAtivos.trilhaAuditoriaAtivos.fieldQuantidade'),
    };
    return fieldMap[fieldName] || formatStatus(fieldName);
  };

  /** Valores em lista "campo: valor" — nunca JSON cru. */
  const listaDeValores = (dados: any) => {
    const linhas = linhasDeValores(dados, getFieldDisplayName, { locale: intlLocale(), sim: t('common.yes'), nao: t('common.no') });
    if (linhas.length === 0) return <p className="text-sm text-muted-foreground">{t('contratosAtivos.trilhaAuditoriaAtivos.semValores')}</p>;
    return (
      <dl className="max-h-60 overflow-auto rounded-md bg-muted p-3 text-sm">
        {linhas.map((l) => (
          <div key={l.campo} className="flex gap-2 py-0.5">
            <dt className="shrink-0 text-muted-foreground">{l.campo}:</dt>
            <dd className="min-w-0 break-words font-medium">{l.valor}</dd>
          </div>
        ))}
      </dl>
    );
  };

  const exportLogs = () => {
    const csvContent = [
      csvRow([t('contratosAtivos.trilhaAuditoriaAtivos.csvHeaderDate'), t('contratosAtivos.trilhaAuditoriaAtivos.csvHeaderAction'), t('contratosAtivos.trilhaAuditoriaAtivos.csvHeaderUser'), t('contratosAtivos.trilhaAuditoriaAtivos.csvHeaderChangedFields'), t('contratosAtivos.trilhaAuditoriaAtivos.csvHeaderIp')], ','),
      ...auditLogs.map(log => csvRow([
        new Date(log.created_at).toLocaleString(intlLocale()),
        log.action,
        log.profiles?.nome || t('contratosAtivos.trilhaAuditoriaAtivos.systemFallback'),
        formatChangedFields(log.changed_fields),
        'N/A'
      ], ','))
    ].join('\n');

    const blob = new Blob(['\ufeff', csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `auditoria-ativos-${formatarDiaParaDB(new Date())}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contexto?.nome ? t('contratosAtivos.trilhaAuditoriaAtivos.titleDoAtivo', { nome: contexto.nome }) : t('contratosAtivos.trilhaAuditoriaAtivos.title')}</DialogTitle>
          <DialogDescription>
            {t('contratosAtivos.trilhaAuditoriaAtivos.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Filtros */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label htmlFor="filtro-acao">{t('contratosAtivos.trilhaAuditoriaAtivos.filterLabel')}</Label>
              <Select value={filtroAcao} onValueChange={setFiltroAcao}>
                <SelectTrigger>
                  <SelectValue placeholder={t('contratosAtivos.trilhaAuditoriaAtivos.filterPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">{t('contratosAtivos.trilhaAuditoriaAtivos.filterAll')}</SelectItem>
                  <SelectItem value="INSERT">{t('contratosAtivos.trilhaAuditoriaAtivos.actionInsert')}</SelectItem>
                  <SelectItem value="UPDATE">{t('contratosAtivos.trilhaAuditoriaAtivos.actionUpdate')}</SelectItem>
                  <SelectItem value="DELETE">{t('contratosAtivos.trilhaAuditoriaAtivos.actionDelete')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={exportLogs} variant="outline">
                {t('contratosAtivos.trilhaAuditoriaAtivos.exportButton')}
              </Button>
            </div>
          </div>

          {/* Lista de Logs */}
          <ScrollArea className="h-[600px]">
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <AkurisPulse size={32} />
              </div>
            ) : isError ? (
            /*
                Falhar a ler não é o mesmo que não haver histórico.

                Este ecrã afirmava «Nenhum histórico de alterações
                encontrado» sempre que a consulta falhava — e falhava
                sempre, porque `audit_logs.user_id` não tinha chave para
                `profiles` e o `embed` devolvia 400. Medido no R-0011: 7
                registos na base, zero no ecrã. Numa trilha de auditoria,
                dizer que não houve alterações é a pior mentira possível.
            */
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <p className="text-sm font-medium">{t('contratosAtivos.trilhaAuditoriaAtivos.erroTitulo')}</p>
                <p className="text-xs text-muted-foreground">{t('contratosAtivos.trilhaAuditoriaAtivos.erroDesc')}</p>
                <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
                  {t('contratosAtivos.trilhaAuditoriaAtivos.tentarNovamente')}
                </Button>
              </div>
            ) : auditLogs.length === 0 && manutencoes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {t('contratosAtivos.trilhaAuditoriaAtivos.emptyState')}
              </div>
            ) : (
              <div className="space-y-4">
                {manutencoes.length > 0 && (
                  <Card data-testid="trilha-manutencoes">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">{t('contratosAtivos.trilhaAuditoriaAtivos.manutencoesTitulo', { n: manutencoes.length })}</CardTitle>
                      <CardDescription>{t('contratosAtivos.trilhaAuditoriaAtivos.manutencoesDesc')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="divide-y divide-border/60 text-sm">
                        {manutencoes.map((m: any) => (
                          <li key={m.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                            <span className="font-medium">{m.descricao || formatStatus(m.tipo_manutencao || '')}</span>
                            <span className="text-xs text-muted-foreground">
                              {[m.tipo_manutencao ? formatStatus(m.tipo_manutencao) : null, m.status ? formatStatus(m.status) : null, formatDateOnly(m.data_manutencao || m.created_at)].filter(Boolean).join(' · ')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
                {auditLogs.map((log) => (
                  <Card key={log.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getActionBadge(log.action)}
                          <CardTitle className="text-base">
                            {log.action === 'INSERT' ? t('contratosAtivos.trilhaAuditoriaAtivos.assetCreated') :
                             log.action === 'UPDATE' ? t('contratosAtivos.trilhaAuditoriaAtivos.assetUpdated') :
                             log.action === 'DELETE' ? t('contratosAtivos.trilhaAuditoriaAtivos.assetDeleted') : log.action}
                          </CardTitle>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(log.created_at).toLocaleString(intlLocale())}
                        </div>
                      </div>
                      <CardDescription>
                        {t('contratosAtivos.trilhaAuditoriaAtivos.byLabel', { name: log.profiles?.nome || t('contratosAtivos.trilhaAuditoriaAtivos.systemFallback'), email: log.profiles?.email || 'N/A' })}
                        {log.changed_fields && log.changed_fields.length > 0 && (
                          <span className="ml-2">
                            {t('contratosAtivos.trilhaAuditoriaAtivos.changedFieldsLabel', { fields: log.changed_fields.map(getFieldDisplayName).join(', ') })}
                          </span>
                        )}
                      </CardDescription>
                    </CardHeader>

                    {(log.old_values || log.new_values) && (
                      <CardContent>
                        <Tabs defaultValue="resumo" className="w-full">
                          <TabsList>
                            <TabsTrigger value="resumo">{t('contratosAtivos.trilhaAuditoriaAtivos.tabSummary')}</TabsTrigger>
                            {log.old_values && <TabsTrigger value="anterior">{t('contratosAtivos.trilhaAuditoriaAtivos.tabOldValues')}</TabsTrigger>}
                            {log.new_values && <TabsTrigger value="novos">{t('contratosAtivos.trilhaAuditoriaAtivos.tabNewValues')}</TabsTrigger>}
                          </TabsList>

                          <TabsContent value="resumo" className="space-y-2">
                            <div className="text-sm">
                              <strong>{t('contratosAtivos.trilhaAuditoriaAtivos.summaryAction')}</strong> {log.action === 'INSERT' ? t('contratosAtivos.trilhaAuditoriaAtivos.summaryActionInsert') :
                                                    log.action === 'UPDATE' ? t('contratosAtivos.trilhaAuditoriaAtivos.summaryActionUpdate') :
                                                    log.action === 'DELETE' ? t('contratosAtivos.trilhaAuditoriaAtivos.summaryActionDelete') : log.action}
                            </div>
                            {log.changed_fields && log.changed_fields.length > 0 && (
                              <div className="text-sm">
                                <strong>{t('contratosAtivos.trilhaAuditoriaAtivos.summaryModifiedFields')}</strong>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {log.changed_fields.map((field) => (
                                    <Badge key={field} variant="outline" className="text-xs">
                                      {getFieldDisplayName(field)}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </TabsContent>

                          {log.old_values && (
                            <TabsContent value="anterior">
                              {listaDeValores(log.old_values)}
                            </TabsContent>
                          )}

                          {log.new_values && (
                            <TabsContent value="novos">
                              {listaDeValores(log.new_values)}
                            </TabsContent>
                          )}
                        </Tabs>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TrilhaAuditoriaAtivos;