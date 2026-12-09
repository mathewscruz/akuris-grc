import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DialogShell } from '@/components/ui/dialog-shell';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/lib/toast';
import { useConsultoria } from '@/hooks/useConsultoria';
import { useCarteira, type LinhaCarteira, type Papel } from '@/hooks/useCarteira';
import type { Database } from '@/integrations/supabase/types';

type Membro = Database['public']['Functions']['consultoria_equipa']['Returns'][number];
type Acesso = 'nenhum' | Exclude<Papel, 'super_admin'>;
interface Perfil { id: string; name: string }

interface Props {
  espaco: LinhaCarteira | null;
  onOpenChange: (open: boolean) => void;
}

/** Quem da consultoria trabalha neste cliente, com que papel e perfil de permissão. */
export function EquipaDoEspacoDialog({ espaco, onOpenChange }: Props) {
  const { t } = useLanguage();
  const { casa } = useConsultoria();
  const espacoId = espaco?.empresa_id ?? null;

  const equipa = useQuery({
    queryKey: ['consultoria-equipa', espacoId],
    enabled: !!espacoId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('consultoria_equipa', { p_espaco: espacoId as string });
      if (error) throw error;
      return (data ?? []) as Membro[];
    },
  });

  // Os perfis de permissão vivem na consultoria e valem em todos os clientes dela.
  const perfis = useQuery({
    queryKey: ['consultoria-perfis', casa?.id ?? null],
    enabled: !!espacoId && !!casa,
    queryFn: async () => {
      const { data, error } = await supabase.from('permission_profiles').select('id, name')
        .eq('empresa_id', casa!.id).order('name');
      if (error) throw error;
      return (data ?? []) as Perfil[];
    },
  });

  return (
    <DialogShell
      open={!!espaco}
      onOpenChange={onOpenChange}
      title={t('consultoria.equipa.titulo', { cliente: espaco?.nome ?? '' })}
      description={t('consultoria.equipa.descricao')}
      footer={({ requestClose }) => <Button variant="outline" onClick={requestClose}>{t('consultoria.equipa.fechar')}</Button>}
      size="lg"
    >
      {equipa.isLoading ? (
        <p className="text-sm text-muted-foreground">{t('consultoria.equipa.carregando')}</p>
      ) : equipa.isError ? (
        <p className="text-sm text-destructive">{t('consultoria.equipa.erro')}</p>
      ) : (
        <ul className="divide-y divide-border">
          {(equipa.data ?? []).map((m) => (
            <LinhaMembro key={m.user_id} membro={m} espacoId={espacoId!} perfis={perfis.data ?? []} />
          ))}
        </ul>
      )}
    </DialogShell>
  );
}

function LinhaMembro({ membro, espacoId, perfis }: { membro: Membro; espacoId: string; perfis: Perfil[] }) {
  const { t } = useLanguage();
  const { definirAcesso, removerAcesso } = useCarteira();
  const inicial: Acesso = (membro.acesso_role as Acesso | null) ?? 'nenhum';
  const [acesso, setAcesso] = useState<Acesso>(inicial);
  const [perfil, setPerfil] = useState<string | null>(membro.acesso_perfil_id);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => { setAcesso(inicial); setPerfil(membro.acesso_perfil_id); }, [inicial, membro.acesso_perfil_id]);

  if (membro.e_admin_da_casa) {
    return (
      <li className="flex flex-wrap items-center justify-between gap-2 py-3">
        <Pessoa membro={membro} />
        <span className="text-xs text-muted-foreground">{t('consultoria.equipa.adminImplicito')}</span>
      </li>
    );
  }

  const mudou = acesso !== inicial || (acesso !== 'nenhum' && acesso !== 'admin' && perfil !== membro.acesso_perfil_id);
  const faltaPerfil = acesso !== 'nenhum' && acesso !== 'admin' && !perfil;

  const salvar = async () => {
    setSalvando(true);
    try {
      if (acesso === 'nenhum') await removerAcesso.mutateAsync({ user: membro.user_id, espaco: espacoId });
      else await definirAcesso.mutateAsync({ user: membro.user_id, espaco: espacoId, role: acesso,
        perfil: acesso === 'admin' ? null : perfil });
      toast.success(t('consultoria.equipa.salvo', { pessoa: membro.nome }));
    } catch {
      toast.error(t('consultoria.equipa.erroSalvar'));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3">
      <Pessoa membro={membro} />
      <div className="flex flex-wrap items-center gap-2">
        <Select value={acesso} onValueChange={(v) => setAcesso(v as Acesso)}>
          <SelectTrigger className="w-40" aria-label={t('consultoria.equipa.acessoDe', { pessoa: membro.nome })}><SelectValue /></SelectTrigger>
          <SelectContent>
            {(['nenhum', 'admin', 'user', 'readonly'] as const).map((a) => (
              <SelectItem key={a} value={a}>{t(`consultoria.equipa.papeis.${a}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {acesso !== 'nenhum' && acesso !== 'admin' && (
          <Select value={perfil ?? undefined} onValueChange={setPerfil}>
            <SelectTrigger className="w-48" aria-label={t('consultoria.equipa.perfilDe', { pessoa: membro.nome })}>
              <SelectValue placeholder={t('consultoria.equipa.escolherPerfil')} />
            </SelectTrigger>
            <SelectContent>
              {perfis.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Button size="sm" onClick={salvar} loading={salvando} disabled={!mudou || faltaPerfil}
          title={faltaPerfil ? t('consultoria.equipa.perfilObrigatorio') : undefined}>
          {t('consultoria.equipa.salvar')}
        </Button>
      </div>
    </li>
  );
}

function Pessoa({ membro }: { membro: Membro }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-medium">{membro.nome}</p>
      <p className="truncate text-xs text-muted-foreground">{membro.email}</p>
    </div>
  );
}
