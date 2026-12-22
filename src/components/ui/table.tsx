import * as React from "react"

import { cn } from "@/lib/utils"
import { tGlobal } from "@/lib/i18n-global"

/**
 * Tabela base do produto.
 *
 * Uma única base compacta: cabeçalho de 32px e linhas de cerca de 36px.
 * Conteúdo multilinha e controles de toque podem crescer sem recortar texto.
 * Todas as telas herdam o mesmo ritmo vertical.
 */
/**
 * Área de rolagem da tabela.
 *
 * Quando a tabela é mais larga do que o espaço, o conteúdo ao lado ficava
 * cortado sem aviso e a barra só aparecia no fim da tabela. A área passa a
 * esmaecer a borda onde há mais conteúdo, a receber foco (setas rolam) e a
 * anunciar-se a leitores de ecrã. Sem excesso de largura, nada muda.
 */
function useRolagemHorizontal() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [lado, setLado] = React.useState<"none" | "start" | "middle" | "end">("none")
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => {
      const sobra = el.scrollWidth - el.clientWidth
      if (sobra <= 1) return setLado("none")
      setLado(el.scrollLeft <= 1 ? "start" : el.scrollLeft >= sobra - 1 ? "end" : "middle")
    }
    medir()
    el.addEventListener("scroll", medir, { passive: true })
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir)
    observer?.observe(el)
    if (el.firstElementChild) observer?.observe(el.firstElementChild)
    return () => { el.removeEventListener("scroll", medir); observer?.disconnect() }
  }, [])
  return { ref, lado }
}

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement> & { containerClassName?: string }
>(({ className, containerClassName, ...props }, ref) => {
  const { ref: areaRef, lado } = useRolagemHorizontal()
  const rola = lado !== "none"
  return (
    <div
      ref={areaRef}
      data-scroll-x={lado}
      {...(rola ? { tabIndex: 0, role: "region", "aria-label": tGlobal("common.scrollableTable") } : {})}
      className={cn("akuris-table-scroll relative w-full overflow-auto bg-card", containerClassName)}
    >
      <table
        ref={ref}
        className={cn("akuris-table w-full caption-bottom bg-card text-sm", className)}
        {...props}
      />
    </div>
  )
})
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  /* O realce do cabeçalho é por COLUNA, não pela linha.
     O `hover` do `TableRow` valia também aqui, e passar o rato em cima do
     cabeçalho pintava as dez colunas de uma vez — o que não diz nada, porque
     não há uma "linha de cabeçalho" para escolher. Fica desligado aqui e é o
     `TableHead` que trata do seu próprio realce. */
  <thead ref={ref} className={cn("akuris-table-header [&_tr]:border-b", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
      className
    )}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      /*
       * O realce vive no padrão da tabela, não em cada módulo. A classe
       * desenha o mesmo degradê de Atividades Recentes e preserva as pontas
       * suaves mesmo em linhas clicáveis, selecionadas ou com células fixas.
       */
      "realce-linha-tabela border-b data-[state=selected]:bg-accent",
      className
    )}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
    <th
      ref={ref}
      className={cn(
        "h-8 px-3",
        /* O cabeçalho é uma etiqueta, não conteúdo: corpo mais pequeno que a
           célula, caixa alta e cor apagada. Antes tinha o MESMO tamanho do
           conteúdo e a tabela não tinha estrutura visível. */
        "text-left align-middle text-micro font-medium uppercase tracking-wide",
        "text-muted-foreground/75 [&:has([role=checkbox])]:pr-0",
        /* Só o botão de uma coluna ordenável reage ao rato. Um cabeçalho
           passivo que acende parece clicável e induz ao erro. */
        "transition-colors",
        className
      )}
      {...props}
    />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
    <td
      ref={ref}
      className={cn(
        "px-3 py-1.5",
        /* O conteúdo secundário recua para cinzento: o que fica preto é o
           nome do registo (ver `PRIMARY_CELL` no DataTable) e os estados. */
        "align-middle text-xs text-muted-foreground [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-muted-foreground", className)}
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
