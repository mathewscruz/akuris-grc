import { matchesSearch as matchesText } from '@/lib/search-utils';
import { useState, useEffect, useMemo, useRef } from 'react';
import { loadAccessInfo, userAccessState } from '@/lib/user-access-info';
import { resendFirstAccessEmail } from '@/lib/resend-first-access';
import { IconAdd, IconEdit, IconDelete, IconMore, IconTime, IconUserCheck, IconPerson, IconShield, IconMail, IconUsers, IconShieldCheck, IconKey } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Chip } from '@/components/ui/chip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import ConfirmDialog from '@/components/ConfirmDialog';
import { format } from 'date-fns';
import { PermissionMatrix } from './PermissionMatrix';
import { DataTable, Column, Filter } from '@/components/ui/data-table';
import { StatStrip } from '@/components/ui/stat-strip';
import { dateFnsLocale, formatDateOnly, formatDateTime } from '@/lib/date-utils';
import { AkurisPulse } from '@/components/ui/AkurisPulse';
import { useLanguage } from '@/contexts/LanguageContext';
import { perfilEmCasa, trazerDeVolta } from '@/lib/consultoria/pessoas';
import { useConsultoria } from '@/hooks/useConsultoria';

const makeUsuarioSchema = (t: (k: string) => string) => z.object({
  nome: z.string().min(1, t('admin.usuarios.zodNomeRequired')),
  email: z.string().email(t('admin.usuarios.zodEmailInvalid')),
  role: z.enum(['super_admin', 'admin', 'user', 'readonly']),
  empresa_id: z.string().optional(),
  permission_profile_id: z.string().optional(),
});

type UsuarioForm = z.infer<ReturnType<typeof makeUsuarioSchema>>;

/**
 * Extrai a mensagem de negócio devolvida por uma edge function em vez de
 * mostrar o genérico "Edge Function returned a non-2xx status code".
 */
const registrationErrorKeys: Record<string, string> = {
  DUPLICATE_USER: 'admin.usuarios.toastUserExists',
  USER_ACCOUNT_REVIEW_REQUIRED: 'admin.usuarios.toastAccountReview',
  USER_LIMIT_REACHED: 'admin.usuarios.toastUserLimit',
  INVALID_PERMISSION_PROFILE: 'admin.usuarios.erroPerfilOutraEmpresa',
  INVALID_REGISTRATION: 'admin.usuarios.toastInvalidRegistration',
  REGISTRATION_UNAVAILABLE: 'admin.usuarios.toastRegistrationUnavailable',
  FORBIDDEN: 'admin.usuarios.toastPermissionDenied',
  USER_NOT_FOUND: 'admin.usuarios.toastUserNotFound',
};

async function extrairMensagemEdge(error: any): Promise<string | null> {
  try {
    const resposta = error?.context as Response | undefined;
    if (resposta && typeof resposta.text === 'function') {
      const texto = await resposta.clone().text();
      if (texto) {
        try {
          const json = JSON.parse(texto);
          return registrationErrorKeys[json?.error] ? json.error : json?.message || json?.error || texto;
        } catch {
          return texto;
        }
      }
    }
  } catch {
    /* ignora */
  }
  return error?.message || null;
}

interface PermissionProfile {
  id: string;
  name: string;
  empresa_id?: string | null;
}

interface Usuario {
  id: string;
  user_id: string;
  nome: string;
  email: string;
  role: string;
  ativo: boolean;
  empresa_id?: string;
  foto_url?: string;
  created_at: string;
  permission_profile_id?: string;
  /** Modo Consultoria: o consultor está agora dentro de um cliente. */
  emCliente?: boolean;
  invitation_sent_at?: string | null;
  invitation_error?: string | null;
  empresas?: {
    nome: string;
  };
  permission_profiles?: {
    name: string;
  };
}

interface UserAccessInfo {
  user_id: string;
  last_sign_in_at: string | null;
  created_at: string;
  has_temp_password: boolean;
  temp_password_created_at?: string;
  temp_password_expires_at?: string;
  first_access_pending: boolean;
}

interface Empresa {
  id: string;
  nome: string;
}

interface Props {
  userRole: string;
}

const GerenciamentoUsuariosEnhanced = ({ userRole }: Props) => {
  const { t } = useLanguage();
  const consultoria = useConsultoria();
  const usuarioSchema = useMemo(() => makeUsuarioSchema(t), [t]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [permissionProfiles, setPermissionProfiles] = useState<PermissionProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmpresa, setFilterEmpresa] = useState<string>('all');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterAcesso, setFilterAcesso] = useState<string>('all');
  const [bulkResending, setBulkResending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<Usuario | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [usuarioToDelete, setUsuarioToDelete] = useState<Usuario | null>(null);
  const [usersAccessInfo, setUsersAccessInfo] = useState<Map<string, UserAccessInfo>>(new Map());
  /** A consulta de último acesso falhou: não sabemos, e não vamos fingir que sabemos. */
  const [acessoIndisponivel, setAcessoIndisponivel] = useState(false);
  const [accessLoading, setAccessLoading] = useState(true);
  const accessRequest = useRef(0);
  const [creating, setCreating] = useState(false);
  const [etapa, setEtapa] = useState<'validar' | 'criar' | null>(null);
  const continuarRef = useRef(false);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [sortField, setSortField] = useState<string>('nome');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const form = useForm<UsuarioForm>({
    resolver: zodResolver(usuarioSchema),
    defaultValues: {
      nome: '',
      email: '',
      role: 'user',
      empresa_id: '',
      permission_profile_id: '',
    },
  });

  const isSuperAdmin = userRole === 'super_admin';

  const fetchUsuarios = async () => {
    try {
      let query = supabase
        .from('profiles')
        .select(`
          id, user_id, nome, email, role, ativo, empresa_id, foto_url,
          created_at, permission_profile_id, invitation_sent_at, invitation_error,
          empresa_origem_id, role_origem, permission_profile_origem_id,
          empresas ( nome ),
          permission_profiles ( name )
        `)
        .order('nome');

      if (!isSuperAdmin) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('empresa_id')
          .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
          .single();

        if (profile?.empresa_id) {
          // Os consultores que estão agora num cliente continuam a ser desta empresa.
          query = query.or(`empresa_id.eq.${profile.empresa_id},empresa_origem_id.eq.${profile.empresa_id}`);
        }
      }

      const { data, error } = await query;
      if (error) throw error;

      const usuariosData = data.map((usuario: any) => {
        const emCasa = perfilEmCasa(usuario);
        return {
        id: usuario.id,
        user_id: usuario.user_id,
        nome: usuario.nome,
        email: usuario.email,
        role: emCasa.role,
        ativo: usuario.ativo,
        empresa_id: emCasa.empresa_id ?? undefined,
        emCliente: emCasa.emCliente,
        foto_url: usuario.foto_url,
        created_at: usuario.created_at,
        permission_profile_id: emCasa.permission_profile_id ?? undefined,
        invitation_sent_at: usuario.invitation_sent_at ?? null,
        invitation_error: usuario.invitation_error ?? null,
        empresas: usuario.empresas,
        permission_profiles: usuario.permission_profiles,
        };
      });

      setUsuarios(usuariosData);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      toast.error(t('admin.usuarios.toastErrorFetch'));
    }
  };

  /**
   * O último acesso vive no `auth.users`, fora do alcance da RLS, e só a edge
   * function o alcança. Quando ela falha, o mapa fica vazio — e um mapa vazio
   * é indistinguível de "ninguém entrou ainda". Era exatamente isso que a tela
   * afirmava: `0 Usuários Ativos` e "Nunca acessou" em todas as linhas, ao lado
   * de uma coluna Status onde todos apareciam como Ativo. Um erro de rede
   * passava por diagnóstico. Agora a ausência de dado diz que é ausência.
   */
  const fetchUsersAccessInfo = async (userIds: string[]) => {
    const request = ++accessRequest.current;
    setAccessLoading(true);
    try {
      const accessMap = await loadAccessInfo<UserAccessInfo>(userIds, async (ids) => {
        const { data, error } = await supabase.functions.invoke('get-user-access-info', {
          body: { user_ids: ids },
        });
        if (error) throw error;
        if (!data?.success || !Array.isArray(data.users)) throw new Error('Invalid access response');
        return data.users;
      });
      if (request !== accessRequest.current) return;
      setUsersAccessInfo(accessMap);
      setAcessoIndisponivel(false);
    } catch (error) {
      if (request !== accessRequest.current) return;
      setUsersAccessInfo(new Map());
      setAcessoIndisponivel(true);
      // Sessão encerrada no servidor (ex.: "sair de todos os dispositivos"):
      // o token local ainda lê tabelas, mas o servidor recusa. Pede novo login.
      const { error: userError } = await supabase.auth.getUser();
      if (userError && /session/i.test(userError.message || '')) {
        toast.error(t('cardsKpi.sweep.sistema.sessaoEncerrada'));
        await supabase.auth.signOut({ scope: 'local' });
        return;
      }
      toast.error(t('admin.usuarios.acessoIndisponivelToast'));
    } finally {
      if (request === accessRequest.current) setAccessLoading(false);
    }
  };

  const fetchEmpresas = async () => {
    try {
      const { data, error } = await supabase
        .from('empresas')
        .select('id, nome')
        .eq('ativo', true)
        .order('nome');

      if (error) throw error;
      setEmpresas(data || []);
    } catch (error) {
      console.error('Erro ao buscar empresas:', error);
    }
  };

  /**
   * Carrega os perfis de permissão da empresa DE DESTINO (a escolhida no
   * formulário), não da empresa do utilizador autenticado. Sem isto, um
   * super-admin a criar um utilizador noutra empresa envia um perfil de outra
   * empresa e a edge function rejeita ("Perfil de permissão não pertence à
   * empresa de destino").
   */
  const fetchPermissionProfiles = async (empresaIdAlvo?: string | null) => {
    try {
      let empresaId = empresaIdAlvo || null;

      if (!empresaId && isSuperAdmin) {
        setPermissionProfiles([]);
        return;
      }

      if (!empresaId) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('empresa_id')
          .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
          .single();
        empresaId = profile?.empresa_id || null;
      }

      if (!empresaId) {
        setPermissionProfiles([]);
        return;
      }

      const { data, error } = await supabase
        .from('permission_profiles')
        .select('id, name, empresa_id')
        // perfis da empresa de destino + perfis globais (empresa_id nulo)
        .or(`empresa_id.eq.${empresaId},empresa_id.is.null`)
        .order('name');

      if (error) throw error;
      setPermissionProfiles((data || []) as PermissionProfile[]);
    } catch (error) {
      console.error('Erro ao buscar perfis de permissão:', error);
      setPermissionProfiles([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchUsuarios(), fetchEmpresas(), fetchPermissionProfiles()]);
      setLoading(false);
    };

    loadData();
  }, []);

  // Recarrega os perfis sempre que a empresa selecionada no formulário mudar
  const empresaSelecionada = form.watch('empresa_id');
  const papelSelecionado = form.watch('role');
  useEffect(() => {
    if (!dialogOpen) return;
    fetchPermissionProfiles(empresaSelecionada || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaSelecionada, dialogOpen]);

  // Se o perfil escolhido deixar de existir na empresa selecionada, limpa-o
  useEffect(() => {
    const atual = form.getValues('permission_profile_id');
    if (!atual) return;
    if (permissionProfiles.length === 0) return;
    if (!permissionProfiles.some((p) => p.id === atual)) {
      form.setValue('permission_profile_id', '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissionProfiles]);

  useEffect(() => {
    void fetchUsersAccessInfo(usuarios.map(u => u.user_id));
  }, [usuarios]);

  const filteredUsuarios = usuarios.filter((usuario) => {
    const matchesSearch = matchesText(searchTerm, usuario.nome, usuario.email);
    const matchesEmpresa = filterEmpresa === 'all' || usuario.empresa_id === filterEmpresa;
    const matchesRole = filterRole === 'all' || usuario.role === filterRole;
    const info = usersAccessInfo.get(usuario.user_id);
    const matchesAcesso =
      filterAcesso === 'all' ||
      (filterAcesso === 'pending' ? !!info?.first_access_pending : !!info?.last_sign_in_at);

    return matchesSearch && matchesEmpresa && matchesRole && matchesAcesso;
  });

  const accessIncomplete = acessoIndisponivel || usuarios.some(u => !usersAccessInfo.has(u.user_id));
  const accessUnknown = accessLoading || accessIncomplete;
  // Stats
  const stats = {
    total: usuarios.length,
    active: usuarios.filter(u => {
      const info = usersAccessInfo.get(u.user_id);
      return info?.last_sign_in_at;
    }).length,
    pending: usuarios.filter(u => {
      const info = usersAccessInfo.get(u.user_id);
      return info?.first_access_pending;
    }).length,
    admins: usuarios.filter(u => u.role === 'admin' || u.role === 'super_admin').length,
  };

  const handleSubmit = async (data: UsuarioForm) => {
    try {
      setCreating(true);
      setEtapa('validar');

      if (isSuperAdmin && data.role !== 'super_admin' && !data.empresa_id) {
        form.setError('empresa_id', {
          type: 'manual',
          message: t('admin.usuarios.empresaObrigatoria'),
        });
        return;
      }
      
      if (editingUsuario) {
        if (editingUsuario.emCliente) await trazerDeVolta(editingUsuario.user_id);
        const profileId = data.permission_profile_id || null;
        const { error } = await supabase
          .from('profiles')
          .update({
            nome: data.nome,
            email: data.email,
            role: data.role,
            empresa_id: data.empresa_id || null,
            permission_profile_id: profileId,
          })
          .eq('user_id', editingUsuario.user_id);

        if (error) throw error;

        // Aplicar permissões do perfil se selecionado
        if (profileId) {
          await supabase.rpc('apply_permission_profile', {
            _profile_id: profileId,
            _user_id: editingUsuario.user_id,
          } as any);
        }

        toast.success(t('admin.usuarios.toastUserUpdated'));
      } else {
        // Validação preventiva: perfil tem de pertencer à empresa de destino
        const perfilEscolhido = data.permission_profile_id
          ? permissionProfiles.find((p) => p.id === data.permission_profile_id)
          : null;
        if (data.permission_profile_id && !perfilEscolhido) {
          toast.error(t('admin.usuarios.erroPerfilOutraEmpresa'));
          return;
        }

        const emailNorm = data.email.trim().toLowerCase();
        // Inactive profiles are restored server-side (create-user returns restored: true).
        if (usuarios.some((u) => u.ativo !== false && (u.email || '').toLowerCase() === emailNorm)) {
          form.setError('email', { type: 'manual', message: t('admin.usuarios.emailJaExiste') });
          return;
        }
        setEtapa('criar');
        const { data: resposta, error } = await supabase.functions.invoke('create-user', {
          body: {
            email: data.email,
            nome: data.nome,
            role: data.role,
            empresa_id: data.empresa_id || null,
            permission_profile_id: data.permission_profile_id || null,
          }
        });

        if (error) {
          const detalhe = await extrairMensagemEdge(error);
          if (detalhe && registrationErrorKeys[detalhe]) {
            toast.error(t(registrationErrorKeys[detalhe], { email: data.email }));
            return;
          }
          if (detalhe?.includes('DUPLICATE_USER') || detalhe?.includes('already been registered')) {
            toast.error(t('admin.usuarios.toastUserExists', { email: data.email }));
            return;
          }
          if (detalhe?.includes('não pertence à empresa')) {
            toast.error(t('admin.usuarios.erroPerfilOutraEmpresa'));
            return;
          }
          toast.error(detalhe || error.message || t('admin.usuarios.toastErrorSave'));
          return;
        }
        if ((resposta as any)?.error) {
          toast.error((resposta as any).message || (resposta as any).error);
          return;
        }
        toast.success(t(resposta?.restored ? 'admin.usuarios.toastUserRestored' : 'admin.usuarios.toastUserCreated'));
        if (resposta?.emailSent === false) toast.warning(t('admin.usuarios.toastInvitationNotSent'));
        else if (resposta?.emailStatus === 'pending') toast.info(t('admin.usuarios.conviteEmEnvio'));
        // O convite sai em segundo plano: atualizar a lista quando já deve ter saído.
        setTimeout(() => { void fetchUsuarios(); }, 6000);
        if (continuarRef.current) {
          const { empresa_id, permission_profile_id, role } = data;
          form.reset({ ...form.getValues(), nome: '', email: '', empresa_id, permission_profile_id, role });
          void fetchUsuarios();
          return;
        }
      }

      setDialogOpen(false);
      form.reset();
      setEditingUsuario(null);
      void fetchUsuarios();
    } catch (error: any) {
      console.error('Erro ao salvar usuário:', error);
      toast.error(error.message || t('admin.usuarios.toastErrorSave'));
    } finally {
      setCreating(false);
      setEtapa(null);
      continuarRef.current = false;
    }
  };

  const handleEdit = (usuario: Usuario) => {
    setEditingUsuario(usuario);
    form.setValue('nome', usuario.nome);
    form.setValue('email', usuario.email);
    form.setValue('role', usuario.role as any);
    form.setValue('empresa_id', usuario.empresa_id || '');
    form.setValue('permission_profile_id', usuario.permission_profile_id || '');
    setDialogOpen(true);
  };

  /** Troca o perfil na própria linha; o aviso permite desfazer. Sempre limitado à empresa do usuário. */
  const changeProfile = async (usuario: Usuario, profileId: string | null, silent = false) => {
    const anterior = usuario.permission_profile_id || null;
    if (usuario.emCliente) {
      try { await trazerDeVolta(usuario.user_id); } catch { toast.error(t('admin.usuarios.toastErrorProfileChange')); return; }
    }
    let q = supabase.from('profiles').update({ permission_profile_id: profileId }).eq('user_id', usuario.user_id);
    if (usuario.empresa_id) q = q.eq('empresa_id', usuario.empresa_id);
    const { error } = await q;
    if (error) { toast.error(t('admin.usuarios.toastErrorProfileChange')); return; }
    if (profileId) {
      await supabase.rpc('apply_permission_profile', { _profile_id: profileId, _user_id: usuario.user_id } as any);
    }
    await fetchUsuarios();
    if (!silent) {
      toast.success(t('admin.usuarios.toastProfileChanged', { nome: usuario.nome }), {
        action: { label: t('common.undo'), onClick: () => changeProfile({ ...usuario, permission_profile_id: profileId || undefined }, anterior, true) },
      });
    }
  };

  const openDeleteDialog = (usuario: Usuario) => {
    setUsuarioToDelete(usuario);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!usuarioToDelete) return;
    
    try {
      const { data: result, error: deleteError } = await supabase.functions.invoke('delete-user-complete', {
        body: {
          user_id: usuarioToDelete.user_id,
          profile_id: usuarioToDelete.id
        }
      });

      if (deleteError) {
        const detail = await extrairMensagemEdge(deleteError);
        throw new Error(detail && registrationErrorKeys[detail] ? t(registrationErrorKeys[detail]) : t('admin.usuarios.toastErrorDelete'));
      }
      if (!result?.success) throw new Error(t('admin.usuarios.toastErrorDelete'));
      if (result.details?.auth_deleted) {
        toast.success(t('admin.usuarios.toastUserDeletedFully'));
      } else {
        toast.warning(t('admin.usuarios.toastUserRemovalPartial'));
      }
      
      await fetchUsuarios();
      setDeleteDialogOpen(false);
      setUsuarioToDelete(null);
    } catch (error: any) {
      console.error('Erro ao excluir usuário:', error);
      toast.error(error.message || t('admin.usuarios.toastErrorDelete'));
    }
  };

  const shouldShowResendButton = (usuario: Usuario) => {
    const accessInfo = usersAccessInfo.get(usuario.user_id);
    return accessInfo?.first_access_pending || false;
  };

  const resendWelcomeEmail = async (usuario: Usuario) => {
    try {
      setActionLoading(prev => ({ ...prev, [`resend-${usuario.id}`]: true }));
      
      await resendFirstAccessEmail(usuario.user_id, t('admin.usuarios.toastErrorResendInvite'));

      toast.success(t('admin.usuarios.toastInviteResentSimple', { nome: usuario.nome }));

      const userIds = usuarios.map(u => u.user_id);
      await fetchUsersAccessInfo(userIds);
      await fetchUsuarios();
    } catch (error: any) {
      console.error('Erro ao reenviar convite:', error);
      toast.error(error.message || t('admin.usuarios.toastErrorResendInvite'));
    } finally {
      setActionLoading(prev => ({ ...prev, [`resend-${usuario.id}`]: false }));
    }
  };

  const [corrigindo, setCorrigindo] = useState<Usuario | null>(null);
  const [novoEmail, setNovoEmail] = useState('');
  const [salvandoEmail, setSalvandoEmail] = useState(false);

  const corrigirEmailEReenviar = async () => {
    if (!corrigindo) return;
    const email = novoEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      toast.error(t('admin.usuarios.corrigirEmailInvalido'));
      return;
    }
    setSalvandoEmail(true);
    try {
      await resendFirstAccessEmail(corrigindo.user_id, t('admin.usuarios.toastErrorResendInvite'), email);
      toast.success(t('admin.usuarios.corrigirEmailSucesso', { email }));
      setCorrigindo(null);
      await fetchUsuarios();
      await fetchUsersAccessInfo(usuarios.map(u => u.user_id));
    } catch (error: any) {
      toast.error(error.message || t('admin.usuarios.toastErrorResendInvite'));
    } finally {
      setSalvandoEmail(false);
    }
  };

  const resetPassword = async (usuario: Usuario) => {
    try {
      setActionLoading(prev => ({ ...prev, [`reset-${usuario.id}`]: true }));

      // A função de envio identifica o destinatário pelo e-mail; enviar apenas
      // o userId fazia com que ela devolvesse sucesso genérico sem enviar nada.
      const { data, error } = await supabase.functions.invoke('send-password-reset', {
        body: { email: usuario.email, userId: usuario.user_id }
      });

      const resetErrorKeys: Record<string, string> = {
        rate_limited: 'admin.usuarios.resetErrRateLimited',
        forbidden: 'admin.usuarios.resetErrForbidden',
        profile_missing: 'admin.usuarios.resetErrNotFound',
        delivery_unavailable: 'admin.usuarios.resetErrUnavailable',
        service_unavailable: 'admin.usuarios.resetErrUnavailable',
        link_generation_failed: 'admin.usuarios.resetErrUnavailable',
      };
      const mensagemPorCodigo = (code?: string) =>
        t(code && resetErrorKeys[code] ? resetErrorKeys[code] : 'admin.usuarios.toastErrorResetPassword');
      if (error) {
        let code: string | undefined;
        try {
          const ctx = (error as any)?.context as Response | undefined;
          if (ctx && typeof ctx.clone === 'function') code = JSON.parse(await ctx.clone().text())?.error_code;
        } catch { /* ignora */ }
        throw new Error(mensagemPorCodigo(code));
      }
      if (data && (data as any).success === false) {
        throw new Error(mensagemPorCodigo((data as any).error_code));
      }

      toast.success(t('admin.usuarios.toastPasswordReset', { email: usuario.email }));
      
      const userIds = usuarios.map(u => u.user_id);
      await fetchUsersAccessInfo(userIds);
    } catch (error: any) {
      console.error('Erro ao resetar senha:', error);
      toast.error(error.message || t('admin.usuarios.toastErrorResetPassword'));
    } finally {
      setActionLoading(prev => ({ ...prev, [`reset-${usuario.id}`]: false }));
    }
  };

  /** Reenvia o convite a todos os utilizadores que nunca acederam. */
  const resendPendingInvites = async () => {
    const pendentes = filteredUsuarios.filter((u) => shouldShowResendButton(u));
    if (pendentes.length === 0) {
      toast.info(t('admin.usuarios.toastNoPendingInvites'));
      return;
    }

    setBulkResending(true);
    let enviados = 0;
    let falhas = 0;

    for (const usuario of pendentes) {
      try {
        await resendFirstAccessEmail(usuario.user_id, t('admin.usuarios.toastErrorResendInvite'));
        enviados++;
      } catch (e) {
        console.error('Falha ao reenviar convite', usuario.email, e);
        falhas++;
      }
    }

    setBulkResending(false);
    if (falhas === 0) {
      toast.success(t('admin.usuarios.toastBulkResendDone', { enviados: String(enviados) }));
    } else {
      toast.warning(t('admin.usuarios.toastBulkResendPartial', { enviados: String(enviados), falhas: String(falhas) }));
    }

    const userIds = usuarios.map(u => u.user_id);
    await fetchUsersAccessInfo(userIds);
    await fetchUsuarios();
  };

  const getRoleBadge = (role: string) => {
    const variants = {
      super_admin: 'default',
      admin: 'secondary',
      user: 'outline',
      readonly: 'destructive'
    } as const;

    const labels = {
      super_admin: t('admin.usuarios.roleSuperAdmin'),
      admin: t('admin.usuarios.roleAdmin'),
      user: t('admin.usuarios.roleUser'),
      readonly: t('admin.usuarios.roleReadonly')
    } as const;

    return (
      <Badge variant={variants[role as keyof typeof variants] || 'outline'}>
        {labels[role as keyof typeof labels] || role}
      </Badge>
    );
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const columns: Column<Usuario>[] = [
    {
      key: 'nome',
      label: t('admin.usuarios.columnUsuario'),
      sortable: true,
      render: (_, usuario) => (
        <div className="flex items-center space-x-3">
          {usuario.foto_url ? (
            <img 
              src={usuario.foto_url} 
              alt={usuario.nome}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 flex items-center justify-center">
              <IconPerson className="h-4 w-4 text-primary" />
            </div>
          )}
          <div>
            <div className="font-medium">{usuario.nome}</div>
            <div className="text-sm text-muted-foreground">{usuario.email}</div>
            {usuario.emCliente && (
              <div className="text-xs text-info">{t('consultoria.pessoas.numCliente')}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      mobilePriority: 2,
      label: t('admin.usuarios.columnPapel'),
      sortable: true,
      render: (value) => getRoleBadge(value),
    },
    {
      key: 'permission_profile_id',
      mobilePriority: 5,
      label: t('admin.usuarios.columnPerfilPermissao'),
      sortable: false,
      render: (_, usuario) => {
        const opcoes = permissionProfiles.filter((p) => !p.empresa_id || !usuario.empresa_id || p.empresa_id === usuario.empresa_id);
        return (
          <Select
            value={usuario.permission_profile_id || 'none'}
            onValueChange={(v) => changeProfile(usuario, v === 'none' ? null : v)}
          >
            <SelectTrigger className="h-8 w-44" aria-label={t('admin.usuarios.columnPerfilPermissao')} onClick={(e) => e.stopPropagation()}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t('admin.usuarios.semPerfil')}</SelectItem>
              {opcoes.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        );
      },
    },
    ...(isSuperAdmin ? [{
      key: 'empresa',
      mobilePriority: 3,
      label: t('admin.usuarios.columnEmpresa'),
      sortable: false,
      render: (_, usuario) => usuario.empresas?.nome || '-',
    } as Column<Usuario>] : []),
    {
      key: 'ativo',
      mobilePriority: 0,
      label: t('admin.usuarios.columnStatus'),
      sortable: true,
      render: (value) => (
        <Chip family="state" tone={value ? 'active' : 'rest'}>
          {value ? t('admin.usuarios.ativo') : t('admin.usuarios.inativo')}
        </Chip>
      ),
    },
    {
      key: 'acesso',
      mobilePriority: 1,
      label: t('admin.usuarios.columnAcesso'),
      sortable: false,
      render: (_, usuario) => {
        const accessInfo = usersAccessInfo.get(usuario.user_id);

        const accessState = userAccessState(accessInfo, accessLoading, acessoIndisponivel);
        if (accessState === 'loading' || accessState === 'unavailable') {
          return <span className="text-sm text-muted-foreground">{t(accessState === 'loading' ? 'common.loading' : 'admin.usuarios.acessoIndisponivel')}</span>;
        }

        if (accessInfo?.last_sign_in_at) {
          return (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-success">
                    <IconUserCheck className="h-4 w-4" />
                    <span className="text-sm">{formatDateTime(accessInfo.last_sign_in_at)}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  {t('admin.usuarios.ultimoAcesso', { data: format(new Date(accessInfo.last_sign_in_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: dateFnsLocale() }) })}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        }
        
        if (accessInfo?.first_access_pending && usuario.invitation_error) {
          return (
            <div className="space-y-1">
              <Badge variant="destructive" className="whitespace-nowrap">{t('admin.usuarios.conviteFalhou')}</Badge>
              <button type="button" className="block text-xs text-primary hover:underline" onClick={() => resendWelcomeEmail(usuario)}>
                {t('admin.usuarios.reenviarConvite')}
              </button>
            </div>
          );
        }

        if (accessInfo?.first_access_pending) {
          // Mostra quando o convite saiu — a informacao que faltava. Com
          // `IconTime` do catalogo e nao `Clock` do lucide: relogio ja tem uma
          // metafora unica no produto.
          return (
            <div className="space-y-1">
              <Badge variant="warning" className="whitespace-nowrap">
                <IconTime className="h-3 w-3 mr-1" />
                {t('admin.usuarios.convitePendente')}
              </Badge>
              {usuario.invitation_sent_at && (
                <div className="text-xs text-muted-foreground">
                  {t('admin.usuarios.conviteEnviadoEm', { data: formatDateTime(usuario.invitation_sent_at) })}
                </div>
              )}
            </div>
          );
        }
        
        return (
          <Badge variant="secondary">{t('admin.usuarios.nuncaAcessou')}</Badge>
        );
      },
    },
    {
      key: 'created_at',
      mobilePriority: 4,
      label: t('admin.usuarios.columnCriadoEm'),
      sortable: true,
      render: (value) => formatDateOnly(value),
    },
    {
      key: 'actions',
      label: t('admin.usuarios.columnAcoes'),
      className: 'w-24 text-right',
      render: (_, usuario) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={t('layout.moreActions')} title={t('layout.moreActions')}>
              <IconMore className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleEdit(usuario)}>
              <IconEdit className="h-4 w-4 mr-2" />
              {t('admin.usuarios.actionEditar')}
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => resetPassword(usuario)}
              disabled={actionLoading[`reset-${usuario.id}`]}
            >
              {actionLoading[`reset-${usuario.id}`] ? (
                <AkurisPulse size={16} className="mr-2" />
              ) : (
                <IconKey className="h-4 w-4 mr-2" />
              )}
              {t('admin.usuarios.actionResetarSenha')}
            </DropdownMenuItem>
            {shouldShowResendButton(usuario) && (
              <DropdownMenuItem 
                onClick={() => resendWelcomeEmail(usuario)}
                disabled={actionLoading[`resend-${usuario.id}`]}
              >
                {actionLoading[`resend-${usuario.id}`] ? (
                  <AkurisPulse size={16} className="mr-2" />
                ) : (
                  <IconMail className="h-4 w-4 mr-2" />
                )}
                {t('admin.usuarios.actionReenviarConvite')}
              </DropdownMenuItem>
            )}
            {shouldShowResendButton(usuario) && (
              <DropdownMenuItem onClick={() => { setCorrigindo(usuario); setNovoEmail(usuario.email); }}>
                <IconEdit className="h-4 w-4 mr-2" />
                {t('admin.usuarios.actionCorrigirEmail')}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-destructive"
              onClick={() => openDeleteDialog(usuario)}
            >
              <IconDelete className="h-4 w-4 mr-2" />
              {t('admin.usuarios.actionExcluir')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const filters: Filter[] = [
    ...(isSuperAdmin ? [{
      key: 'empresa',
      label: t('admin.usuarios.filterEmpresaLabel'),
      options: [
        { value: 'all', label: t('admin.usuarios.filterEmpresaAll') },
        ...empresas.map(e => ({ value: e.id, label: e.nome }))
      ],
      value: filterEmpresa,
      onChange: setFilterEmpresa,
    }] : []),
    {
      key: 'role',
      label: t('admin.usuarios.filterPapelLabel'),
      options: [
        { value: 'all', label: t('admin.usuarios.filterPapelAll') },
        { value: 'super_admin', label: t('admin.usuarios.roleSuperAdmin') },
        { value: 'admin', label: t('admin.usuarios.roleAdministrador') },
        { value: 'user', label: t('admin.usuarios.roleUser') },
        { value: 'readonly', label: t('admin.usuarios.roleReadonly') },
      ],
      value: filterRole,
      onChange: setFilterRole,
    },
    {
      key: 'acesso',
      label: t('admin.usuarios.filterAcessoLabel'),
      options: [
        { value: 'all', label: t('admin.usuarios.filterAcessoAll') },
        { value: 'pending', label: t('admin.usuarios.filterAcessoPending') },
        { value: 'active', label: t('admin.usuarios.filterAcessoActive') },
      ],
      value: filterAcesso,
      onChange: setFilterAcesso,
    },
  ];

  if (consultoria.emEspaco) {
    return (
      <div className="rounded-lg border border-border p-6 text-sm">
        <p className="font-medium">{t('consultoria.pessoas.semUsuariosTitulo')}</p>
        <p className="mt-1 text-muted-foreground">{t('consultoria.pessoas.semUsuarios')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <StatStrip
        items={[
          { key: 'total', label: t('admin.usuarios.statTotalTitle'), value: stats.total, icon: IconUsers },
          { key: 'ativos', label: t('admin.usuarios.statActiveTitle'), value: accessUnknown ? '—' : stats.active, icon: IconUserCheck, hint: accessLoading ? t('common.loading') : accessIncomplete ? t('admin.usuarios.acessoIndisponivel') : t('admin.usuarios.statActiveDesc') },
          { key: 'pendentes', label: t('admin.usuarios.statPendingTitle'), value: accessUnknown ? '—' : stats.pending, icon: IconTime, tone: 'warning', hint: accessLoading ? t('common.loading') : accessIncomplete ? t('admin.usuarios.acessoIndisponivel') : t('admin.usuarios.statPendingDesc') },
          { key: 'admins', label: t('admin.usuarios.statAdminsTitle'), value: stats.admins, icon: IconShieldCheck },
        ]}
      />

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-end">
        {stats.pending > 0 && (
          <Button
            variant="outline"
            onClick={resendPendingInvites}
            disabled={bulkResending}
          >
            {bulkResending ? (
              <AkurisPulse size={16} className="mr-2" />
            ) : (
              <IconMail className="h-4 w-4 mr-2" />
            )}
            {t('admin.usuarios.resendPendingInvitesButton', { total: String(stats.pending) })}
          </Button>
        )}


        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <IconAdd className="h-4 w-4 mr-2" />
              {t('admin.usuarios.newUserButton')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><IconPerson className="h-5 w-5 text-primary" />
                {editingUsuario ? t('admin.usuarios.dialogEditTitle') : t('admin.usuarios.dialogNewTitle')}
              </DialogTitle>
              <DialogDescription>{t('layout.dialogDescription', { title: t('admin.usuarios.fieldNome') })}</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('admin.usuarios.fieldNome')}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('admin.usuarios.fieldEmail')}</FormLabel>
                      <FormControl>
                        <Input {...field} type="email" disabled={!!editingUsuario} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('admin.usuarios.fieldPapel')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('admin.usuarios.fieldPapelPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isSuperAdmin && (
                            <SelectItem value="super_admin">{t('admin.usuarios.roleSuperAdmin')}</SelectItem>
                          )}
                          <SelectItem value="admin">{t('admin.usuarios.roleAdministrador')}</SelectItem>
                          <SelectItem value="user">{t('admin.usuarios.roleUser')}</SelectItem>
                          <SelectItem value="readonly">{t('admin.usuarios.roleReadonly')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="permission_profile_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('admin.usuarios.fieldPerfilPermissao')}</FormLabel>
                      <Select onValueChange={(value) => field.onChange(value === 'none' ? '' : value)} value={field.value || 'none'}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('admin.usuarios.fieldPerfilPermissaoPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">{t('admin.usuarios.semPerfil')}</SelectItem>
                          {permissionProfiles.length === 0 && (
                            <div className="px-2 py-1.5 text-sm text-muted-foreground">
                              {isSuperAdmin && !empresaSelecionada
                                ? t('admin.usuarios.selecioneEmpresaPrimeiro')
                                : t('admin.usuarios.perfisVazios')}
                            </div>
                          )}
                          {permissionProfiles.map((profile) => (
                            <SelectItem key={profile.id} value={profile.id}>
                              {profile.name}
                            </SelectItem>
                          ))}
                        </SelectContent>

                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {isSuperAdmin && (
                  <FormField
                    control={form.control}
                    name="empresa_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('admin.usuarios.fieldEmpresa')}</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(value === 'none' ? '' : value)}
                          value={field.value || (papelSelecionado === 'super_admin' ? 'none' : undefined)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('admin.usuarios.fieldEmpresaPlaceholder')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {papelSelecionado === 'super_admin' && (
                              <SelectItem value="none">{t('admin.usuarios.semEmpresaSuperAdmin')}</SelectItem>
                            )}
                            {empresas.map((empresa) => (
                              <SelectItem key={empresa.id} value={empresa.id}>
                                {empresa.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {papelSelecionado !== 'super_admin' && (
                          <p className="text-xs text-muted-foreground">
                            {t('admin.usuarios.empresaObrigatoriaAjuda')}
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    {t('admin.usuarios.cancelar')}
                  </Button>
                  {!editingUsuario && (
                    <Button type="submit" variant="outline" disabled={creating} onClick={() => { continuarRef.current = true; }}>
                      {t('admin.usuarios.criarEOutro')}
                    </Button>
                  )}
                  <Button type="submit" disabled={creating} aria-live="polite">
                    {creating ? (
                      <AkurisPulse size={16} className="mr-2" />
                    ) : null}
                    {creating && etapa && !editingUsuario
                      ? t(etapa === 'validar' ? 'admin.usuarios.etapaValidar' : 'admin.usuarios.etapaCriar')
                      : editingUsuario ? t('admin.usuarios.atualizar') : t('admin.usuarios.criar')}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        data={filteredUsuarios}
        columns={columns}
        loading={loading || (filterAcesso !== 'all' && accessLoading)}
        error={!accessLoading && filterAcesso !== 'all' && accessIncomplete}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={t('admin.usuarios.searchPlaceholder')}
        filters={filters}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        onRefresh={fetchUsuarios}
        paginated
        emptyState={{
          icon: <IconUsers className="h-12 w-12" />,
          title: t('admin.usuarios.emptyTitle'),
          description: searchTerm ? t('admin.usuarios.emptyDescriptionFiltered') : t('admin.usuarios.emptyDescriptionEmpty'),
        }}
      />

      <Dialog open={!!corrigindo} onOpenChange={(o) => { if (!o && !salvandoEmail) setCorrigindo(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('admin.usuarios.corrigirEmailTitulo')}</DialogTitle>
            <DialogDescription>
              {t('admin.usuarios.corrigirEmailDescricao', { email: corrigindo?.email ?? '' })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="novo-email-convite" className="text-sm font-medium">{t('admin.usuarios.corrigirEmailNovo')}</label>
            <Input
              id="novo-email-convite"
              type="email"
              value={novoEmail}
              onChange={(e) => setNovoEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') corrigirEmailEReenviar(); }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCorrigindo(null)} disabled={salvandoEmail}>{t('common.cancel')}</Button>
            <Button onClick={corrigirEmailEReenviar} disabled={salvandoEmail || !novoEmail.trim()}>
              {salvandoEmail && <AkurisPulse size={16} className="mr-2" />}
              {t('admin.usuarios.corrigirEmailSalvar')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('admin.usuarios.deleteDialogTitle')}
        description={t('admin.usuarios.deleteDialogDescription', { nome: usuarioToDelete?.nome || '' })}
        confirmText={t('admin.usuarios.excluir')}
        cancelText={t('admin.usuarios.cancelar')}
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default GerenciamentoUsuariosEnhanced;
