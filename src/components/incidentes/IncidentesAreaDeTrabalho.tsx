/**
 * Piloto — área de trabalho de Incidentes.
 *
 * A tabela continua a ser a entrada. Com um incidente aberto, a página passa
 * a mostrar a lista compacta dos mesmos resultados (mesmos filtros e ordem) e
 * a ficha ao lado. A lista recolhe para dar espaço à ficha; em telemóvel
 * vê-se uma coisa de cada vez.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { AkurisPulse } from '@/components/ui/AkurisPulse';
import { IconArrowLeft, IconList } from '@/components/icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { resolveCriticidadeTone } from '@/lib/status-tone';
import { formatStatus } from '@/lib/text-utils';
import { formatDateOnly } from '@/lib/date-utils';
import { cn } from '@/lib/utils';

interface Item {
  id: string;
  titulo: string;
  criticidade: string;
  status: string;
  data_deteccao: string;
}

interface Props {
  itens: Item[];
  atualId: string | null;
  carregando?: boolean;
  filtrosAtivos: number;
  onEscolher: (id: string) => void;
  onVoltar: () => void;
  children: ReactNode;
}

export function IncidentesAreaDeTrabalho({ itens, atualId, carregando, filtrosAtivos, onEscolher, onVoltar, children }: Props) {
  const { t } = useLanguage();
  const k = (chave: string, params?: Record<string, string | number>) => t(`sweepRiscos.incidentes.${chave}`, params);
  const isMobile = useIsMobile();
  const [listaAberta, setListaAberta] = useState(() => typeof window === 'undefined' || window.innerWidth >= 768);
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const listaId = useId();
  const [altura, setAltura] = useState<number>();

  // Ocupa o que sobra da área visível: lista e ficha rolam cada uma por si.
  useLayoutEffect(() => {
    const el = raiz.current;
    const main = el?.closest('main');
    if (!el || !main) return;
    const medir = () => {
      const fundo = parseFloat(getComputedStyle(main).paddingBottom) || 0;
      // Distância ao topo do conteúdo, independente de quanto a página estava rolada ao abrir.
      const topo = el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
      setAltura(Math.max(420, main.clientHeight - topo - fundo));
    };
    medir();
    const observer = new ResizeObserver(medir);
    observer.observe(main);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    lista.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [atualId, listaAberta, altura]);

  const posicao = itens.findIndex((i) => i.id === atualId);

  const mover = (event: KeyboardEvent<HTMLUListElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const botoes = Array.from(lista.current?.querySelectorAll<HTMLButtonElement>('button[data-item]') ?? []);
    if (botoes.length === 0) return;
    event.preventDefault();
    const atual = botoes.indexOf(document.activeElement as HTMLButtonElement);
    const proximo = event.key === 'Home' ? 0
      : event.key === 'End' ? botoes.length - 1
      : Math.max(0, Math.min(botoes.length - 1, atual + (event.key === 'ArrowDown' ? 1 : -1)));
    botoes[proximo]?.focus();
  };

  const escolher = (id: string) => {
    if (id !== atualId) onEscolher(id);
    if (isMobile) setListaAberta(false);
  };

  return (
    <div ref={raiz} data-testid="incidentes-area" className="flex min-h-0 flex-col gap-3" style={{ height: altura }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button variant="ghost" size="sm" onClick={onVoltar} className="-ml-2">
          <IconArrowLeft className="mr-2 h-4 w-4" />
          {k('areaVoltar')}
        </Button>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-medium text-foreground">{k('areaResultados')}</span>
          {' · '}
          <span className="tabular-nums">{posicao >= 0 ? k('areaPosicao', { pos: posicao + 1, n: itens.length }) : itens.length}</span>
          {filtrosAtivos > 0 && <>{' · '}{k('areaFiltros', { n: filtrosAtivos })}</>}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          aria-expanded={listaAberta}
          aria-controls={listaId}
          onClick={() => setListaAberta((v) => !v)}
        >
          <IconList className="mr-2 h-4 w-4" />
          {listaAberta ? k('areaRecolher') : k('areaMostrar')}
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-lg border border-border/80 bg-card">
        <aside
          id={listaId}
          aria-label={k('areaResultados')}
          aria-hidden={!listaAberta}
          {...(!listaAberta ? ({ inert: '' } as object) : {})}
          className={cn(
            'min-h-0 shrink-0 overflow-hidden bg-popover md:transition-[width] md:duration-200 md:ease-out motion-reduce:transition-none',
            listaAberta ? 'w-full border-border/70 md:w-80 md:border-r' : 'w-0',
          )}
        >
          <div className="flex h-full w-full flex-col md:w-80">
            {carregando ? (
              <div className="flex flex-1 items-center justify-center"><AkurisPulse size={28} /></div>
            ) : itens.length === 0 ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">{k('areaVazia')}</p>
            ) : (
              <>
                {posicao < 0 && atualId && (
                  <p role="status" className="border-b border-border/60 bg-warning/[0.07] px-4 py-2.5 text-xs text-muted-foreground">{k('areaForaDoFiltro')}</p>
                )}
                <ul ref={lista} onKeyDown={mover} className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto">
                  {itens.map((item) => {
                    const atual = item.id === atualId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          data-item
                          aria-current={atual ? 'true' : undefined}
                          onClick={() => escolher(item.id)}
                          className={cn(
                            'relative block w-full px-4 py-3 text-left outline-none transition-colors hover:bg-surface-1 focus-visible:bg-surface-1 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                            atual && 'bg-primary/[0.06] before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-primary',
                          )}
                        >
                          <span className={cn('block truncate text-sm', atual ? 'font-semibold text-foreground' : 'font-medium text-foreground/90')}>{item.titulo}</span>
                          <span className="mt-1.5 flex items-center gap-2 text-micro text-muted-foreground">
                            <StatusBadge {...resolveCriticidadeTone(item.criticidade)}>{formatStatus(item.criticidade)}</StatusBadge>
                            <span className="min-w-0 truncate">{formatStatus(item.status)}</span>
                            <span className="ml-auto shrink-0 tabular-nums">{item.data_deteccao ? formatDateOnly(item.data_deteccao) : ''}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </aside>

        <div className={cn('min-h-0 min-w-0 flex-1', listaAberta ? 'hidden md:flex' : 'flex')}>
          {children}
        </div>
      </div>
    </div>
  );
}
