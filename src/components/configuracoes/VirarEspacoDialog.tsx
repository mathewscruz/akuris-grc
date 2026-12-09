import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DialogShell } from '@/components/ui/dialog-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/lib/toast';

interface Props {
  espaco: { id: string; nome: string } | null;
  onOpenChange: (open: boolean) => void;
  /** A virada ficou feita (com ou sem convite): a lista deve recarregar. */
  onDone: () => void;
}

type Licenca = 'trial' | 'em_operacao';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Virada (só a equipa Akuris): o espaço do cliente passa a conta B2B própria, com o
 * plano escolhido, e a consultoria deixa de o ver. Depois convida o primeiro admin.
 * Se o convite falhar, a virada já está feita: só se repete o convite.
 */
export function VirarEspacoDialog({ espaco, onOpenChange, onDone }: Props) {
  const { t } = useLanguage();
  const [plano, setPlano] = useState('');
  const [licenca, setLicenca] = useState<Licenca>('trial');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [aVirar, setAVirar] = useState(false);
  const [convidando, setConvidando] = useState(false);
  const [conviteFalhou, setConviteFalhou] = useState(false);

  const planos = useQuery({
    queryKey: ['admin-akuris-planos-para-virada'],
    enabled: !!espaco,
    queryFn: async () => {
      const { data, error } = await supabase.from('planos').select('id, nome, permite_espacos_cliente')
        .eq('ativo', true).order('ordem');
      if (error) throw error;
      // O cliente vira conta comum: o plano Partner (de consultorias) não é opção.
      return (data ?? []).filter((p) => !p.permite_espacos_cliente);
    },
  });

  const fechar = (aberto: boolean) => {
    if (!aberto) {
      setPlano(''); setLicenca('trial'); setNome(''); setEmail('');
      setConviteFalhou(false);
    }
    onOpenChange(aberto);
  };

  const convidar = async () => {
    if (!espaco) return;
    setConvidando(true);
    const { error } = await supabase.functions.invoke('create-user', {
      body: { email: email.trim().toLowerCase(), nome: nome.trim(), role: 'admin', empresa_id: espaco.id },
    });
    setConvidando(false);
    if (error) {
      setConviteFalhou(true);
      return;
    }
    toast.success(t('adminAkuris.virada.feita', { cliente: espaco.nome, email: email.trim().toLowerCase() }));
    onDone();
    fechar(false);
  };

  const virar = async () => {
    if (!espaco) return;
    setAVirar(true);
    const { error } = await supabase.rpc('akuris_virar_espaco', {
      p_espaco: espaco.id, p_plano_id: plano, p_status_licenca: licenca,
    });
    setAVirar(false);
    if (error) {
      toast.error(t('adminAkuris.virada.erro'));
      return;
    }
    onDone();
    await convidar();
  };

  const faltaAlgo = !plano || !nome.trim() || !EMAIL.test(email.trim());

  if (conviteFalhou) {
    return (
      <DialogShell
        open={!!espaco}
        onOpenChange={fechar}
        title={t('adminAkuris.virada.titulo', { cliente: espaco?.nome ?? '' })}
        footer={({ requestClose }) => (
          <>
            <Button variant="outline" onClick={requestClose}>{t('adminAkuris.virada.fechar')}</Button>
            <Button onClick={convidar} loading={convidando}>{t('adminAkuris.virada.tentarConvite')}</Button>
          </>
        )}
        size="md"
      >
        <div role="alert" className="space-y-2 text-sm">
          <p className="font-medium">{t('adminAkuris.virada.conviteFalhouTitulo')}</p>
          <p className="text-muted-foreground">{t('adminAkuris.virada.conviteFalhou', { email: email.trim().toLowerCase() })}</p>
        </div>
      </DialogShell>
    );
  }

  return (
    <DialogShell
      open={!!espaco}
      onOpenChange={fechar}
      title={t('adminAkuris.virada.titulo', { cliente: espaco?.nome ?? '' })}
      description={t('adminAkuris.virada.descricao')}
      onSubmit={virar}
      submitLabel={t('adminAkuris.virada.confirmar')}
      isSubmitting={aVirar || convidando}
      submitDisabled={faltaAlgo}
      submitBlockedReason={faltaAlgo ? t('adminAkuris.virada.preencha') : undefined}
      isDirty={!!(plano || nome || email)}
      size="md"
    >
      <div className="space-y-5 text-sm">
        <p className="rounded-lg border border-border bg-muted/40 p-3 text-muted-foreground">{t('adminAkuris.virada.aviso')}</p>

        <fieldset className="space-y-2">
          <legend className="font-medium">{t('adminAkuris.virada.plano')}</legend>
          {planos.isLoading ? (
            <p className="text-muted-foreground">{t('adminAkuris.virada.carregandoPlanos')}</p>
          ) : (
            <RadioGroup value={plano} onValueChange={setPlano}>
              {(planos.data ?? []).map((p) => (
                <div key={p.id} className="flex items-center gap-2">
                  <RadioGroupItem id={`virada-plano-${p.id}`} value={p.id} />
                  <Label htmlFor={`virada-plano-${p.id}`}>{p.nome}</Label>
                </div>
              ))}
            </RadioGroup>
          )}
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="font-medium">{t('adminAkuris.virada.licenca')}</legend>
          <RadioGroup value={licenca} onValueChange={(v) => setLicenca(v as Licenca)}>
            {(['trial', 'em_operacao'] as const).map((l) => (
              <div key={l} className="flex items-center gap-2">
                <RadioGroupItem id={`virada-licenca-${l}`} value={l} />
                <Label htmlFor={`virada-licenca-${l}`}>{t(`adminAkuris.virada.licencas.${l}`)}</Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="virada-admin-nome">{t('adminAkuris.virada.adminNome')}</Label>
            <Input id="virada-admin-nome" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="virada-admin-email">{t('adminAkuris.virada.adminEmail')}</Label>
            <Input id="virada-admin-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
      </div>
    </DialogShell>
  );
}
