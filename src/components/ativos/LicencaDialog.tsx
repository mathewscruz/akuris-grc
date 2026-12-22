import { logger } from '@/lib/logger';
import { useEffect } from "react";
import { IconSuccess } from '@/components/icons';
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { DialogShell } from "@/components/ui/dialog-shell";
;
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserSelect } from "@/components/riscos/UserSelect";
import { useLanguage } from "@/contexts/LanguageContext";
import { useEmpresaMoeda } from "@/hooks/useEmpresaMoeda";

interface LicencaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  licenca?: any;
}

export function LicencaDialog({ open, onOpenChange, licenca }: LicencaDialogProps) {
  const { t } = useLanguage();
  const { simbolo: simboloMoeda } = useEmpresaMoeda();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { empresaId } = useEmpresaId();

  const form = useForm({
    defaultValues: {
      nome: "",
      tipo_licenca: "software",
      fornecedor: "",
      numero_licenca: "",
      quantidade_licencas: 1,
      data_aquisicao: "",
      data_inicio: "",
      data_vencimento: "",
      valor_aquisicao: "",
      valor_renovacao: "",
      periodicidade: "anual",
      renovacao_automatica: false,
      responsavel: "",
      departamento: "",
      criticidade: "medio",
      status: "ativa",
      observacoes: "",
    },
  });

  useEffect(() => {
    if (licenca) {
      form.reset({
        nome: licenca.nome || "",
        tipo_licenca: licenca.tipo_licenca || "software",
        fornecedor: licenca.fornecedor || "",
        numero_licenca: licenca.numero_licenca || "",
        quantidade_licencas: licenca.quantidade_licencas || 1,
        data_aquisicao: licenca.data_aquisicao || "",
        data_inicio: licenca.data_inicio || "",
        data_vencimento: licenca.data_vencimento || "",
        valor_aquisicao: licenca.valor_aquisicao || "",
        valor_renovacao: licenca.valor_renovacao || "",
        periodicidade: licenca.periodicidade || "anual",
        renovacao_automatica: licenca.renovacao_automatica || false,
        responsavel: licenca.responsavel || "",
        departamento: licenca.departamento || "",
        criticidade: licenca.criticidade || "medio",
        status: licenca.status || "ativa",
        observacoes: licenca.observacoes || "",
      });
    } else {
      form.reset();
    }
  }, [licenca, form]);

  const saveMutation = useMutation({
    mutationFn: async (values: any) => {
      const data = {
        ...values,
        empresa_id: empresaId,
        valor_aquisicao: values.valor_aquisicao ? parseFloat(values.valor_aquisicao) : null,
        valor_renovacao: values.valor_renovacao ? parseFloat(values.valor_renovacao) : null,
        // Datas/UUID vazios precisam ir como null (colunas date/uuid rejeitam "")
        data_aquisicao: values.data_aquisicao || null,
        data_inicio: values.data_inicio || null,
        data_vencimento: values.data_vencimento || null,
        responsavel: values.responsavel || null,
      };

      if (licenca?.id) {
        const { error } = await supabase
          .from('ativos_licencas')
          .update(data)
          .eq('id', licenca.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('ativos_licencas')
          .insert([data]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ativos-licencas'] });
      queryClient.invalidateQueries({ queryKey: ['licencas-stats'] });
      toast({
        title: t('contratosAtivos.common.success'),
        description: t('contratosAtivos.licencaDialog.toastSuccessDescription', { action: licenca ? t('contratosAtivos.licencaDialog.actionUpdated') : t('contratosAtivos.licencaDialog.actionCreated') }),
      });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      // A mensagem do banco ("null value in column…") não diz nada a quem
      // está a preencher o formulário: fica no registo técnico.
      logger.error('Erro ao guardar licença', { error: error?.message });
      toast({
        title: t('contratosAtivos.common.error'),
        description: t('contratosAtivos.licencaDialog.toastSaveError'),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: any) => {
    saveMutation.mutate(values);
  };

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      icon={IconSuccess}
      title={licenca ? t('contratosAtivos.licencaDialog.titleEdit') : t('contratosAtivos.licencaDialog.title')}
      size="lg"
      onSubmit={form.handleSubmit(onSubmit)}
      isSubmitting={saveMutation.isPending}
      isDirty={form.formState.isDirty}
    >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <FormField
                control={form.control}
                name="nome"
                rules={{ validate: (v: string) => !!String(v ?? '').trim() || t('contratosAtivos.licencaDialog.campoObrigatorio') }}
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelName')}</FormLabel>
                    <FormControl>
                      <Input {...field} maxLength={160} placeholder={t('contratosAtivos.licencaDialog.namePlaceholder')} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipo_licenca"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelType')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="software">{t('contratosAtivos.licencaDialog.typeSoftware')}</SelectItem>
                        <SelectItem value="servico">{t('contratosAtivos.licencaDialog.typeServico')}</SelectItem>
                        <SelectItem value="certificacao">{t('contratosAtivos.licencaDialog.typeCertificacao')}</SelectItem>
                        <SelectItem value="outro">{t('contratosAtivos.licencaDialog.typeOutro')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fornecedor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelSupplier')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="numero_licenca"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelLicenseNumber')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quantidade_licencas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelQuantity')}</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="data_inicio"
                rules={{ validate: (v: string) => !!String(v ?? '').trim() || t('contratosAtivos.licencaDialog.campoObrigatorio') }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelStartDate')}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="data_vencimento"
                rules={{ validate: (v: string) => !!String(v ?? '').trim() || t('contratosAtivos.licencaDialog.campoObrigatorio') }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelExpirationDate')}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="periodicidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelPeriodicity')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="mensal">{t('contratosAtivos.licencaDialog.periodMensal')}</SelectItem>
                        <SelectItem value="trimestral">{t('contratosAtivos.licencaDialog.periodTrimestral')}</SelectItem>
                        <SelectItem value="semestral">{t('contratosAtivos.licencaDialog.periodSemestral')}</SelectItem>
                        <SelectItem value="anual">{t('contratosAtivos.licencaDialog.periodAnual')}</SelectItem>
                        <SelectItem value="bienal">{t('contratosAtivos.licencaDialog.periodBienal')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="valor_aquisicao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelAcquisitionValue', { moeda: simboloMoeda })}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} min="0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="valor_renovacao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelRenewalValue', { moeda: simboloMoeda })}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} min="0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="criticidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelCriticality')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="baixo">{t('contratosAtivos.licencaDialog.critBaixa')}</SelectItem>
                        <SelectItem value="medio">{t('contratosAtivos.licencaDialog.critMedia')}</SelectItem>
                        <SelectItem value="alto">{t('contratosAtivos.licencaDialog.critAlta')}</SelectItem>
                        <SelectItem value="critico">{t('contratosAtivos.licencaDialog.critCritica')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelStatus')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                  <SelectContent>
                    <SelectItem value="ativa">{t('contratosAtivos.licencaDialog.statusAtiva')}</SelectItem>
                    <SelectItem value="vencida">{t('contratosAtivos.licencaDialog.statusVencida')}</SelectItem>
                    <SelectItem value="a_vencer">{t('contratosAtivos.licencaDialog.statusAVencer')}</SelectItem>
                    <SelectItem value="em_renovacao">{t('contratosAtivos.licencaDialog.statusEmRenovacao')}</SelectItem>
                    <SelectItem value="cancelada">{t('contratosAtivos.licencaDialog.statusCancelada')}</SelectItem>
                  </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="responsavel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelResponsible')}</FormLabel>
                    <FormControl>
                      <UserSelect
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder={t('contratosAtivos.licencaDialog.responsiblePlaceholder')}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="departamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelDepartment')}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="observacoes"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>{t('contratosAtivos.licencaDialog.labelObservations')}</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

          </form>
        </Form>
    </DialogShell>
  );
}
