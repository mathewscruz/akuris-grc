import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList, CommandEmpty } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { IconBriefcase, IconCheck, IconSort } from '@/components/icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useConsultoria } from '@/hooks/useConsultoria';
import { entrarEmpresa } from '@/lib/consultoria/troca-de-empresa';
import { cn } from '@/lib/utils';

/**
 * Modo Consultoria: escolher em que cliente trabalhar. Só aparece para quem é de
 * uma consultoria. Trocar recarrega a aplicação (ver troca-de-empresa.ts).
 */
export function SeletorCliente() {
  const { t } = useLanguage();
  const { eConsultoria, emEspaco, casa, espacoAtual, espacos } = useConsultoria();
  const [aberto, setAberto] = useState(false);
  const [trocando, setTrocando] = useState(false);

  if (!casa || !(eConsultoria || emEspaco)) return null;

  const atualId = espacoAtual?.id ?? casa.id;
  const atualNome = espacoAtual?.nome ?? casa.nome;

  const escolher = async (id: string) => {
    setAberto(false);
    if (id === atualId) return;
    setTrocando(true);
    const ok = await entrarEmpresa(id);
    if (!ok) setTrocando(false);
  };

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          role="combobox"
          aria-expanded={aberto}
          aria-label={t('consultoria.seletor.rotulo')}
          disabled={trocando}
          className="hidden md:flex max-w-56 justify-between gap-2 font-normal"
        >
          <IconBriefcase className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{atualNome}</span>
          <IconSort className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0 bg-popover" align="end">
        <Command>
          <CommandInput placeholder={t('consultoria.seletor.pesquisar')} />
          <CommandList>
            <CommandEmpty>{t('consultoria.seletor.vazio')}</CommandEmpty>
            <CommandGroup heading={t('consultoria.seletor.minhaConsultoria')}>
              <CommandItem value={`casa ${casa.nome}`} onSelect={() => escolher(casa.id)}>
                <IconCheck className={cn('mr-2 h-4 w-4', atualId === casa.id ? 'opacity-100' : 'opacity-0')} />
                <span className="truncate">{casa.nome}</span>
              </CommandItem>
            </CommandGroup>
            {espacos.length > 0 && (
              <CommandGroup heading={t('consultoria.seletor.clientes')}>
                {espacos.map((e) => (
                  <CommandItem key={e.id} value={`${e.nome} ${e.id}`} onSelect={() => escolher(e.id)}>
                    <IconCheck className={cn('mr-2 h-4 w-4', atualId === e.id ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate">{e.nome}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
