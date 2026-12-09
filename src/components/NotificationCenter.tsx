import { agruparPorDia, ORDEM_GRUPOS, type GrupoDia } from '@/lib/notifications/agrupar-por-dia';
import React, { useState } from 'react';
import { NotificationTasks } from '@/components/notifications/NotificationTasks';
import AlertsDetailDialog from '@/components/dashboard/AlertsDetailDialog';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useMinhasPendencias } from '@/hooks/useMinhasPendencias';
import { QueryError } from '@/components/ui/query-error';
import { IconExternal, IconCheck, IconBell, IconArrowRight } from '@/components/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useNotificacoesLidas } from '@/hooks/useNotificacoesLidas';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { useLanguage } from '@/contexts/LanguageContext';
import { differenceInDays, formatDistanceToNow, format } from 'date-fns';
import { ptBR, enUS } from 'date-fns/locale';
import { AkurisPulse } from '@/components/ui/AkurisPulse';
import { resolveNotificationModule } from '@/lib/notification-icons';
import { cn } from '@/lib/utils';
import { formatStatus } from '@/lib/text-utils';
import { APROVACOES_PENDENTES_SELECT } from '@/components/documentos/aprovacoes-query';
import { resolveNotificationTarget } from '@/lib/notification-target';
import { ChangelogPanel, useChangelogFeed } from '@/components/changelog/ChangelogPanel';
import { fetchEntityById, routeForEntity } from '@/lib/entity-search';
import { parseDataLocal, dateFnsLocale } from '@/lib/date-utils';
import { useConsultoria } from '@/hooks/useConsultoria';
import { entrarEmpresa } from '@/lib/consultoria/troca-de-empresa';
import { trocaParaNotificacao } from '@/lib/consultoria/notificacao';

interface Notification {
  id: string;
  title: string;
  message: string | null;
  type: string;
  read: boolean;
  link_to: string | null;
  /** Empresa onde o aviso nasceu (Modo Consultoria: pode ser outro cliente). */
  empresa_id?: string | null;
  metadata?: Record<string, unknown> | null;
  created_at: string;
  isAutomatic?: boolean;
}

/*
  O estado «lida» das notificações calculadas vivia aqui, em `localStorage`,
  numa chave sem dono. Era por navegador e não por pessoa, sumia com qualquer
  limpeza, e só marcava ao CLICAR — abrir o painel, ler tudo e fechar não
  marcava nada. Mudou-se para a base, em `useNotificacoesLidas`.
*/

const getNotificationDisplay = (
  notification: Notification,
  t: (key: string, params?: Record<string, unknown>) => string,
): { title: string; message: string | null } => {
  const metadata = notification.metadata;
  const i18nKey = metadata && typeof metadata === 'object' ? (metadata as Record<string, unknown>).i18n_key : undefined;
  const i18nMessageKey = metadata && typeof metadata === 'object' ? (metadata as Record<string, unknown>).i18n_message_key : undefined;
  const i18nParams = metadata && typeof metadata === 'object' ? (metadata as Record<string, unknown>).i18n_params : undefined;
  const params = (i18nParams && typeof i18nParams === 'object') ? (i18nParams as Record<string, unknown>) : undefined;

  const title = typeof i18nKey === 'string' ? t(i18nKey, params) : notification.title;
  const message = typeof i18nMessageKey === 'string' ? t(i18nMessageKey, params) : notification.message;

  return { title, message };
};

const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<'alerts' | 'tasks' | 'news'>('alerts');
  const [criticalOpen, setCriticalOpen] = useState(false);
  const priorities = useDashboardStats();
  const tasks = useMinhasPendencias();
  const [detail, setDetail] = useState<Notification | null>(null);
  const changelog = useChangelogFeed();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, profile } = useAuth();
  // Modo Consultoria: nomes dos clientes, para dizer de onde vem cada aviso.
  const consultoria = useConsultoria();
  const nomeDaEmpresa = (id: string) =>
    consultoria.casa?.id === id ? consultoria.casa.nome : consultoria.espacos.find((e) => e.id === id)?.nome ?? null;
  React.useEffect(() => { setIsOpen(false); setDetail(null); setCriticalOpen(false); setTab('alerts'); }, [user?.id, profile?.empresa_id]);
  const { t, locale } = useLanguage();
  const { lidas: readAutomaticIds, marcarLidas } = useNotificacoesLidas();

  // Buscar notificações manuais
  const { data: notifications = [], isLoading, isError: savedError, refetch: retrySaved } = useQuery({
    queryKey: ['notifications', user?.id, profile?.empresa_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data as Notification[];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  // Buscar todas as notificações automáticas do sistema
  const { data: automaticNotifications = [], isLoading: automaticLoading, isError: automaticError, refetch: retryAutomatic } = useQuery({
    queryKey: ['automatic-notifications', profile?.empresa_id, user?.id, [...readAutomaticIds], locale],
    queryFn: async () => {
      const notificacoes: Notification[] = [];
      const readIds = readAutomaticIds;
      const empresaId = profile?.empresa_id;
      if (!empresaId) return [];

      // As fontes são independentes. Em série, o sino aguardava até 14 viagens
      // ao banco e repetia tudo ao trocar de empresa; em paralelo e com tenant
      // na chave/cache, o tempo percebido passa a ser o da consulta mais lenta.
      const [
        { data: documentos },
        { data: contratos },
        { data: controles },
        { data: incidentes },
        { data: manutencoesPendentes },
        { data: aprovacoesDocumentos },
        { data: licencas },
        { data: chaves },
        { data: riscosRevisao },
      ] = await Promise.all([
        supabase.from('documentos').select('id, nome, data_vencimento, tipo')
          .eq('empresa_id', empresaId).not('data_vencimento', 'is', null).eq('status', 'ativo'),
        supabase.from('contratos').select('id, nome, data_fim, renovacao_automatica')
          .eq('empresa_id', empresaId).not('data_fim', 'is', null).eq('status', 'ativo'),
        supabase.from('controles').select('id, nome, proxima_avaliacao')
          .eq('empresa_id', empresaId).not('proxima_avaliacao', 'is', null).eq('status', 'ativo'),
        supabase.from('incidentes').select('id, titulo, criticidade, status, updated_at')
          .eq('empresa_id', empresaId).in('status', ['aberto', 'em_investigacao', 'contido']).eq('criticidade', 'critica'),
        supabase.from('ativos_manutencoes').select('id, ativo_id, data_manutencao, tipo_manutencao, ativos(nome)')
          .eq('empresa_id', empresaId).in('status', ['agendada', 'em_andamento']).not('data_manutencao', 'is', null),
        supabase.from('documentos_aprovacoes').select(APROVACOES_PENDENTES_SELECT)
          .eq('aprovador_id', user!.id).eq('status', 'pendente').eq('tipo_acao', 'solicitacao'),
        supabase.from('ativos_licencas').select('id, nome, data_vencimento, tipo_licenca')
          .eq('status', 'ativa').eq('empresa_id', empresaId).not('data_vencimento', 'is', null),
        supabase.from('ativos_chaves_criptograficas').select('id, nome, data_proxima_rotacao, tipo_chave, ambiente')
          .eq('status', 'ativa').eq('empresa_id', empresaId).not('data_proxima_rotacao', 'is', null),
        supabase.from('riscos').select('id, nome, data_proxima_revisao, nivel_risco_inicial, nivel_risco_residual')
          .eq('empresa_id', empresaId).not('data_proxima_revisao', 'is', null),
      ]).then(results => {
        const failed = results.find(result => result.error);
        if (failed?.error) throw failed.error;
        return results;
      });

      /*
        O produto grava `em_investigacao`; `investigacao` não existe numa
        única linha. Com o valor errado no filtro, um incidente CRÍTICO em
        investigação nunca gerava notificação — e é precisamente o estado em
        que um incidente crítico passa mais tempo. É o mesmo defeito que já
        tinha sido corrigido em `useDashboardStats` e ficou por corrigir aqui.
      */
      const hoje = new Date();

      // Processar documentos
      (documentos || []).forEach(doc => {
        const diasParaVencimento = differenceInDays(parseDataLocal(doc.data_vencimento!), hoje);
        
        if (diasParaVencimento < 0) {
          notificacoes.push({
            id: `doc-vencido-${doc.id}`,
            title: t('fin.notif.docVencido'),
            message: t('fin.notif.docVencidoMsg', { nome: doc.nome, dias: Math.abs(diasParaVencimento) }),
            type: 'error', read: false, link_to: '/documentos',
            metadata: { documento_id: doc.id },
            created_at: parseDataLocal(doc.data_vencimento!).toISOString(), isAutomatic: true
          });
        } else if (diasParaVencimento === 0) {
          notificacoes.push({
            id: `doc-hoje-${doc.id}`,
            title: t('fin.notif.docHoje'),
            message: t('fin.notif.docHojeMsg', { nome: doc.nome }),
            type: 'warning', read: false, link_to: '/documentos',
            metadata: { documento_id: doc.id },
            created_at: parseDataLocal(doc.data_vencimento!).toISOString(), isAutomatic: true
          });
        } else if (diasParaVencimento <= 7) {
          notificacoes.push({
            id: `doc-7dias-${doc.id}`,
            title: t('fin.notif.docBreve'),
            message: t('fin.notif.docBreveMsg', { nome: doc.nome, dias: diasParaVencimento }),
            type: 'warning', read: false, link_to: '/documentos',
            metadata: { documento_id: doc.id },
            created_at: parseDataLocal(doc.data_vencimento!).toISOString(), isAutomatic: true
          });
        }
      });

      // Processar contratos
      (contratos || []).forEach(contrato => {
        const diasParaVencimento = differenceInDays(parseDataLocal(contrato.data_fim!), hoje);
        
        if (diasParaVencimento < 0) {
          notificacoes.push({
            id: `contrato-vencido-${contrato.id}`,
            title: t('fin.notif.contratoVencido'),
            message: t('fin.notif.contratoVencidoMsg', { nome: contrato.nome, dias: Math.abs(diasParaVencimento) }),
            type: 'error', read: false, link_to: '/contratos',
            metadata: { contrato_id: contrato.id },
            created_at: parseDataLocal(contrato.data_fim!).toISOString(), isAutomatic: true
          });
        } else if (diasParaVencimento <= 30) {
          const renovacaoMsg = contrato.renovacao_automatica ? t('fin.notif.renovacaoAtiva') : '';
          notificacoes.push({
            id: `contrato-30dias-${contrato.id}`,
            title: t('fin.notif.contratoProximo'),
            message: t('fin.notif.contratoProximoMsg', { nome: contrato.nome, dias: diasParaVencimento, extra: renovacaoMsg }),
            type: 'warning', read: false, link_to: '/contratos',
            metadata: { contrato_id: contrato.id },
            created_at: parseDataLocal(contrato.data_fim!).toISOString(), isAutomatic: true
          });
        }
      });

      // Processar controles
      (controles || []).forEach(controle => {
        const diasParaAvaliacao = differenceInDays(parseDataLocal(controle.proxima_avaliacao!), hoje);
        
        if (diasParaAvaliacao <= 15 && diasParaAvaliacao >= 0) {
          notificacoes.push({
            id: `controle-avaliacao-${controle.id}`,
            title: t('fin.notif.controlePendente'),
            message: t('fin.notif.controlePendenteMsg', { nome: controle.nome, dias: diasParaAvaliacao }),
            type: 'warning', read: false, link_to: `/controles?detalhe=${controle.id}`,
            metadata: { controle_id: controle.id },
            created_at: parseDataLocal(controle.proxima_avaliacao!).toISOString(), isAutomatic: true
          });
        }
      });

      // Processar incidentes críticos
      (incidentes || []).forEach(incidente => {
        notificacoes.push({
          id: `incidente-critico-${incidente.id}`,
          title: t('fin.notif.incidenteCritico'),
          message: t('fin.notif.incidenteCriticoMsg', { nome: incidente.titulo, status: formatStatus(incidente.status) }),
          type: 'error', read: false, link_to: `/incidentes?detalhe=${incidente.id}`,
          metadata: { incidente_id: incidente.id },
          created_at: incidente.updated_at, isAutomatic: true
        });
      });

      (licencas || []).forEach(licenca => {
        const diasParaVencimento = differenceInDays(parseDataLocal(licenca.data_vencimento), hoje);
        
        if (diasParaVencimento < 0) {
          notificacoes.push({
            id: `licenca-vencida-${licenca.id}`,
            title: t('fin.notif.licencaVencida'),
            message: t('fin.notif.licencaVencidaMsg', { nome: licenca.nome, dias: Math.abs(diasParaVencimento) }),
            type: 'error', read: false, link_to: '/ativos/licencas',
            metadata: { licenca_id: licenca.id },
            created_at: parseDataLocal(licenca.data_vencimento).toISOString(), isAutomatic: true
          });
        } else if (diasParaVencimento <= 30) {
          notificacoes.push({
            id: `licenca-vencendo-${licenca.id}`,
            title: t('fin.notif.licencaVencendo'),
            message: t('fin.notif.licencaVencendoMsg', { nome: licenca.nome, dias: diasParaVencimento }),
            type: 'warning', read: false, link_to: '/ativos/licencas',
            metadata: { licenca_id: licenca.id },
            created_at: parseDataLocal(licenca.data_vencimento).toISOString(), isAutomatic: true
          });
        }
      });

      (chaves || []).forEach(chave => {
        const diasParaRotacao = differenceInDays(parseDataLocal(chave.data_proxima_rotacao), hoje);
        
        if (diasParaRotacao < 0) {
          notificacoes.push({
            id: `chave-expirada-${chave.id}`,
            title: t('fin.notif.chaveExpirada'),
            message: t('fin.notif.chaveExpiradaMsg', { nome: chave.nome, ambiente: chave.ambiente, dias: Math.abs(diasParaRotacao) }),
            type: 'error', read: false, link_to: '/ativos/chaves',
            metadata: { chave_id: chave.id },
            created_at: parseDataLocal(chave.data_proxima_rotacao).toISOString(), isAutomatic: true
          });
        } else if (diasParaRotacao <= 30) {
          notificacoes.push({
            id: `chave-rotacao-${chave.id}`,
            title: t('fin.notif.chaveRotacao'),
            message: t('fin.notif.chaveRotacaoMsg', { nome: chave.nome, dias: diasParaRotacao }),
            type: 'warning', read: false, link_to: '/ativos/chaves',
            metadata: { chave_id: chave.id },
            created_at: parseDataLocal(chave.data_proxima_rotacao).toISOString(), isAutomatic: true
          });
        }
      });

      (manutencoesPendentes || []).forEach(manutencao => {
        const diasParaManutencao = differenceInDays(parseDataLocal(manutencao.data_manutencao!), hoje);
        
        if (diasParaManutencao <= 7 && diasParaManutencao >= 0) {
          notificacoes.push({
            id: `manutencao-${manutencao.id}`,
            title: t('fin.notif.manutencao'),
            message: t('fin.notif.manutencaoMsg', { tipo: manutencao.tipo_manutencao, nome: (manutencao as any).ativos?.nome, quando: diasParaManutencao === 0 ? t('fin.comum.hoje') : t('fin.comum.emDias', { dias: diasParaManutencao }) }),
            type: 'warning', read: false, link_to: '/ativos',
            metadata: { ativo_id: manutencao.ativo_id },
            created_at: parseDataLocal(manutencao.data_manutencao!).toISOString(), isAutomatic: true
          });
        }
      });

      (riscosRevisao || []).forEach(risco => {
        const diasParaRevisao = differenceInDays(parseDataLocal(risco.data_proxima_revisao!), hoje);
        
        if (diasParaRevisao < 0) {
          notificacoes.push({
            id: `risco-revisao-vencida-${risco.id}`,
            title: t('fin.notif.riscoRevisaoVencida'),
            message: t('fin.notif.riscoRevisaoVencidaMsg', { nome: risco.nome, nivel: risco.nivel_risco_residual || risco.nivel_risco_inicial || 'N/A', dias: Math.abs(diasParaRevisao) }),
            type: 'error', read: false, link_to: '/riscos',
            metadata: { risco_id: risco.id },
            created_at: parseDataLocal(risco.data_proxima_revisao!).toISOString(), isAutomatic: true
          });
        } else if (diasParaRevisao <= 7) {
          notificacoes.push({
            id: `risco-revisao-proxima-${risco.id}`,
            title: t('fin.notif.riscoRevisaoProxima'),
            message: t('fin.notif.riscoRevisaoProximaMsg', { nome: risco.nome, dias: diasParaRevisao }),
            type: 'warning', read: false, link_to: '/riscos',
            metadata: { risco_id: risco.id },
            created_at: parseDataLocal(risco.data_proxima_revisao!).toISOString(), isAutomatic: true
          });
        }
      });

      (aprovacoesDocumentos || []).forEach(aprovacao => {
        const solicitanteNome = (aprovacao as any).profiles?.nome || t('fin.comum.usuario');
        const documentoNome = (aprovacao as any).documentos?.nome || t('fin.comum.documento');
        
        notificacoes.push({
          id: `aprovacao-doc-${aprovacao.id}`,
          title: t('fin.notif.solicitacaoAprovacao'),
          message: t('fin.notif.solicitacaoAprovacaoMsg', { solicitante: solicitanteNome, documento: documentoNome }),
          type: 'info', read: false, link_to: `/documentos?aprovar=${aprovacao.documento_id}`,
          metadata: { documento_id: aprovacao.documento_id },
          created_at: aprovacao.created_at, isAutomatic: true
        });
      });

      return notificacoes.map(notif => ({
        ...notif,
        read: readIds.has(notif.id)
      }));
    },
    enabled: !!user && !!profile?.empresa_id,
    staleTime: 5 * 60 * 1000,
  });

  const typePriority: Record<string, number> = { error: 0, warning: 1, info: 2, success: 3 };
  const allNotifications = [...notifications, ...automaticNotifications]
    .sort((a, b) => {
      if (!a.read && b.read) return -1;
      if (a.read && !b.read) return 1;
      const prioDiff = (typePriority[a.type] ?? 4) - (typePriority[b.type] ?? 4);
      if (prioDiff !== 0) return prioDiff;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 30);

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .eq('user_id', user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: () => {
      toast({
        title: t('dashboard.error'),
        description: t('notifications.errorMarkRead'),
        variant: 'destructive',
      });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('read', false)
        .eq('user_id', user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleMarkAllAsRead = () => {
    marcarLidas(automaticNotifications.filter((n) => !n.read).map((n) => n.id));
    markAllAsReadMutation.mutate();
  };

  const unreadCount = allNotifications.filter(n => !n.read).length;
  const hasOpenWork = (!priorities.isError && (priorities.data?.criticalAlerts ?? 0) > 0) || (!tasks.isError && tasks.total > 0);
  const previousUnreadCount = React.useRef<number | null>(null);
  const [bellArrival, setBellArrival] = React.useState(false);

  React.useEffect(() => {
    const previous = previousUnreadCount.current;
    previousUnreadCount.current = unreadCount;
    if (previous === null || unreadCount <= previous) return;

    setBellArrival(false);
    const start = requestAnimationFrame(() => setBellArrival(true));
    const stop = window.setTimeout(() => setBellArrival(false), 520);
    return () => {
      cancelAnimationFrame(start);
      window.clearTimeout(stop);
    };
  }, [unreadCount]);

  const markRead = (notification: Notification) => {
    if (notification.read) return;
    if (notification.isAutomatic) {
      marcarLidas([notification.id]);
    } else {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    markRead(notification);
    // Aviso de outro cliente: entrar nesse cliente e abrir lá o link.
    const troca = trocaParaNotificacao(notification, profile?.empresa_id);
    if (troca) {
      setIsOpen(false);
      void entrarEmpresa(troca.empresaId, troca.destino);
      return;
    }
    setDetail(notification);
    setIsOpen(false);
  };

  // Registo concreto referido pela notificação (quando existe referência).
  const detailTarget = resolveNotificationTarget(detail);
  const { data: targetRow, isLoading: targetLoading } = useQuery({
    queryKey: ['notification-target', detailTarget?.entityKey, detailTarget?.id, profile?.empresa_id],
    queryFn: async () =>
      (await fetchEntityById(detailTarget!.entityKey, detailTarget!.id, profile?.empresa_id)) ?? null,
    enabled: !!detailTarget,
    staleTime: 60 * 1000,
  });
  const targetMissing = !!detailTarget && !targetLoading && !targetRow;

  const handleNavigateFromDetail = () => {
    if (detailTarget && targetRow) {
      navigate(routeForEntity(detailTarget.entityKey, targetRow));
      setDetail(null);
      return;
    }
    if (detail?.link_to) {
      navigate(detail.link_to);
      setDetail(null);
    }
  };

  type Tone = 'success' | 'warning' | 'destructive' | 'info';
  const getTypeTone = (type: string): Tone => {
    switch (type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'destructive';
      default: return 'info';
    }
  };

  const TONE_CLS: Record<Tone, { accent: string; chipBg: string; chipRing: string; iconText: string; chipSolid: string }> = {
    success:     { accent: 'bg-success',     chipBg: 'bg-success/10',     chipRing: 'ring-success/25',     iconText: 'text-success',     chipSolid: 'bg-success' },
    warning:     { accent: 'bg-warning',     chipBg: 'bg-warning/10',     chipRing: 'ring-warning/25',     iconText: 'text-warning',     chipSolid: 'bg-warning' },
    destructive: { accent: 'bg-destructive', chipBg: 'bg-destructive/10', chipRing: 'ring-destructive/25', iconText: 'text-destructive', chipSolid: 'bg-destructive' },
    info:        { accent: 'bg-info',        chipBg: 'bg-info/10',        chipRing: 'ring-info/25',        iconText: 'text-info',        chipSolid: 'bg-info' },
  };

  const localeDeData = dateFnsLocale();
  const formatRelative = (iso: string) => {
    const d = new Date(iso);
    const diffSec = (Date.now() - d.getTime()) / 1000;
    if (diffSec < 45) return t('notifications.justNow');
    return formatDistanceToNow(d, { addSuffix: true, locale: localeDeData });
  };

  // Agrupamento por prioridade visual (urgente / atenção / informativo)
  type Group = 'urgent' | 'attention' | 'info';
  const groupOf = (type: string): Group =>
    type === 'error' ? 'urgent' : type === 'warning' ? 'attention' : 'info';

  const groups: Record<Group, typeof allNotifications> = { urgent: [], attention: [], info: [] };
  allNotifications.forEach((n) => groups[groupOf(n.type)].push(n));

  const groupMeta: Array<{ key: Group; label: string; tone: Tone }> = [
    { key: 'urgent',     label: t('notifications.groupUrgent'),     tone: 'destructive' },
    { key: 'attention',  label: t('notifications.groupAttention'),  tone: 'warning' },
    { key: 'info',       label: t('notifications.groupInfo'),       tone: 'info' },
  ];

  const renderItem = (notification: Notification) => {
    const tone = getTypeTone(notification.type);
    const toneCls = TONE_CLS[tone];
    const moduleMeta = resolveNotificationModule(notification);
    const ModuleIcon = moduleMeta.Icon;
    const moduleLabel = t(moduleMeta.i18nKey);
    const { title: displayTitle, message: displayMessage } = getNotificationDisplay(notification, t);

    const abrir = notification.link_to
      ? (t('common.open') !== 'common.open' ? t('common.open') : 'Abrir')
      : (t('notifications.viewDetails') !== 'notifications.viewDetails' ? t('notifications.viewDetails') : 'Ver');
    return (
      <li key={notification.id} className="relative pl-6 animate-notification-enter">
        <span
          aria-hidden
          className={cn(
            'absolute left-[3px] top-2 h-2.5 w-2.5 rounded-full ring-4 ring-popover',
            notification.read ? 'border-2 border-muted-foreground/50 bg-popover' : toneCls.accent,
          )}
        />
        <button
          type="button"
          onClick={() => handleNotificationClick(notification)}
          className="group flex w-full items-start gap-3 rounded-md py-1.5 pr-1 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <div className="min-w-0 flex-1">
            <p className="mb-0.5 flex items-center gap-1.5 truncate text-micro font-semibold text-muted-foreground">
              <ModuleIcon className={cn('h-3.5 w-3.5', toneCls.iconText)} strokeWidth={1.75} />
              {moduleLabel}
            </p>
            <p className={cn('text-sm font-semibold leading-snug tracking-tight break-words line-clamp-2', notification.read ? 'text-muted-foreground' : 'text-foreground')}>
              {displayTitle}
            </p>
            {displayMessage && (
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground break-words line-clamp-2">{displayMessage}</p>
            )}
            {notification.empresa_id && notification.empresa_id !== profile?.empresa_id && nomeDaEmpresa(notification.empresa_id) && (
              <p className="mt-0.5 truncate text-micro font-semibold text-info">
                {t('consultoria.notificacao.deCliente', { cliente: nomeDaEmpresa(notification.empresa_id)! })}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
            <span className="text-micro tabular-nums text-muted-foreground whitespace-nowrap">{formatRelative(notification.created_at)}</span>
            <span className="text-xs font-semibold text-primary group-hover:underline">{abrir}</span>
          </div>
        </button>
      </li>
    );
  };

  // Detalhe da notificação
  const detailModule = detail ? resolveNotificationModule(detail) : null;
  const detailToneKey: StatusTone = detail
    ? (getTypeTone(detail.type) === 'destructive' ? 'destructive' : (getTypeTone(detail.type) as StatusTone))
    : 'neutral';
  const detailToneCls = detail ? TONE_CLS[getTypeTone(detail.type)] : null;
  const DetailIcon = detailModule?.Icon;
  const detailDisplay = detail ? getNotificationDisplay(detail, t) : null;
  const detailGroupLabel = detail
    ? (detail.type === 'error'
        ? t('notifications.groupUrgent')
        : detail.type === 'warning'
        ? t('notifications.groupAttention')
        : t('notifications.groupInfo'))
    : '';

  return (
    <>
      <Popover
        open={isOpen}
        onOpenChange={(next) => {
          setIsOpen(next);
          if (next && tab === 'news') changelog.markSeen();
          /*
            Ver é ler.

            Antes, so clicar numa notificacao a marcava — e ninguem clica em
            «contrato X vence em 30 dias» para depois voltar atras. O resultado
            era um sino permanentemente vermelho, que se aprende a ignorar. Ao
            fechar o painel, o que esteve a vista fica lido.
          */
          if (!next && tab === 'alerts') {
            marcarLidas(allNotifications.filter((n) => n.isAutomatic && !n.read).map((n) => n.id));
            const gravadasPorLer = allNotifications
              .filter((n) => !n.isAutomatic && !n.read)
              .map((n) => n.id);
            if (gravadasPorLer.length > 0) markAllAsReadMutation.mutate();
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('notifications.title')}
            className={cn(
              'relative h-9 w-9 p-0 rounded-lg transition-ui',
              (unreadCount > 0 || changelog.hasNew || hasOpenWork) && 'ring-1 ring-primary/25 bg-primary/[0.04]'
            )}
          >
            <IconBell className={cn('h-[18px] w-[18px]', bellArrival && 'akuris-bell-arrival')} strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-md bg-destructive px-1 text-micro font-semibold leading-none text-destructive-foreground tabular-nums shadow-[0_2px_6px_-1px_hsl(var(--destructive)/0.5)]"
                aria-label={`${unreadCount} ${t('notifications.unread')}`}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            {unreadCount === 0 && (changelog.hasNew || hasOpenWork) && (
              <span
                aria-hidden
                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--background))]"
              />
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[384px] max-w-[calc(100vw-2rem)] p-0 overflow-hidden border-border/60 shadow-[0_16px_40px_-10px_hsl(var(--primary)/0.18)]"
          align="end"
          sideOffset={8}
        >
          {/* Header editorial */}
          <div className="px-4 pt-4 pb-3 border-b border-border/60 bg-gradient-to-b from-surface-1 to-surface-2">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-primary/70 leading-none">
                  {tab === 'news' ? t('changelog.title') : t('notifications.eyebrow')}
                </p>
                {/*
                   O resumo descreve a LISTA, não o que já foi visto.

                   Dizia «Tudo em dia» sempre que `unreadCount` era zero — e
                   estas notificações são calculadas e marcam-se ao abrir o
                   sino, por isso zero é o estado normal a partir da segunda
                   vez. Medido: «Tudo em dia» em cima de nove avisos, entre
                   eles um risco com revisão atrasada há 43 dias e um contrato
                   vencido há 33. Lida não é resolvida, e o cabeçalho do painel
                   é o sítio mais visto para dizer o contrário do que está por
                   baixo.
                */}
                <p className="mt-1.5 text-sm font-semibold text-foreground tracking-tight tabular-nums">
                  {tab === 'news'
                    ? t('changelog.subtitle')
                    : priorities.isError || tasks.isError ? t('experience.loadError')
                    : !priorities.isLoading && !tasks.isLoading && hasOpenWork
                    ? t('experience.notificationSummary', { critical: priorities.data?.criticalAlerts ?? 0, pending: tasks.total })
                    : unreadCount > 0
                    ? `${unreadCount} ${unreadCount === 1 ? t('notifications.unreadOne') : t('notifications.unread')}`
                    : groups.urgent.length > 0
                    ? groups.urgent.length === 1
                      ? t('notifications.summaryUrgentOne')
                      : t('notifications.summaryUrgent', { n: String(groups.urgent.length) })
                    : allNotifications.length > 0
                    ? t('notifications.summaryOpen', { n: String(allNotifications.length) })
                    : t('notifications.allCaughtUp')}
                </p>
              </div>
              {tab === 'alerts' && unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="shrink-0 inline-flex items-center gap-1 text-micro font-semibold text-primary hover:text-primary/80 transition-colors whitespace-nowrap"
                >
                  {t('notifications.markAllRead')}
                  <IconArrowRight className="h-3 w-3" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 px-3 py-2 border-b border-border/60">
            {([
              { key: 'alerts' as const, label: t('changelog.tabAlerts'), dot: unreadCount > 0 },
              { key: 'tasks' as const, label: t('experience.notificationTasks'), dot: !tasks.isError && tasks.total > 0 },
              { key: 'news' as const, label: t('changelog.tabNews'), dot: changelog.hasNew },
            ]).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key);
                  if (item.key === 'news') changelog.markSeen();
                }}
                aria-pressed={tab === item.key}
                className={cn(
                  'relative inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors',
                  'after:absolute after:inset-x-2 after:-bottom-[9px] after:h-0.5 after:rounded-full',
                  tab === item.key
                    ? 'text-primary after:bg-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.label}
                {item.dot && tab !== item.key && (
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </div>

          {tab === 'news' ? (
            <ScrollArea className="max-h-[460px]">
              <ChangelogPanel
                entries={changelog.entries}
                loading={changelog.loading}
                onOpenDetail={() => setIsOpen(false)}
              />
            </ScrollArea>
          ) : tab === 'tasks' ? (
            <div className="max-h-[min(460px,60dvh)] overflow-y-auto"><NotificationTasks key={profile?.empresa_id} onNavigate={() => setIsOpen(false)} /></div>
          ) : (
          <div className="max-h-[min(460px,60dvh)] overflow-y-auto">
            <div className="border-b border-border/60 px-4 py-3">
              {priorities.isError ? <QueryError onRetry={() => void priorities.refetch()} /> : priorities.isLoading ? <p className="text-xs text-muted-foreground" role="status">{t('common.loading')}</p> : (
                <button type="button" onClick={() => { setIsOpen(false); setCriticalOpen(true); }} className="flex w-full items-center gap-3 rounded-md py-1 text-left focus-visible:outline-primary">
                  <span className={cn("text-xl font-semibold tabular-nums", (priorities.data?.criticalAlerts ?? 0) > 0 ? "text-destructive" : "text-muted-foreground")}>{priorities.data?.criticalAlerts ?? 0}</span>
                  <span className="flex-1 text-xs font-medium">{t((priorities.data?.criticalAlerts ?? 0) > 0 ? 'experience.notificationCritical' : 'experience.notificationCriticalEmpty')}</span>
                  <IconArrowRight aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            {!user ? (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                {t('notifications.loginToView')}
              </div>
            ) : savedError || automaticError ? (
              <div className="p-4"><QueryError onRetry={() => { void retrySaved(); void retryAutomatic(); }} /></div>
            ) : isLoading || automaticLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <AkurisPulse size={48} />
                <p className="text-xs text-muted-foreground">{t('common.loading')}</p>
              </div>
            ) : allNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <IconBell className="h-7 w-7 text-muted-foreground mb-3" strokeWidth={1.5} />
                <p className="text-sm font-semibold text-foreground tracking-tight">
                  {t('experience.noOtherNotifications')}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1 max-w-[260px]">
                  {t('experience.noOtherNotificationsHint')}
                </p>
              </div>
            ) : (
              <div className="px-4 py-3 space-y-4">
                {(() => {
                  const porDia = agruparPorDia(allNotifications);
                  const rotulo: Record<GrupoDia, string> = {
                    today: t('notifications.dayToday'),
                    yesterday: t('notifications.dayYesterday'),
                    week: t('notifications.dayWeek'),
                    older: t('notifications.dayOlder'),
                  };
                  return ORDEM_GRUPOS.map((g) => porDia[g].length === 0 ? null : (
                    <section key={g} aria-label={rotulo[g]}>
                      <p className="mb-2 text-xs font-semibold text-muted-foreground">{rotulo[g]}</p>
                      <ol className="relative space-y-3 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-border">
                        {porDia[g].map(renderItem)}
                      </ol>
                    </section>
                  ));
                })()}
              </div>
            )}
          </div>
          )}
        </PopoverContent>
      </Popover>

      <AlertsDetailDialog open={criticalOpen} onOpenChange={setCriticalOpen} alertDetails={priorities.data?.alertDetails ?? []} breakdown={priorities.data?.criticalBreakdown ?? { riscosCriticos: 0, naoConformidadesCriticas: 0, incidentesCriticos: 0, prazosVencidos: 0 }} />

      {/* Detalhe completo da notificação */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="sm:max-w-lg">
          {detail && detailModule && DetailIcon && detailToneCls && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      'flex shrink-0 items-center justify-center pt-0.5',
                      detailToneCls.iconText
                    )}
                  >
                    <DetailIcon className="h-6 w-6" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-primary/70 leading-none">
                      {t(detailModule.i18nKey)}
                    </p>
                    <DialogTitle className="mt-1.5 text-base font-semibold leading-tight tracking-tight break-words">
                      {detailDisplay?.title ?? detail.title}
                    </DialogTitle>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusBadge tone={detailToneKey}>
                        {detailGroupLabel}
                      </StatusBadge>
                      <span className="text-micro text-muted-foreground tabular-nums">
                        {format(new Date(detail.created_at), 'PPp', { locale: localeDeData })}
                      </span>
                      <span className="text-micro text-muted-foreground">
                        · {formatRelative(detail.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="mt-2 max-h-[50vh] overflow-y-auto">
                {detailDisplay?.message ? (
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
                    {detailDisplay.message}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    {t('notifications.noNotifications')}
                  </p>
                )}
              </div>

              {targetMissing && (
                <p className="mt-3 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                  {t('notifications.recordMissing')}
                </p>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setDetail(null)}>
                   {t('common.close')}
                </Button>
                {(detailTarget || detail.link_to) && (
                  <Button
                    onClick={handleNavigateFromDetail}
                    className="gap-1"
                    disabled={targetMissing || (!!detailTarget && targetLoading)}
                  >
                    {detailTarget
                      ? t('notifications.openRecord')
                      : t('sweepCore.notifications.openModule')}
                    <IconExternal className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NotificationCenter;
