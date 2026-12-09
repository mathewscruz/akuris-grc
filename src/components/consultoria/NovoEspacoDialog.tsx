import { useState } from 'react';
import { DialogShell } from '@/components/ui/dialog-shell';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/lib/toast';
import { eLimiteDeEspacos, useCarteira } from '@/hooks/useCarteira';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limite: number;
}

const JURISDICOES = ['BR', 'PT_EU', 'INTL'] as const;
const MOEDAS = ['BRL', 'EUR', 'USD', 'GBP'] as const;

/** Cria o espaço de um cliente: o nome, onde ele opera e a moeda. */
export function NovoEspacoDialog({ open, onOpenChange, limite }: Props) {
  const { t } = useLanguage();
  const { criar } = useCarteira();
  const [nome, setNome] = useState('');
  const [jurisdicao, setJurisdicao] = useState<string>('BR');
  const [moeda, setMoeda] = useState<string>('BRL');

  const fechar = (aberto: boolean) => {
    if (!aberto) { setNome(''); setJurisdicao('BR'); setMoeda('BRL'); }
    onOpenChange(aberto);
  };

  const salvar = () => {
    criar.mutate({ nome: nome.trim(), jurisdicao, moeda }, {
      onSuccess: () => {
        toast.success(t('consultoria.novo.criado', { cliente: nome.trim() }));
        fechar(false);
      },
      onError: (e) => toast.error(eLimiteDeEspacos(e)
        ? t('consultoria.carteira.limiteAtingido', { limite })
        : t('consultoria.novo.erro')),
    });
  };

  return (
    <DialogShell
      open={open}
      onOpenChange={fechar}
      title={t('consultoria.novo.titulo')}
      description={t('consultoria.novo.descricao')}
      onSubmit={salvar}
      submitLabel={t('consultoria.novo.criar')}
      isSubmitting={criar.isPending}
      submitDisabled={!nome.trim()}
      submitBlockedReason={!nome.trim() ? t('consultoria.novo.nomeObrigatorio') : undefined}
      isDirty={!!nome.trim()}
      size="md"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="novo-espaco-nome">{t('consultoria.novo.nome')}</Label>
          <Input id="novo-espaco-nome" value={nome} maxLength={160} onChange={(e) => setNome(e.target.value)} autoFocus />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{t('consultoria.novo.jurisdicao')}</Label>
            <Select value={jurisdicao} onValueChange={setJurisdicao}>
              <SelectTrigger aria-label={t('consultoria.novo.jurisdicao')}><SelectValue /></SelectTrigger>
              <SelectContent>
                {JURISDICOES.map((j) => <SelectItem key={j} value={j}>{t(`consultoria.novo.jurisdicoes.${j}`)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t('consultoria.novo.moeda')}</Label>
            <Select value={moeda} onValueChange={setMoeda}>
              <SelectTrigger aria-label={t('consultoria.novo.moeda')}><SelectValue /></SelectTrigger>
              <SelectContent>
                {MOEDAS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </DialogShell>
  );
}
