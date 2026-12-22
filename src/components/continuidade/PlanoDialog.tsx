import { useState, useEffect, useRef } from 'react';
import { DialogShell } from '@/components/ui/dialog-shell';
import { Input } from '@/components/ui/input';
import { DateField } from '@/components/ui/date-field';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEmpresaId } from '@/hooks/useEmpresaId';
import { useAuth } from '@/components/AuthProvider';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconShieldCheck } from '@/components/icons';
import { recoveryHours } from '@/lib/recovery-targets';

interface PlanoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plano?: any;
  onSuccess: () => void;
}

export function PlanoDialog({ open, onOpenChange, plano, onSuccess }: PlanoDialogProps) {
  const { toast } = useToast();
  const { empresaId } = useEmpresaId();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();
  const nomeRef = useRef<HTMLInputElement>(null);
  const [nomeErro, setNomeErro] = useState(false);

  const [form, setForm] = useState({
    nome: '',
    tipo: 'bcp',
    descricao: '',
    escopo: '',
    objetivos: '',
    status: 'rascunho',
    rto_horas: '',
    rpo_horas: '',
    proxima_revisao: '',
    versao: '1.0',
    sistema_id: '',
    criticidade: 'media',
  });
  const [sistemas, setSistemas] = useState<{ id: string; nome_sistema: string }[]>([]);

  useEffect(() => {
    if (!open || !empresaId) return;
    supabase.from('sistemas_privilegiados').select('id, nome_sistema').eq('empresa_id', empresaId).order('nome_sistema')
      .then(({ data }) => setSistemas(data ?? []));
  }, [open, empresaId]);

  useEffect(() => {
    if (!open) return;
    setNomeErro(false);
    if (plano) {
      setForm({
        nome: plano.nome || '',
        tipo: plano.tipo || 'bcp',
        descricao: plano.descricao || '',
        escopo: plano.escopo || '',
        objetivos: plano.objetivos || '',
        status: plano.status || 'rascunho',
        rto_horas: plano.rto_horas?.toString() || '',
        rpo_horas: plano.rpo_horas?.toString() || '',
        proxima_revisao: plano.proxima_revisao || '',
        versao: plano.versao || '1.0',
        sistema_id: plano.sistema_id || '',
        criticidade: plano.criticidade || 'media',
      });
    } else {
      setForm({ nome: '', tipo: 'bcp', descricao: '', escopo: '', objetivos: '', status: 'rascunho', rto_horas: '', rpo_horas: '', proxima_revisao: '', versao: '1.0', sistema_id: '', criticidade: 'media' });
    }
  }, [plano, open]);

  const handleSubmit = async () => {
    if (!form.nome.trim()) {
      setNomeErro(true);
      nomeRef.current?.focus();
      return;
    }
    if (!empresaId) {
      toast({ title: t('ajustesModulos.empresaIndisponivel'), variant: 'destructive' });
      return;
    }
    if ([form.rto_horas, form.rpo_horas].some(v => v !== '' && recoveryHours(v) == null)) {
      toast({ title: t('calculationMethod.recovery'), variant: 'destructive' });
      return;
    }
    setLoading(true);

    const payload = {
      nome: form.nome.trim(),
      tipo: form.tipo,
      descricao: form.descricao || null,
      escopo: form.escopo || null,
      objetivos: form.objetivos || null,
      status: form.status,
      rto_horas: form.rto_horas ? Number(form.rto_horas) : null,
      rpo_horas: form.rpo_horas ? Number(form.rpo_horas) : null,
      proxima_revisao: form.proxima_revisao || null,
      versao: form.versao || '1.0',
      sistema_id: form.sistema_id || null,
      criticidade: form.criticidade,
      empresa_id: empresaId,
      ...(plano ? {} : { created_by: user?.id }),
    };

    try {
      if (plano) {
        const { error } = await supabase.from('continuidade_planos').update(payload).eq('id', plano.id);
        if (error) throw error;
        toast({ title: t('continuidadeComp.planoDialog.toastUpdated') });
      } else {
        const { error } = await supabase.from('continuidade_planos').insert(payload);
        if (error) throw error;
        toast({ title: t('continuidadeComp.planoDialog.toastCreated') });
      }
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast({ title: t('continuidadeComp.planoDialog.toastError'), description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      icon={IconShieldCheck}
      title={plano ? t('continuidadeComp.planoDialog.titleEdit') : t('continuidadeComp.planoDialog.titleNew')}
      size="lg"
      onSubmit={handleSubmit}
      submitLabel={plano ? t('continuidadeComp.planoDialog.submitUpdate') : t('continuidadeComp.planoDialog.submitCreate')}
      isSubmitting={loading}
    >
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nome">{t('continuidadeComp.planoDialog.fieldNome')}</Label>
              <Input
                ref={nomeRef}
                id="nome"
                value={form.nome}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm(p => ({ ...p, nome: value }));
                  if (value.trim()) setNomeErro(false);
                }}
                placeholder={t('continuidadeComp.planoDialog.fieldNomePlaceholder')}
                aria-invalid={nomeErro}
                aria-describedby={nomeErro ? 'continuidade-plano-nome-erro' : undefined}
                className={nomeErro ? 'border-destructive' : undefined}
              />
              {nomeErro && (
                <p id="continuidade-plano-nome-erro" role="alert" className="text-sm text-destructive">
                  {t('continuidadeComp.planoDialog.toastNomeRequired')}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>{t('continuidadeComp.planoDialog.fieldTipo')}</Label>
              <Select value={form.tipo} onValueChange={v => setForm(p => ({ ...p, tipo: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bcp">{t('continuidadeComp.planoDialog.tipoBcp')}</SelectItem>
                  <SelectItem value="drp">{t('continuidadeComp.planoDialog.tipoDrp')}</SelectItem>
                  <SelectItem value="ambos">{t('continuidadeComp.planoDialog.tipoAmbos')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('continuidadeComp.planoDialog.fieldSistema')}</Label>
              <Select value={form.sistema_id || 'none'} onValueChange={v => setForm(p => ({ ...p, sistema_id: v === 'none' ? '' : v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('continuidadeComp.planoDialog.semSistema')}</SelectItem>
                  {sistemas.map(s => <SelectItem key={s.id} value={s.id}>{s.nome_sistema}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('continuidadeComp.planoDialog.fieldCriticidade')}</Label>
              <Select value={form.criticidade} onValueChange={v => setForm(p => ({ ...p, criticidade: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['baixa', 'media', 'alta', 'critica'].map(c => <SelectItem key={c} value={c}>{t(`continuidadeComp.planoDialog.criticidade.${c}`)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">{t('continuidadeComp.planoDialog.fieldDescricao')}</Label>
            <Textarea id="descricao" value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} placeholder={t('continuidadeComp.planoDialog.fieldDescricaoPlaceholder')} rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="escopo">{t('continuidadeComp.planoDialog.fieldEscopo')}</Label>
              <Textarea id="escopo" value={form.escopo} onChange={e => setForm(p => ({ ...p, escopo: e.target.value }))} placeholder={t('continuidadeComp.planoDialog.fieldEscopoPlaceholder')} rows={2} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="objetivos">{t('continuidadeComp.planoDialog.fieldObjetivos')}</Label>
              <Textarea id="objetivos" value={form.objetivos} onChange={e => setForm(p => ({ ...p, objetivos: e.target.value }))} placeholder={t('continuidadeComp.planoDialog.fieldObjetivosPlaceholder')} rows={2} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>{t('continuidadeComp.planoDialog.fieldStatus')}</Label>
              <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="rascunho">{t('continuidadeComp.status.rascunho')}</SelectItem>
                  <SelectItem value="ativo">{t('continuidadeComp.status.ativo')}</SelectItem>
                  <SelectItem value="em_revisao">{t('continuidadeComp.status.em_revisao')}</SelectItem>
                  <SelectItem value="desativado">{t('continuidadeComp.status.desativado')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rto_horas">{t('continuidadeComp.planoDialog.fieldRto')}</Label>
              <Input id="rto_horas" type="number" min="0" step="any" value={form.rto_horas} onChange={e => setForm(p => ({ ...p, rto_horas: e.target.value }))} placeholder={t('continuidadeComp.planoDialog.fieldRtoPlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rpo_horas">{t('continuidadeComp.planoDialog.fieldRpo')}</Label>
              <Input id="rpo_horas" type="number" min="0" step="any" value={form.rpo_horas} onChange={e => setForm(p => ({ ...p, rpo_horas: e.target.value }))} placeholder={t('continuidadeComp.planoDialog.fieldRpoPlaceholder')} />
            </div>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">
            {t('continuidadeComp.planoDialog.recoveryScopeHint')}
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('continuidadeComp.planoDialog.fieldProximaRevisao')}</Label>
              <DateField value={form.proxima_revisao || null} onChange={(v) => setForm(p => ({ ...p, proxima_revisao: v || '' }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="versao">{t('continuidadeComp.planoDialog.fieldVersao')}</Label>
              <Input id="versao" value={form.versao} onChange={e => setForm(p => ({ ...p, versao: e.target.value }))} placeholder={t('continuidadeComp.planoDialog.fieldVersao')} />
            </div>
          </div>
        </div>
    </DialogShell>
  );
}
