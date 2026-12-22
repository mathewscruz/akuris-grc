import { useState, useEffect, useRef } from 'react';
import { DateField } from "@/components/ui/date-field";
import { IconCheck, IconCalendar, IconFile, IconChevron, IconChevronLeft, IconMoney, IconUsers, IconChecklist } from '@/components/icons';
import { DialogShell } from '@/components/ui/dialog-shell';
import { useWizardDraft } from '@/hooks/useWizardDraft';
import { toast as sonnerToast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { StatusBadge } from '@/components/ui/status-badge';
import { resolveContratoStatusTone } from '@/lib/status-tone';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { formatStatus } from '@/lib/text-utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { parseDataLocal } from '@/lib/date-utils';
import { useEmpresaMoeda, MOEDAS, SIMBOLO_MOEDA, type MoedaCodigo } from '@/hooks/useEmpresaMoeda';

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
  fornecedor_id: string;
  gestor_contrato: string;
  area_solicitante: string;
  objeto: string;
  observacoes: string;
  clausulas_especiais: string;
  penalidades: string;
  sla_principal: string;
  confidencial: boolean;
}

interface Fornecedor {
  id: string;
  nome: string;
}

interface ContratoDialogWizardProps {
  contrato: Contrato | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  fornecedores: Fornecedor[];
}

const buildSteps = (t: (key: string) => string) => [
  { id: 1, title: t('contratosAtivos.contratoDialogWizard.stepBasicData'), icon: IconFile, description: t('contratosAtivos.contratoDialogWizard.stepBasicDataDescription') },
  { id: 2, title: t('contratosAtivos.contratoDialogWizard.stepValuesAndDates'), icon: IconMoney, description: t('contratosAtivos.contratoDialogWizard.stepValuesAndDatesDescription') },
  { id: 3, title: t('contratosAtivos.contratoDialogWizard.stepParties'), icon: IconUsers, description: t('contratosAtivos.contratoDialogWizard.stepPartiesDescription') },
  { id: 4, title: t('contratosAtivos.contratoDialogWizard.stepDetails'), icon: IconChecklist, description: t('contratosAtivos.contratoDialogWizard.stepDetailsDescription') },
  { id: 5, title: t('contratosAtivos.contratoDialogWizard.stepReview'), icon: IconCheck, description: t('contratosAtivos.contratoDialogWizard.stepReviewDescription') }
];

export function ContratoDialogWizard({ contrato, open, onOpenChange, onSuccess, fornecedores }: ContratoDialogWizardProps) {
  /* A moeda da empresa, não «BRL». Uma empresa configurada em euros via
     todo o contrato novo nascer em reais, e só reparava se olhasse para
     o seletor ao lado do valor. */
  const { moeda: moedaDaEmpresa } = useEmpresaMoeda();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    numero_contrato: '',
    nome: '',
    tipo: 'servicos',
    status: 'rascunho',
    valor: '',
    moeda: moedaDaEmpresa,
    data_inicio: '',
    data_fim: '',
    data_assinatura: '',
    renovacao_automatica: false,
    prazo_renovacao: '30',
    fornecedor_id: '',
    gestor_contrato: '',
    area_solicitante: '',
    objeto: '',
    observacoes: '',
    clausulas_especiais: '',
    penalidades: '',
    sla_principal: '',
    confidencial: false
  });
  const initialForm = useRef(JSON.stringify(formData));
  // Etapas em que já se tentou avançar: só nelas os erros ficam visíveis,
  // e cada erro some sozinho quando o campo passa a ser válido.
  const [attempted, setAttempted] = useState<number[]>([]);
  const [submitTried, setSubmitTried] = useState(false);
  const [focusField, setFocusField] = useState<string | null>(null);
  const resetForm = (values: typeof formData) => {
    initialForm.current = JSON.stringify(values);
    setFormData(values);
  };
  useEffect(() => {
    if (!focusField) return;
    document.getElementById(focusField)?.focus();
    setFocusField(null);
  }, [focusField, currentStep]);
  const [loading, setLoading] = useState(false);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const { toast } = useToast();
  const { t } = useLanguage();
  const STEPS = buildSteps(t);
  const { savedAt: draftSavedAt, loadDraft, clearDraft } = useWizardDraft({
    storageKey: 'contrato', recordId: contrato?.id, values: formData,
    enabled: open && JSON.stringify(formData) !== initialForm.current,
  });

  useEffect(() => {
    if (open) {
      setCurrentStep(1);
      setAttempted([]);
      setSubmitTried(false);
      fetchUsuarios();
      if (contrato) {
        resetForm({
          numero_contrato: contrato.numero_contrato || '',
          nome: contrato.nome || '',
          tipo: contrato.tipo || 'servicos',
          status: contrato.status || 'rascunho',
          valor: contrato.valor?.toString() || '',
          moeda: (contrato.moeda as MoedaCodigo) || moedaDaEmpresa,
          data_inicio: contrato.data_inicio || '',
          data_fim: contrato.data_fim || '',
          data_assinatura: contrato.data_assinatura || '',
          renovacao_automatica: contrato.renovacao_automatica || false,
          prazo_renovacao: contrato.prazo_renovacao?.toString() || '30',
          fornecedor_id: contrato.fornecedor_id || '',
          gestor_contrato: contrato.gestor_contrato || '',
          area_solicitante: contrato.area_solicitante || '',
          objeto: contrato.objeto || '',
          observacoes: contrato.observacoes || '',
          clausulas_especiais: contrato.clausulas_especiais || '',
          penalidades: contrato.penalidades || '',
          sla_principal: contrato.sla_principal || '',
          confidencial: contrato.confidencial || false
        });
      } else {
        resetForm({
          numero_contrato: '',
          nome: '',
          tipo: 'servicos',
          status: 'rascunho',
          valor: '',
          moeda: moedaDaEmpresa,
          data_inicio: '',
          data_fim: '',
          data_assinatura: '',
          renovacao_automatica: false,
          prazo_renovacao: '30',
          fornecedor_id: '',
          gestor_contrato: '',
          area_solicitante: '',
          objeto: '',
          observacoes: '',
          clausulas_especiais: '',
          penalidades: '',
          sla_principal: '',
          confidencial: false
        });
        const rascunho = loadDraft();
        if (rascunho && (rascunho.nome || rascunho.objeto || rascunho.numero_contrato)) {
          setFormData({ ...rascunho, moeda: rascunho.moeda || moedaDaEmpresa });
          sonnerToast(t('common.draftFound'), {
            action: { label: t('common.draftDiscard'), onClick: () => { clearDraft(); resetForm({ ...JSON.parse(initialForm.current) }); } },
          });
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contrato, open]);

  const fetchUsuarios = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('empresa_id')
        .eq('user_id', user?.id)
        .single();

      if (!profile?.empresa_id) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, nome')
        .eq('ativo', true)
        .eq('empresa_id', profile.empresa_id)
        .order('nome');

      if (error) throw error;
      setUsuarios(data || []);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  type Pendencia = { step: number; field: string; message: string };
  const getStepErrors = (step: number): Pendencia[] => {
    const k = 'contratosAtivos.contratoDialogWizard.';
    const out: Pendencia[] = [];
    if (step === 1) {
      if (!formData.numero_contrato.trim()) out.push({ step, field: 'numero_contrato', message: t(k + 'errorNumberRequired') });
      if (!formData.nome.trim()) out.push({ step, field: 'nome', message: t(k + 'errorNameRequired') });
    }
    if (step === 2 && formData.data_inicio && formData.data_fim && parseDataLocal(formData.data_inicio) > parseDataLocal(formData.data_fim)) {
      out.push({ step, field: 'data_inicio', message: t(k + 'errorDateRange') });
    }
    if (step === 3 && !formData.fornecedor_id) out.push({ step, field: 'fornecedor_id', message: t(k + 'errorSupplierRequired') });
    return out;
  };
  const fieldError = (step: number, field: string) =>
    attempted.includes(step) ? getStepErrors(step).find((e) => e.field === field)?.message : undefined;
  const allPendencias = [1, 2, 3].flatMap(getStepErrors);
  const pendenciasVisiveis = submitTried ? allPendencias : attempted.includes(currentStep) ? getStepErrors(currentStep) : [];

  const handleNext = () => {
    const errors = getStepErrors(currentStep);
    if (errors.length) {
      setAttempted((a) => (a.includes(currentStep) ? a : [...a, currentStep]));
      setFocusField(errors[0].field);
      return;
    }
    if (currentStep < STEPS.length) setCurrentStep(currentStep + 1);
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (loading) return;
    // Todas as pendências de uma vez, levando à primeira etapa em falta.
    if (allPendencias.length) {
      setAttempted([1, 2, 3]);
      setSubmitTried(true);
      setCurrentStep(allPendencias[0].step);
      setFocusField(allPendencias[0].field);
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('empresa_id')
        .eq('user_id', user?.id)
        .single();

      const contratoData = {
        numero_contrato: formData.numero_contrato.trim(),
        nome: formData.nome.trim(),
        tipo: formData.tipo,
        status: formData.status,
        valor: formData.valor ? parseFloat(formData.valor) : null,
        moeda: formData.moeda,
        data_inicio: formData.data_inicio || null,
        data_fim: formData.data_fim || null,
        data_assinatura: formData.data_assinatura || null,
        renovacao_automatica: formData.renovacao_automatica,
        prazo_renovacao: formData.prazo_renovacao ? parseInt(formData.prazo_renovacao) : null,
        fornecedor_id: formData.fornecedor_id,
        gestor_contrato: formData.gestor_contrato || null,
        area_solicitante: formData.area_solicitante,
        objeto: formData.objeto,
        observacoes: formData.observacoes,
        clausulas_especiais: formData.clausulas_especiais,
        penalidades: formData.penalidades,
        sla_principal: formData.sla_principal,
        confidencial: formData.confidencial,
        empresa_id: profile?.empresa_id,
        created_by: user?.id
      };

      let error;
      
      if (contrato) {
        const { error: updateError } = await supabase
          .from('contratos')
          .update(contratoData)
          .eq('id', contrato.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('contratos')
          .insert([contratoData]);
        error = insertError;
      }

      if (error) throw error;

      toast({
        title: t('contratosAtivos.common.success'),
        description: t('contratosAtivos.contratoDialogWizard.toastSaveSuccess').replace('{action}', contrato ? t('contratosAtivos.contratoDialogWizard.actionUpdated') : t('contratosAtivos.contratoDialogWizard.actionCreated')),
      });

      clearDraft();
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Erro ao salvar contrato:', error);
      toast({
        title: t('contratosAtivos.common.error'),
        description: t('contratosAtivos.contratoDialogWizard.toastSaveError'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getFornecedorNome = (id: string) => {
    return fornecedores.find(f => f.id === id)?.nome || '-';
  };

  const getUsuarioNome = (id: string) => {
    return usuarios.find(u => u.user_id === id)?.nome || '-';
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="numero_contrato">
                  {t('contratosAtivos.contratoDialogWizard.labelContractNumber')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="numero_contrato"
                  aria-invalid={!!fieldError(1, 'numero_contrato')} aria-describedby={fieldError(1, 'numero_contrato') ? 'numero_contrato-erro' : undefined}
                  value={formData.numero_contrato}
                  onChange={(e) => setFormData({ ...formData, numero_contrato: e.target.value })}
                  placeholder={t('contratosAtivos.contratoDialogWizard.contractNumberPlaceholder')}
                />
                {fieldError(1, 'numero_contrato') && (
                  <p id="numero_contrato-erro" role="alert" className="text-sm text-destructive">{fieldError(1, 'numero_contrato')}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="nome">
                  {t('contratosAtivos.contratoDialogWizard.labelContractName')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="nome"
                  aria-invalid={!!fieldError(1, 'nome')} aria-describedby={fieldError(1, 'nome') ? 'nome-erro' : undefined}
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder={t('contratosAtivos.contratoDialogWizard.contractNamePlaceholder')}
                />
                {fieldError(1, 'nome') && (
                  <p id="nome-erro" role="alert" className="text-sm text-destructive">{fieldError(1, 'nome')}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tipo">{t('contratosAtivos.contratoDialogWizard.labelType')}</Label>
                <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="servicos">{t('contratosAtivos.contratoDialogWizard.typeServicos')}</SelectItem>
                    <SelectItem value="licenciamento">{t('contratosAtivos.contratoDialogWizard.typeLicenciamento')}</SelectItem>
                    <SelectItem value="manutencao">{t('contratosAtivos.contratoDialogWizard.typeManutencao')}</SelectItem>
                    <SelectItem value="consultoria">{t('contratosAtivos.contratoDialogWizard.typeConsultoria')}</SelectItem>
                    <SelectItem value="produto">{t('contratosAtivos.contratoDialogWizard.typeProduto')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">{t('contratosAtivos.contratoDialogWizard.labelStatus')}</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rascunho">{t('contratosAtivos.contratoDialogWizard.statusRascunho')}</SelectItem>
                    <SelectItem value="negociacao">{t('contratosAtivos.contratoDialogWizard.statusNegociacao')}</SelectItem>
                    <SelectItem value="aprovacao">{t('contratosAtivos.contratoDialogWizard.statusAprovacao')}</SelectItem>
                    <SelectItem value="ativo">{t('contratosAtivos.contratoDialogWizard.statusAtivo')}</SelectItem>
                    <SelectItem value="suspenso">{t('contratosAtivos.contratoDialogWizard.statusSuspenso')}</SelectItem>
                    <SelectItem value="encerrado">{t('contratosAtivos.contratoDialogWizard.statusEncerrado')}</SelectItem>
                    <SelectItem value="cancelado">{t('contratosAtivos.contratoDialogWizard.statusCancelado')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="confidencial"
                checked={formData.confidencial}
                onCheckedChange={(checked) => setFormData({ ...formData, confidencial: checked })}
              />
              <Label htmlFor="confidencial">{t('contratosAtivos.contratoDialogWizard.labelConfidential')}</Label>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="valor">{t('contratosAtivos.contratoDialogWizard.labelValue')}</Label>
                <Input
                  id="valor"
                  type="number"
                  /* `min="0"`: um contrato de valor negativo entrava e
                     entrava também na soma da carteira. */
                  min="0"
                  step="0.01"
                  value={formData.valor}
                  onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="moeda">{t('contratosAtivos.contratoDialogWizard.labelCurrency')}</Label>
                <Select value={formData.moeda} onValueChange={(value) => setFormData({ ...formData, moeda: value as MoedaCodigo })}>
                  <SelectTrigger id="moeda">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {/* GBP faltava: o formatador suporta-a, o seletor não
                        a oferecia — um contrato em libras não se podia
                        registar como tal. */}
                    {MOEDAS.map((m) => (
                      <SelectItem key={m} value={m}>{m} ({SIMBOLO_MOEDA[m]})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="data_inicio">{t('contratosAtivos.contratoDialogWizard.labelStartDate')}</Label>
                <DateField
                  id="data_inicio"
                  value={formData.data_inicio || null}
                  onChange={(v) => setFormData({ ...formData, data_inicio: v ?? "" })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="data_fim">{t('contratosAtivos.contratoDialogWizard.labelEndDate')}</Label>
                <DateField
                  id="data_fim"
                  value={formData.data_fim || null}
                  onChange={(v) => setFormData({ ...formData, data_fim: v ?? "" })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="data_assinatura">{t('contratosAtivos.contratoDialogWizard.labelSignatureDate')}</Label>
                <DateField
                  id="data_assinatura"
                  value={formData.data_assinatura || null}
                  onChange={(v) => setFormData({ ...formData, data_assinatura: v ?? "" })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="flex items-center space-x-2">
                <Switch
                  id="renovacao_automatica"
                  checked={formData.renovacao_automatica}
                  onCheckedChange={(checked) => setFormData({ ...formData, renovacao_automatica: checked })}
                />
                <Label htmlFor="renovacao_automatica">{t('contratosAtivos.contratoDialogWizard.labelAutoRenewal')}</Label>
              </div>

              {formData.renovacao_automatica && (
                <div className="space-y-2">
                  <Label htmlFor="prazo_renovacao">{t('contratosAtivos.contratoDialogWizard.labelRenewalTerm')}</Label>
                  <Input
                    id="prazo_renovacao"
                    type="number" min="0"
                    value={formData.prazo_renovacao}
                    onChange={(e) => setFormData({ ...formData, prazo_renovacao: e.target.value })}
                    placeholder={t('contratosAtivos.contratoDialogWizard.renewalTermPlaceholder')}
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fornecedor_id">
                {t('contratosAtivos.contratoDialogWizard.labelSupplier')} <span className="text-destructive">*</span>
              </Label>
              <Select value={formData.fornecedor_id} onValueChange={(value) => setFormData({ ...formData, fornecedor_id: value })}>
                <SelectTrigger id="fornecedor_id" aria-invalid={!!fieldError(3, 'fornecedor_id')} aria-describedby={fieldError(3, 'fornecedor_id') ? 'fornecedor_id-erro' : undefined}>
                  <SelectValue placeholder={t('contratosAtivos.contratoDialogWizard.supplierPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {fornecedores.map((fornecedor) => (
                    <SelectItem key={fornecedor.id} value={fornecedor.id}>
                      {fornecedor.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError(3, 'fornecedor_id') && (
                  <p id="fornecedor_id-erro" role="alert" className="text-sm text-destructive">{fieldError(3, 'fornecedor_id')}</p>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gestor_contrato">{t('contratosAtivos.contratoDialogWizard.labelManager')}</Label>
                <Select value={formData.gestor_contrato} onValueChange={(value) => setFormData({ ...formData, gestor_contrato: value })}>
                  <SelectTrigger id="gestor_contrato">
                    <SelectValue placeholder={t('contratosAtivos.contratoDialogWizard.managerPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {usuarios.map((usuario) => (
                      <SelectItem key={usuario.user_id} value={usuario.user_id}>
                        {usuario.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="area_solicitante">{t('contratosAtivos.contratoDialogWizard.labelRequestingArea')}</Label>
                <Input
                  id="area_solicitante"
                  value={formData.area_solicitante}
                  onChange={(e) => setFormData({ ...formData, area_solicitante: e.target.value })}
                  placeholder={t('contratosAtivos.contratoDialogWizard.requestingAreaPlaceholder')}
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="objeto">{t('contratosAtivos.contratoDialogWizard.labelObject')}</Label>
              <Textarea
                id="objeto"
                value={formData.objeto}
                onChange={(e) => setFormData({ ...formData, objeto: e.target.value })}
                placeholder={t('contratosAtivos.contratoDialogWizard.objectPlaceholder')}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sla_principal">{t('contratosAtivos.contratoDialogWizard.labelMainSla')}</Label>
              <Textarea
                id="sla_principal"
                value={formData.sla_principal}
                onChange={(e) => setFormData({ ...formData, sla_principal: e.target.value })}
                placeholder={t('contratosAtivos.contratoDialogWizard.mainSlaPlaceholder')}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clausulas_especiais">{t('contratosAtivos.contratoDialogWizard.labelSpecialClauses')}</Label>
              <Textarea
                id="clausulas_especiais"
                value={formData.clausulas_especiais}
                onChange={(e) => setFormData({ ...formData, clausulas_especiais: e.target.value })}
                placeholder={t('contratosAtivos.contratoDialogWizard.specialClausesPlaceholder')}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="penalidades">{t('contratosAtivos.contratoDialogWizard.labelPenalties')}</Label>
              <Textarea
                id="penalidades"
                value={formData.penalidades}
                onChange={(e) => setFormData({ ...formData, penalidades: e.target.value })}
                placeholder={t('contratosAtivos.contratoDialogWizard.penaltiesPlaceholder')}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="observacoes">{t('contratosAtivos.contratoDialogWizard.labelObservations')}</Label>
              <Textarea
                id="observacoes"
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                placeholder={t('contratosAtivos.contratoDialogWizard.observationsPlaceholder')}
                rows={2}
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewBasicData')}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewNumber')}</span>
                    <span className="font-medium">{formData.numero_contrato || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewName')}</span>
                    <span className="font-medium">{formData.nome || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewType')}</span>
                    <StatusBadge tone="neutral" variant="outline">{formatStatus(formData.tipo)}</StatusBadge>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewStatus')}</span>
                    <StatusBadge {...resolveContratoStatusTone(formData.status)}>{formatStatus(formData.status)}</StatusBadge>
                  </div>
                  {formData.confidencial && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewConfidential')}</span>
                      <StatusBadge tone="destructive">{t('contratosAtivos.contratoDialogWizard.reviewYes')}</StatusBadge>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewValuesAndDates')}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewValue')}</span>
                    <span className="font-medium">
                      {formData.valor 
                        ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: formData.moeda }).format(Number(formData.valor))
                        : '-'
                      }
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewStart')}</span>
                    <span className="font-medium">{formData.data_inicio || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewEnd')}</span>
                    <span className="font-medium">{formData.data_fim || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewAutoRenewal')}</span>
                    <span className="font-medium">{formData.renovacao_automatica ? t('contratosAtivos.contratoDialogWizard.reviewYes') : t('contratosAtivos.contratoDialogWizard.reviewNo')}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewParties')}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewSupplier')}</span>
                    <span className="font-medium">{getFornecedorNome(formData.fornecedor_id)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewManager')}</span>
                    <span className="font-medium">{getUsuarioNome(formData.gestor_contrato)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewArea')}</span>
                    <span className="font-medium">{formData.area_solicitante || '-'}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewDetails')}</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">{t('contratosAtivos.contratoDialogWizard.reviewObject')}</span>
                    <p className="font-medium mt-1 line-clamp-2">{formData.objeto || '-'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      isDirty={JSON.stringify(formData) !== initialForm.current}
      icon={IconFile}
      title={contrato ? t('contratosAtivos.contratoDialogWizard.dialogTitleEdit') : t('contratosAtivos.contratoDialogWizard.dialogTitleNew')}
      description={contrato
        ? `${[contrato.numero_contrato, contrato.nome].filter(Boolean).join(' · ')} — ${t('contratosAtivos.contratoDialogWizard.dialogDescriptionEdit')}`
        : `${t('contratosAtivos.contratoDialogWizard.dialogDescriptionNew')}${draftSavedAt ? ` · ${t('common.draftSaved')}` : ''}`}
      size="lg"
      noScroll
      footer={({ requestClose }) => (
        <div className="flex flex-wrap justify-between gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            <IconChevronLeft className="h-4 w-4 sm:mr-2" />
            <span className="sr-only sm:not-sr-only">{t('contratosAtivos.contratoDialogWizard.previousButton')}</span>
          </Button>

          <div className="flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={requestClose}>
              {t('contratosAtivos.contratoDialogWizard.cancelButton')}
            </Button>
            {currentStep < STEPS.length ? (
              <Button type="button" size="sm" onClick={handleNext}>
                {t('contratosAtivos.contratoDialogWizard.nextButton')}
                <IconChevron className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={handleSubmit} disabled={loading}>
                {loading ? t('contratosAtivos.contratoDialogWizard.savingButton') : (contrato ? t('contratosAtivos.contratoDialogWizard.updateButton') : t('contratosAtivos.contratoDialogWizard.createButton'))}
              </Button>
            )}
          </div>
        </div>
      )}
    >
      <div className="h-full flex flex-col min-h-0">
        {/* Step Indicator */}
        <div className="px-3 sm:px-6 pt-6 pb-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              
              return (
                <div key={step.id} className="flex min-w-0 items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    aria-label={step.title}
                    aria-current={isCurrent ? 'step' : undefined}
                    disabled={step.id > currentStep}
                    onClick={() => {
                      if (isCompleted || step.id <= currentStep) {
                        setCurrentStep(step.id);
                      }
                    }}
                    className={cn(
                      "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
                      isCurrent && "bg-primary/10",
                      (isCompleted || step.id <= currentStep) && "cursor-pointer hover:bg-accent",
                      step.id > currentStep && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                      isCompleted && "bg-primary border-primary text-primary-foreground",
                      isCurrent && "border-primary text-primary",
                      !isCompleted && !isCurrent && "border-muted-foreground/30 text-muted-foreground"
                    )}>
                      {isCompleted ? (
                        <IconCheck className="h-5 w-5" />
                      ) : (
                        <StepIcon className="h-5 w-5" />
                      )}
                    </div>
                    <span className={cn(
                      "text-xs font-medium hidden sm:block",
                      isCurrent && "text-primary",
                      !isCurrent && "text-muted-foreground"
                    )}>
                      {step.title}
                    </span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div className={cn(
                      "flex-1 min-w-1 h-0.5 mx-1 sm:mx-2",
                      isCompleted ? "bg-primary" : "bg-muted"
                    )} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">{STEPS[currentStep - 1].title}</h3>
            <p className="text-sm text-muted-foreground">{STEPS[currentStep - 1].description}</p>
          </div>
          {pendenciasVisiveis.length > 0 && (
            <div role="alert" className="mb-4 rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              <p className="font-medium">{t('contratosAtivos.contratoDialogWizard.pendenciasTitulo', { n: pendenciasVisiveis.length })}</p>
              <ul className="mt-1 list-disc pl-5">
                {pendenciasVisiveis.map((p) => (
                  <li key={p.field}>
                    {submitTried ? `${STEPS[p.step - 1].title}: ` : ''}{p.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {renderStepContent()}
        </div>
      </div>
    </DialogShell>
  );
}
