
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { logger, measurePerformance } from '@/lib/logger';
import { ouvirOutrasAbas } from '@/lib/consultoria/troca-de-empresa';

interface Profile {
  id: string;
  user_id: string;
  empresa_id: string | null;
  /** Preenchido enquanto um consultor está dentro de um espaço de cliente: a sua consultoria. */
  empresa_origem_id?: string | null;
  nome: string;
  email: string;
  role: 'super_admin' | 'admin' | 'user' | 'readonly';
  ativo: boolean;
}

interface Company {
  id: string;
  nome: string;
  logo_url: string | null;
  cnpj: string | null;
  contato: string | null;
  ativo: boolean;
  status_licenca: 'trial' | 'em_operacao';
  data_inicio_trial: string | null;
  plano_id: string | null;
  creditos_consumidos: number;
  plano?: {
    nome: string;
    codigo: string;
    creditos_franquia: number;
    icone: string;
    cor_primaria: string;
  };
}

// =============================================================================
// MFA gate global
// =============================================================================
// O MFA é exigido para QUALQUER sessão Supabase exposta ao app — não apenas no
// fluxo de login. Toda sessão (login novo, restaurada do localStorage ou
// refrescada automaticamente pelo SDK) é validada via Edge Function
// `check-mfa-session`. Enquanto a checagem não confirmar uma sessão MFA válida
// nas últimas 24h, o provider mantém user/session = null e sinaliza pending.
//
// MFA_PENDING_KEY (sessionStorage): usado pela tela /auth para reabrir o MFA
// imediatamente quando a sessão ainda está aguardando o segundo fator.
// =============================================================================
export const MFA_PENDING_KEY = 'akuris_mfa_pending';

const MFA_VERIFIED_CACHE_KEY = 'akuris_mfa_verified_session';
const DEVELOPMENT_COMPANY_KEY = 'akuris_dev_company_id';

export const isLocalDataPreview = () => {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false;
  const localHost = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
  const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL ?? '');
  const localSupabase = /^http:\/\/(127\.0\.0\.1|localhost):54321\/?$/i.test(supabaseUrl);
  return localHost && localSupabase;
};

const normalizeCompany = (value: unknown): Company | null => {
  if (!value || typeof value !== 'object') return null;
  const company = value as Company & {
    status_licenca?: 'trial' | 'em_operacao' | null;
    data_inicio_trial?: string | null;
  };
  return {
    ...company,
    status_licenca: company.status_licenca || 'em_operacao',
    data_inicio_trial: company.data_inicio_trial || null,
  };
};

const setMfaPendingFlag = (pending: boolean) => {
  try {
    if (typeof window === 'undefined') return;
    if (pending) sessionStorage.setItem(MFA_PENDING_KEY, '1');
    else sessionStorage.removeItem(MFA_PENDING_KEY);
  } catch {
    /* ignore */
  }
};

const getAuthSessionId = (session: Session | null): string | null => {
  if (!session?.access_token) return null;
  try {
    const encoded = session.access_token.split('.')[1];
    if (!encoded) return null;
    const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    const payload = JSON.parse(atob(padded)) as { session_id?: unknown };
    return typeof payload.session_id === 'string' && payload.session_id ? payload.session_id : null;
  } catch {
    return null;
  }
};

const isMfaPending = (): boolean => {
  try {
    return typeof window !== 'undefined' && sessionStorage.getItem(MFA_PENDING_KEY) === '1';
  } catch {
    return false;
  }
};

const getCachedMfaUntil = (session: Session | null): number => {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = sessionStorage.getItem(MFA_VERIFIED_CACHE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { sessionId?: unknown; expiresAt?: unknown };
    const sessionId = getAuthSessionId(session);
    if (!sessionId || parsed.sessionId !== sessionId || typeof parsed.expiresAt !== 'number') return 0;
    return parsed.expiresAt;
  } catch {
    return 0;
  }
};

const setCachedMfaUntil = (timestampMs: number, session: Session | null = null) => {
  try {
    if (typeof window === 'undefined') return;
    const sessionId = getAuthSessionId(session);
    if (timestampMs > 0 && sessionId) {
      sessionStorage.setItem(MFA_VERIFIED_CACHE_KEY, JSON.stringify({ sessionId, expiresAt: timestampMs }));
    } else {
      sessionStorage.removeItem(MFA_VERIFIED_CACHE_KEY);
    }
  } catch {
    /* ignore */
  }
};

/**
 * Consulta a Edge Function de verificação MFA.
 * Retorna `true` somente quando o backend confirma sessão MFA válida.
 * Em caso de falha de rede, devolve `false` (fail-closed) para não liberar acesso.
 */
/**
 * A MESMA pergunta feita três vezes no mesmo milissegundo.
 *
 * Medido na aba de rede ao entrar: três POST para `check-mfa-session` com o
 * mesmo carimbo temporal. Vêm de três caminhos que disparam juntos —
 * `getSession()` inicial, e os eventos `SIGNED_IN` e `INITIAL_SESSION` do
 * `onAuthStateChange`. O `evalSeqRef` já descartava as RESPOSTAS velhas, mas
 * os três pedidos saíam à mesma.
 *
 * Numa Edge Function a arrancar do frio isso é o triplo da espera e o triplo
 * da superfície de falha, para uma resposta que é forçosamente igual nas três.
 * Enquanto uma pergunta está no ar, quem chegar recebe a mesma promessa.
 */
let perguntaNoAr: { sessionId: string; promise: Promise<{ verified: boolean; expiresAt?: string }> } | null = null;

const checkMfaSessionRemote = (session: Session): Promise<{ verified: boolean; expiresAt?: string }> => {
  const sessionId = getAuthSessionId(session);
  if (!sessionId) return Promise.resolve({ verified: false });
  if (perguntaNoAr?.sessionId === sessionId) return perguntaNoAr.promise;
  const promise = perguntarAoBackend(session).finally(() => {
    if (perguntaNoAr?.sessionId === sessionId) perguntaNoAr = null;
  });
  perguntaNoAr = { sessionId, promise };
  return promise;
};

const perguntarAoBackend = async (session: Session): Promise<{ verified: boolean; expiresAt?: string }> => {
  try {
    const { data, error } = await supabase.functions.invoke('check-mfa-session', {
      body: {},
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (error) {
      logger.warn('check-mfa-session falhou', { module: 'auth', error: String(error) });
      return { verified: false };
    }
    if (data?.verified === true) {
      return { verified: true, expiresAt: data.expires_at };
    }
    return { verified: false };
  } catch (err) {
    logger.warn('Exceção em check-mfa-session', { module: 'auth', error: String(err) });
    return { verified: false };
  }
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  company: Company | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refetchProfile: () => Promise<void>;
  hasTemporaryPassword: boolean;
  checkTemporaryPassword: () => Promise<void>;
  logoUpdateKey: number;
  forceLogoUpdate: () => void;
  initializeUserPermissions: () => Promise<void>;
  debugAuthState: () => void;
  /** Marca uma sessão MFA como válida localmente (chamado após verify-mfa-code). */
  markMfaVerified: (expiresAt?: string) => void;
  /** Troca a empresa efetiva apenas no preview local com Supabase local. */
  selectDevelopmentCompany: (companyId: string) => Promise<void>;
  developmentCompanySwitchEnabled: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasTemporaryPassword, setHasTemporaryPassword] = useState(false);
  const [logoUpdateKey, setLogoUpdateKey] = useState(0);
  // Versão monotônica usada para descartar resultados de evaluateSession
  // antigos que cheguem após um novo (evita "loga e desloga" por corrida).
  const evalSeqRef = React.useRef(0);

  const fetchCompanyById = async (companyId: string) => {
    const { data, error } = await supabase
      .from('empresas')
      .select(`
        id,
        nome,
        logo_url,
        cnpj,
        contato,
        ativo,
        status_licenca,
        data_inicio_trial,
        plano_id,
        creditos_consumidos,
        plano:planos (
          nome,
          codigo,
          creditos_franquia,
          icone,
          cor_primaria
        )
      `)
      .eq('id', companyId)
      .maybeSingle();

    if (error) throw error;
    return data;
  };

  const fetchProfile = async (userId: string) => {
    try {
      logger.debug('Fetching profile for user', { userId, module: 'auth' });

      const { data, error } = await measurePerformance(
        'fetchProfile',
        () => supabase
          .from('profiles')
          .select(`
            *,
            empresas:empresa_id (
              id,
              nome,
              logo_url,
              cnpj,
              contato,
              ativo,
              status_licenca,
              data_inicio_trial,
              plano_id,
              creditos_consumidos,
              plano:planos (
                nome,
                codigo,
                creditos_franquia,
                icone,
                cor_primaria
              )
            )
          `)
          .eq('user_id', userId)
          .single(),
        { userId, module: 'auth' }
      );

      if (error) throw error;

      logger.info('Profile fetched successfully', {
        userId,
        profileId: data.id,
        empresaId: data.empresa_id,
        role: data.role
      });
      let effectiveProfile: Profile = data;
      let effectiveCompany = data.empresas;

      if (isLocalDataPreview() && data.role === 'super_admin') {
        const selectedCompanyId = localStorage.getItem(DEVELOPMENT_COMPANY_KEY);
        if (selectedCompanyId && selectedCompanyId !== data.empresa_id) {
          try {
            const selectedCompany = await fetchCompanyById(selectedCompanyId);
            if (selectedCompany) {
              effectiveProfile = { ...data, empresa_id: selectedCompany.id };
              effectiveCompany = selectedCompany;
            } else {
              localStorage.removeItem(DEVELOPMENT_COMPANY_KEY);
            }
          } catch (error) {
            localStorage.removeItem(DEVELOPMENT_COMPANY_KEY);
            logger.warn('Empresa local selecionada não está disponível', {
              module: 'auth',
              companyId: selectedCompanyId,
              error: error instanceof Error ? error.message : String(error),
            });
          }
        }
      }

      setProfile(effectiveProfile);

      const newCompany = normalizeCompany(effectiveCompany);
      logger.debug('Company updated', {
        empresaId: newCompany?.id,
        empresaNome: newCompany?.nome
      });
      setCompany(newCompany);

      setLogoUpdateKey(prev => prev + 1);
      logger.debug('Logo update key incremented');
    } catch (error) {
      logger.error('Error fetching profile', {
        error: error instanceof Error ? error.message : String(error),
        userId
      });
      setProfile(null);
      setCompany(null);
    }
  };

  const forceLogoUpdate = () => {
    setLogoUpdateKey(prev => prev + 1);
  };

  const initializeUserPermissions = async () => {
    if (!user) return;

    try {
      logger.info('Initializing permissions for user', { userId: user.id, module: 'auth' });
      const { error } = await supabase.rpc('apply_default_permissions_for_user', {
        user_id_param: user.id
      });

      if (error) {
        logger.error('Error initializing user permissions', {
          error: error.message,
          userId: user.id
        });
      } else {
        logger.info('User permissions initialized successfully', { userId: user.id });
      }
    } catch (error) {
      logger.error('Error calling apply_default_permissions_for_user', {
        error: error instanceof Error ? error.message : String(error),
        userId: user.id
      });
    }
  };

  const debugAuthState = () => {
    logger.debug('Current auth state', {
      userId: user?.id,
      sessionExists: !!session,
      profileExists: !!profile,
      companyExists: !!company,
      profileRole: profile?.role,
      profileEmpresaId: profile?.empresa_id,
      module: 'auth'
    });
  };

  const checkTemporaryPassword = async () => {
    if (!user) {
      setHasTemporaryPassword(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('temporary_passwords')
        .select('is_temporary, created_at, expires_at')
        .eq('user_id', user.id)
        .eq('is_temporary', true)
        .maybeSingle();

      if (error) {
        setHasTemporaryPassword(false);
        return;
      }
      setHasTemporaryPassword(!!data?.is_temporary);
    } catch {
      setHasTemporaryPassword(false);
    }
  };

  const refetchProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  const developmentCompanySwitchEnabled = isLocalDataPreview() && profile?.role === 'super_admin';

  const selectDevelopmentCompany = async (companyId: string) => {
    if (!developmentCompanySwitchEnabled || !companyId || !user?.id) {
      throw new Error('A troca de empresa só está disponível para superadministradores no ambiente local.');
    }

    const selectedCompany = await fetchCompanyById(companyId);
    if (!selectedCompany) throw new Error('Empresa não encontrada.');

    // As políticas RLS resolvem a empresa pelo perfil persistido. Alterar só o
    // React Context fazia o cabeçalho mostrar a empresa escolhida, enquanto as
    // leituras e escritas continuavam na empresa anterior. Esta atualização é
    // estritamente local (a função inteira está protegida por
    // `developmentCompanySwitchEnabled`) e mantém frontend e RLS no mesmo
    // tenant durante o QA.
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ empresa_id: companyId })
      .eq('user_id', user.id);
    if (profileError) throw profileError;

    localStorage.setItem(DEVELOPMENT_COMPANY_KEY, companyId);
    setProfile((current) => current ? { ...current, empresa_id: companyId } : current);
    setCompany(normalizeCompany(selectedCompany));
    setLogoUpdateKey((current) => current + 1);

    logger.info('Empresa de desenvolvimento alterada', {
      module: 'auth',
      companyId,
      companyName: selectedCompany.nome,
    });
  };

  const markMfaVerified = (expiresAt?: string) => {
    const expMs = expiresAt ? new Date(expiresAt).getTime() : Date.now() + 24 * 60 * 60 * 1000;
    setMfaPendingFlag(false);
    // Reavalia a sessão Supabase atual para expor user/session ao app sem
    // depender de refreshSession (evita disparar eventos auth duplicados).
    supabase.auth.getSession().then(({ data: { session: current } }) => {
      setCachedMfaUntil(expMs, current);
      evaluateSession(current);
    });
  };

  /**
   * Decide o que expor como sessão "efetiva" para o app.
   * - Se não há sessão Supabase → expõe null (deslogado).
   * - Se há sessão e o cache local diz MFA válido → expõe imediatamente.
   * - Senão chama o backend; se confirmar MFA → expõe; caso contrário marca pending e expõe null.
   */
  const evaluateSession = async (rawSession: Session | null) => {
    const seq = ++evalSeqRef.current;
    const isLatest = () => seq === evalSeqRef.current;

    if (!rawSession?.user) {
      if (!isLatest()) return;
      setMfaPendingFlag(false);
      setCachedMfaUntil(0);
      setSession(null);
      setUser(null);
      setProfile(null);
      setCompany(null);
      setHasTemporaryPassword(false);
      return;
    }

    // Em desenvolvimento, com frontend E Supabase locais, o e-mail de MFA
    // não é um recurso disponível. O bypass fica preso a esses três sinais e
    // não pode ser ativado num preview remoto nem numa base de produção.
    if (isLocalDataPreview()) {
      setMfaPendingFlag(false);
      setCachedMfaUntil(Date.now() + 24 * 60 * 60 * 1000, rawSession);
    }

    // O cache só vale para o mesmo session_id. O marcador pending ganha
    // sempre durante um login novo, mesmo se ainda existir cache antigo.
    const cachedUntil = getCachedMfaUntil(rawSession);
    if (!isMfaPending() && cachedUntil > Date.now()) {
      if (!isLatest()) return;
      setMfaPendingFlag(false);
      setSession(rawSession);
      setUser(rawSession.user);
      setTimeout(() => {
        Promise.all([
          fetchProfileSafe(rawSession.user.id),
          checkTemporaryPasswordForUser(rawSession.user.id),
        ]);
      }, 0);
      return;
    }

    // Sem cache válido → consulta o backend.
    const { verified, expiresAt } = await checkMfaSessionRemote(rawSession);
    if (!isLatest()) return; // descarta resposta antiga

    if (!verified) {
      // Bloqueia a exposição da sessão até o MFA ser concluído.
      setMfaPendingFlag(true);
      setSession(null);
      setUser(null);
      setProfile(null);
      setCompany(null);
      setHasTemporaryPassword(false);
      return;
    }

    // MFA confirmado pelo backend.
    if (expiresAt) setCachedMfaUntil(new Date(expiresAt).getTime(), rawSession);
    setMfaPendingFlag(false);
    setSession(rawSession);
    setUser(rawSession.user);
    setTimeout(() => {
      Promise.all([
        fetchProfileSafe(rawSession.user.id),
        checkTemporaryPasswordForUser(rawSession.user.id),
      ]);
    }, 0);
  };

  // Wrappers para uso interno (necessários antes de declarados acima).
  const fetchProfileSafe = async (userId: string) => fetchProfile(userId);
  const checkTemporaryPasswordForUser = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('temporary_passwords')
        .select('is_temporary')
        .eq('user_id', userId)
        .eq('is_temporary', true)
        .maybeSingle();
      setHasTemporaryPassword(!!data?.is_temporary);
    } catch {
      setHasTemporaryPassword(false);
    }
  };

  useEffect(() => {
    let isSubscribed = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, sess) => {
        if (!isSubscribed) return;
        logger.info('Auth state changed', { event, userId: sess?.user?.id, module: 'auth' });

        // SIGNED_OUT limpa tudo, inclusive cache de MFA.
        if (event === 'SIGNED_OUT') {
          setCachedMfaUntil(0);
          setMfaPendingFlag(false);
          try { sessionStorage.removeItem('akuris_show_login_toast'); } catch { /* ignore */ }
        }

        // Avalia de forma assíncrona para não bloquear o callback.
        setTimeout(() => {
          if (isSubscribed) evaluateSession(sess).finally(() => setLoading(false));
        }, 0);
      }
    );

    // Sessão inicial (refresh, navegação direta etc.).
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!isSubscribed) return;
      logger.debug('Initial session check', { userId: initialSession?.user?.id, module: 'auth' });
      evaluateSession(initialSession).finally(() => {
        if (isSubscribed) setLoading(false);
      });
    });

    return () => {
      isSubscribed = false;
      subscription.unsubscribe();
    };
  }, []);

  // initializeUserPermissions roda quando user fica disponível.
  useEffect(() => {
    if (user) {
      setTimeout(() => {
        initializeUserPermissions();
      }, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const signOut = async () => {
    try { sessionStorage.removeItem('akuris_show_login_toast'); } catch { /* ignore */ }
    // Só este aparelho: o padrão do supabase-js é 'global' e derrubava as
    // sessões de outras abas/dispositivos sem aviso ("Session not found").
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
    // Só limpa o cache MFA/flag DEPOIS de confirmar o signOut bem-sucedido
    setCachedMfaUntil(0);
    setMfaPendingFlag(false);
    if (isLocalDataPreview()) localStorage.removeItem(DEVELOPMENT_COMPANY_KEY);
  };

  // Modo Consultoria: se outra aba trocou de cliente, esta recarrega antes de
  // gravar alguma coisa na empresa errada.
  useEffect(() => {
    const atual = profile?.empresa_id;
    if (!atual) return;
    return ouvirOutrasAbas((empresaId) => {
      if (empresaId !== atual) window.location.reload();
    });
  }, [profile?.empresa_id]);

  const value = {
    user,
    session,
    profile,
    company,
    loading,
    signOut,
    refetchProfile,
    hasTemporaryPassword,
    checkTemporaryPassword,
    logoUpdateKey,
    forceLogoUpdate,
    initializeUserPermissions,
    debugAuthState,
    markMfaVerified,
    selectDevelopmentCompany,
    developmentCompanySwitchEnabled,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
