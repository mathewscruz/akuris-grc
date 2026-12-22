/**
 * RecordDetailDrawer — ficha lateral genérica de registo.
 *
 * Cabeçalho (ícone, eyebrow · código, título, chips, anterior/próximo, ações),
 * faixa de indicadores, alerta contextual e abas Visão geral · Ligações ·
 * Atividade. Todas as props novas são opcionais: quem só passa `fields`
 * continua a funcionar.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AkurisPulse } from '@/components/ui/AkurisPulse';
import { IconArrowUpRight, IconChevronLeft, IconWarning } from '@/components/icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatDateOnly } from '@/lib/date-utils';
import { cn } from '@/lib/utils';

export interface DetailField {
  label: string;
  /** Valor já formatado (string) ou nó React (chip, badge, link). */
  value?: React.ReactNode;
  /** Ocupa a largura toda (descrições, observações). */
  full?: boolean;
}

export interface DetailSection {
  title: string;
  fields: DetailField[];
}

export interface DetailKpi {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: 'neutral' | 'warning' | 'danger' | 'success';
}

export interface DetailAlert {
  tone: 'warning' | 'danger' | 'info';
  title: string;
  body?: React.ReactNode;
}

export interface DetailLinkItem {
  id: string;
  label: string;
  meta?: React.ReactNode;
  href?: string;
}

export interface DetailLinkGroup {
  title: string;
  items: DetailLinkItem[];
  emptyText?: string;
}

export interface DetailTimelineItem {
  date: string;
  title: string;
  detail?: React.ReactNode;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string | null;
  eyebrow?: string | null;
  /** Código lógico do registo (ex.: CT-2026-001). */
  code?: string | null;
  subtitle?: string | null;
  icon?: React.ElementType;
  badges?: React.ReactNode;
  /** Campos soltos (formato antigo). Usados quando não há `sections`. */
  fields?: DetailField[];
  /** Campos agrupados por secção. */
  sections?: DetailSection[];
  kpis?: DetailKpi[];
  alert?: DetailAlert | null;
  links?: DetailLinkGroup[];
  linksLoading?: boolean;
  timeline?: DetailTimelineItem[];
  actions?: React.ReactNode;
  /** Barra larga de ações (várias ações com contagens): ocupa uma linha própria abaixo do título. */
  actionsBar?: React.ReactNode;
  /** Aba controlada por quem usa a ficha (opcional). */
  tab?: string;
  onTabChange?: (tab: string) => void;
  onPrev?: (() => void) | null;
  onNext?: (() => void) | null;
  createdBy?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  children?: React.ReactNode;
  /** Ficha desenhada dentro da página (sem painel lateral); usada só por `RecordDetailPanel`. */
  inline?: boolean;
}

const isEmpty = (v: React.ReactNode) => v === null || v === undefined || v === '' || v === '-';

const kpiTone: Record<NonNullable<DetailKpi['tone']>, string> = {
  neutral: 'text-foreground',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-destructive',
};

const alertTone: Record<DetailAlert['tone'], string> = {
  info: 'border-l-primary bg-primary/[0.05]',
  warning: 'border-l-warning bg-warning/[0.07]',
  danger: 'border-l-destructive bg-destructive/[0.07]',
};

function FieldGrid({ fields, emptyText }: { fields: DetailField[]; emptyText: string }) {
  const visible = fields.filter((f) => !isEmpty(f.value));
  if (visible.length === 0) return <p className="px-4 py-6 text-sm text-muted-foreground">{emptyText}</p>;
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2">
      {visible.map((f, i) => (
        <div
          key={`${f.label}-${i}`}
          className={cn('border-b border-border/60 px-4 py-3.5 last:border-b-0', f.full ? 'sm:col-span-2' : 'sm:border-r sm:even:border-r-0')}
        >
          <dt className="mb-1.5 text-micro font-medium text-muted-foreground">{f.label}</dt>
          <dd className="break-words text-sm font-medium leading-relaxed text-foreground">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Panel({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-lg border border-border/80 bg-popover shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between border-b border-border/70 bg-surface-1/70 px-4 py-3">
        <h3 className="text-micro font-semibold uppercase tracking-[0.1em] text-muted-foreground">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

/**
 * Enquanto a ficha fecha, quem a usa já limpou o registo — e a animação de
 * saída mostrava o título genérico e uma ficha vazia. Guardamos o último
 * conteúdo aberto e é ele que sai de cena.
 */
export function RecordDetailDrawer(props: Props) {
  const last = useRef(props);
  if (props.open) last.current = props;
  const shown = props.open ? props : { ...last.current, open: false, onOpenChange: props.onOpenChange };
  return <RecordDetailView {...shown} />;
}

function RecordDetailView({
  open, onOpenChange, title, eyebrow, code, subtitle, icon: Icon, badges,
  fields = [], sections, kpis, alert, links, linksLoading, timeline,
  actions, actionsBar, tab: tabProp, onTabChange, onPrev, onNext, createdBy, createdAt, updatedAt, children, inline,
}: Props) {
  const { t } = useLanguage();
  const [tabInterna, setTabInterna] = useState('visao');
  useEffect(() => { if (open) setTabInterna('visao'); }, [open, title]);
  const tab = tabProp ?? tabInterna;
  const setTab = (v: string) => { setTabInterna(v); onTabChange?.(v); };

  const groups: DetailSection[] = sections?.length ? sections : [{ title: t('detalheRegisto.visao'), fields }];
  const linkCount = (links || []).reduce((n, g) => n + g.items.length, 0);

  const events: DetailTimelineItem[] = [
    ...(timeline || []),
    ...(updatedAt && updatedAt !== createdAt ? [{ date: updatedAt, title: t('detalheRegisto.eventoAtualizado') }] : []),
    ...(createdAt ? [{ date: createdAt, title: t('detalheRegisto.eventoCriado'), detail: createdBy || undefined }] : []),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const tituloRef = useRef<HTMLHeadingElement>(null);
  const eyebrowText = [eyebrow, code].filter(Boolean).join(' · ');

  const tituloId = React.useId();
  const classeCabecalho = 'space-y-0 border-b border-border/70 bg-popover px-5 pb-4 pt-5 text-left sm:px-6 sm:pt-6';
  const cabecalho = (titulo: React.ReactNode) => (
    <>
          <div className={cn('flex flex-wrap items-start gap-x-3 gap-y-2', !inline && 'pr-10')}>
            {Icon && (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center text-primary">
                <Icon className="h-6 w-6" />
              </span>
            )}
            <div className="min-w-[10rem] flex-1">
              {eyebrowText && (
                <p className="mb-1 truncate text-micro font-semibold uppercase tracking-[0.11em] text-muted-foreground">{eyebrowText}</p>
              )}
              {titulo}
              {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {(actions || onPrev || onNext) && (
              <div className="flex shrink-0 items-center gap-1">
                {actions && (
                  <div className="mr-1 flex items-center gap-1.5 [&>div]:flex [&>div]:items-center [&>div]:gap-1.5 [&_button]:h-8 [&_button]:px-3 [&_button]:text-sm [&_svg]:h-4 [&_svg]:w-4">{actions}</div>
                )}
                {(onPrev || onNext) && (<>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={!onPrev} onClick={() => onPrev?.()} aria-label={t('detalheRegisto.anterior')}>
                  <IconChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={!onNext} onClick={() => onNext?.()} aria-label={t('detalheRegisto.proximo')}>
                  <IconChevronLeft className="h-4 w-4 rotate-180" />
                </Button>
                </>)}
              </div>
            )}
          </div>
          {badges && <div className={cn('flex flex-wrap items-center gap-2.5 pb-1 pt-3.5', Icon && 'sm:pl-14')}>{badges}</div>}
          {actionsBar && <div data-testid="detail-actions-bar" className="pt-3.5">{actionsBar}</div>}
    </>
  );
  const corpo = (
        <ScrollArea className="flex-1">
          <div className="space-y-4 px-5 py-5 sm:px-6">
            {kpis && kpis.length > 0 && (
              <div className={cn('akuris-stagger grid gap-2.5', kpis.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : kpis.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
                {kpis.map((k, i) => (
                  <div key={k.label} style={{ '--i': i } as React.CSSProperties} className="rounded-lg border border-border/80 bg-popover px-3.5 py-3 text-center">
                    <p className="text-micro font-medium uppercase tracking-[0.08em] text-muted-foreground">{k.label}</p>
                    <p className={cn('mt-1 text-lg font-semibold tabular-nums leading-tight', kpiTone[k.tone || 'neutral'])}>{k.value}</p>
                    {k.hint && <p className="mt-0.5 text-micro text-muted-foreground">{k.hint}</p>}
                  </div>
                ))}
              </div>
            )}

            {alert && (
              <div role="status" className={cn('flex gap-3 rounded-lg border border-border/70 border-l-[3px] px-4 py-3', alertTone[alert.tone])}>
                <IconWarning className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{alert.title}</p>
                  {alert.body && <p className="mt-0.5 text-sm text-muted-foreground">{alert.body}</p>}
                </div>
              </div>
            )}

            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="w-full justify-start">
                <TabsTrigger value="visao">{t('detalheRegisto.visao')}</TabsTrigger>
                {links && (
                  <TabsTrigger value="ligacoes">
                    {t('detalheRegisto.ligacoes')}
                    {linkCount > 0 && <span className="ml-1.5 text-micro tabular-nums text-muted-foreground">{linkCount}</span>}
                  </TabsTrigger>
                )}
                <TabsTrigger value="atividade">{t('detalheRegisto.atividade')}</TabsTrigger>
              </TabsList>

              <TabsContent value="visao" className="space-y-4">
                {groups.map((g) => (
                  <Panel key={g.title} title={g.title}>
                    <FieldGrid fields={g.fields} emptyText={t('detalheRegisto.semCampos')} />
                  </Panel>
                ))}
                {children}
                {events.length > 0 && (
                  <Panel title={t('detalheRegisto.atividadeRecente')}>
                    <ol className="space-y-3 px-4 py-4">
                      {events.slice(0, 3).map((e, i) => (
                        <li key={`${e.date}-${i}`} className="relative pl-5">
                          <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-primary" />
                          <p className="text-sm text-foreground">{e.title}</p>
                          <p className="text-micro text-muted-foreground">{formatDateOnly(e.date)}</p>
                        </li>
                      ))}
                    </ol>
                    <button type="button" onClick={() => setTab('atividade')} className="flex w-full items-center gap-1 border-t border-border/60 px-4 py-2.5 text-xs font-medium text-primary hover:bg-surface-1">
                      {t('detalheRegisto.verTodaAtividade')} →
                    </button>
                  </Panel>
                )}
              </TabsContent>

              {links && (
                <TabsContent value="ligacoes" className="space-y-4">
                  {linksLoading ? (
                    <div className="flex justify-center py-10"><AkurisPulse size={28} /></div>
                  ) : links.map((g) => (
                    <Panel key={g.title} title={g.title} right={<span className="text-micro tabular-nums text-muted-foreground">{g.items.length}</span>}>
                      {g.items.length === 0 ? (
                        <p className="px-4 py-4 text-sm text-muted-foreground">{g.emptyText || t('detalheRegisto.semLigacoes')}</p>
                      ) : (
                        <ul className="divide-y divide-border/60">
                          {g.items.map((it) => {
                            const inner = (
                              <>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium text-foreground">{it.label}</span>
                                  {it.meta && <span className="mt-0.5 block text-micro text-muted-foreground">{it.meta}</span>}
                                </span>
                                {it.href && <IconArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
                              </>
                            );
                            return (
                              <li key={it.id}>
                                {it.href ? (
                                  <Link to={it.href} onClick={() => onOpenChange(false)} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-1">{inner}</Link>
                                ) : (
                                  <div className="flex items-center gap-3 px-4 py-3">{inner}</div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </Panel>
                  ))}
                </TabsContent>
              )}

              <TabsContent value="atividade">
                <Panel title={t('detalheRegisto.atividade')}>
                  {events.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-muted-foreground">{t('detalheRegisto.semAtividade')}</p>
                  ) : (
                    <ol className="relative space-y-4 px-4 py-4">
                      {events.map((e, i) => (
                        <li key={`${e.date}-${i}`} className="relative pl-6">
                          <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-primary" />
                          {i < events.length - 1 && <span className="absolute left-[3px] top-4 h-[calc(100%+0.5rem)] w-px bg-border" />}
                          <p className="text-sm font-medium text-foreground">{e.title}</p>
                          <p className="text-micro text-muted-foreground">
                            {formatDateOnly(e.date)}{e.detail ? <> · {e.detail}</> : null}
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}
                </Panel>
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
  );

  if (inline) {
    return (
      <section aria-labelledby={tituloId} className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-surface-1">
        <header className={classeCabecalho}>
          {cabecalho(
            <h2 id={tituloId} ref={tituloRef} tabIndex={-1} data-detail-title className="break-words text-xl font-semibold leading-tight text-foreground focus:outline-none">{title || t('detalheRegisto.titulo')}</h2>,
          )}
        </header>
        {corpo}
      </section>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col bg-surface-1 p-0 sm:max-w-2xl" onOpenAutoFocus={(event) => { event.preventDefault(); tituloRef.current?.focus({ preventScroll: true }); }}>
        <SheetHeader className={classeCabecalho}>
          {cabecalho(
            <SheetTitle ref={tituloRef} tabIndex={-1} className="break-words text-xl leading-tight focus:outline-none">{title || t('detalheRegisto.titulo')}</SheetTitle>,
          )}
        </SheetHeader>
        {corpo}
      </SheetContent>
    </Sheet>
  );
}

/**
 * A mesma ficha, desenhada dentro da página em vez de num painel lateral.
 * Mesmas props do `RecordDetailDrawer`; fechada, não desenha nada.
 */
export function RecordDetailPanel(props: Props) {
  if (!props.open) return null;
  return <RecordDetailView {...props} inline />;
}

/** Anterior/próximo dentro da lista visível (ordem da tabela). */
export function recordNav<T extends { id: string }>(list: T[] | undefined, current: T | null, go: (r: any) => void) {
  if (!current || !list?.length) return { onPrev: null, onNext: null };
  const i = list.findIndex((r) => r.id === current.id);
  if (i < 0) return { onPrev: null, onNext: null };
  return {
    onPrev: i > 0 ? () => go(list[i - 1]) : null,
    onNext: i < list.length - 1 ? () => go(list[i + 1]) : null,
  };
}
