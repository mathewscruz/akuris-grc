import { useState } from 'react';
import { DialogShell } from '@/components/ui/dialog-shell';
import { Button } from '@/components/ui/button';
import { IconDownload } from '@/components/icons';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/lib/toast';
import { useCarteira, type LinhaCarteira } from '@/hooks/useCarteira';
import { nomeDoFicheiro } from '@/lib/consultoria/exportacao';

interface Props {
  espaco: LinhaCarteira | null;
  onOpenChange: (open: boolean) => void;
}

/** Arquivar um cliente: exportar os dados antes, se quiser, e confirmar. */
export function ArquivarEspacoDialog({ espaco, onOpenChange }: Props) {
  const { t } = useLanguage();
  const { arquivar } = useCarteira();
  const [exportando, setExportando] = useState(false);

  const exportar = async () => {
    if (!espaco) return;
    setExportando(true);
    try {
      const { data, error } = await supabase.rpc('consultoria_exportar_espaco', { p_espaco: espaco.empresa_id });
      if (error) throw error;
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = nomeDoFicheiro(espaco.nome);
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t('consultoria.arquivar.erroExportar'));
    } finally {
      setExportando(false);
    }
  };

  const confirmar = () => {
    if (!espaco) return;
    arquivar.mutate(espaco.empresa_id, {
      onSuccess: () => { toast.success(t('consultoria.arquivar.feito', { cliente: espaco.nome })); onOpenChange(false); },
      onError: () => toast.error(t('consultoria.arquivar.erro')),
    });
  };

  return (
    <DialogShell
      open={!!espaco}
      onOpenChange={onOpenChange}
      title={t('consultoria.arquivar.titulo', { cliente: espaco?.nome ?? '' })}
      description={t('consultoria.arquivar.descricao')}
      onSubmit={confirmar}
      submitLabel={t('consultoria.arquivar.confirmar')}
      isSubmitting={arquivar.isPending}
      size="md"
    >
      <div className="space-y-4 text-sm">
        <p>{t('consultoria.arquivar.explicacao')}</p>
        <div className="rounded-lg border border-border p-4">
          <p className="font-medium">{t('consultoria.arquivar.exportarTitulo')}</p>
          <p className="mt-1 text-muted-foreground">{t('consultoria.arquivar.semAnexos')}</p>
          <Button className="mt-3" variant="outline" size="sm" onClick={exportar} loading={exportando}>
            <IconDownload className="h-4 w-4" aria-hidden />
            {t('consultoria.arquivar.exportar')}
          </Button>
        </div>
      </div>
    </DialogShell>
  );
}
