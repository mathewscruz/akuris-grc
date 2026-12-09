/**
 * Dicionários modulares (Onda de internacionalização).
 *
 * Cada módulo mantém seu próprio arquivo `<modulo>.ts` exportando
 * `{ pt: {...}, en: {...} }`. Isso evita conflitos em `pt.ts`/`en.ts`
 * (arquivos gigantes) e mantém as chaves de cada módulo colocalizadas.
 *
 * Uso normal continua sendo `const { t } = useLanguage()` com a chave
 * completa, ex.: t('riscos.title').
 */
import { riscos } from "./riscos";
import { regulatory } from "./regulatory";
import { experience } from "./experience";
import { executive } from "./executive";
import { riscosVisoes } from "./riscos-visoes";
import { riscosDialogs } from "./riscos-dialogs";
import { riscosDetalhe } from "./riscos-detalhe";
import { riscosControles } from "./riscos-controles";
import { riscosBiblioteca } from "./riscos-biblioteca";
import { riscosSugeridos } from "./riscos-sugeridos";
import { documentos } from "./documentos";
import { documentosExtras } from "./documentos-extras";
import { docgen } from "./docgen";
import { gapAnalysis } from "./gap-analysis";
import { gapAdherence } from "./gap-adherence";
import { gapV2 } from "./gap-v2";
import { gapUi } from "./gap-ui";
import { configVisao } from "./config-visao";
import { gapExports } from "./gap-exports";
import { gapFases } from "./gap-fases";
import { gapProntidao } from "./gap-prontidao";
import { gapEscopo } from "./gap-escopo";
import { planosAcao } from "./planos-acao";
import { minhasTarefas } from "./minhas-tarefas";
import { contratosAtivos } from "./contratos-ativos";
import { dueDiligence } from "./due-diligence";
import { controlesAuditorias } from "./controles-auditorias";
import { projetos } from "./projetos";
import { incidentesComp } from "./incidentes-comp";
import { continuidadeComp } from "./continuidade-comp";
import { contasPrivilegiadasComp } from "./contas-privilegiadas-comp";
import { ativoFicha } from "./ativo-ficha";
import { revisaoAcessosComp } from "./revisao-acessos-comp";
import { relatoriosComp } from "./relatorios-comp";
import { governancaComp } from "./governanca-comp";
import { dadosDashboard } from "./dados-dashboard";
import { dashboardWidgets } from "./dashboard-widgets";
import { dashboardBento } from "./dashboard-bento";
import { publicPortal } from "./public-portal";
import { denunciasAdmin } from "./denuncias";
import { admin } from "./admin-empresas";
import { acessosDd } from "./acessos-dd";
import { modDialogs } from "./modulos-dialogs";
import { contratosDialogs } from "./contratos-dialogs";
import { dadosDialogs } from "./dados-dialogs";
import { govDialogs } from "./gov-dialogs";
import { configIntegrations } from "./config-integrations";
import { integrationPlatform } from './integration-platform';
import { configPerms } from "./config-permissoes";
import { configPlanos } from "./config-planos";
import { configGeral } from "./config-geral";
import { finalI18n } from "./final-i18n";
import { campos } from "./campos";
import { cardsKpi } from "./cards-kpi";
import { residuos } from "./residuos";
import { publico } from "./publico";
import { sweepConfig } from "./sweep-config";
import { sweepDocumentos } from "./sweep-documentos";
import { sweepDados } from "./sweep-dados";
import { sweepDenuncias } from "./sweep-denuncias";
import { sweepRiscos } from "./sweep-riscos";
import { sweepCore } from "./sweep-core";
import { buscaGlobal } from "./busca-global";
import { consultoria } from "./consultoria";
import { jurisdicao } from "./jurisdicao";
import { p3Breadcrumbs } from "./p3-breadcrumbs";
import { p3Projetos } from "./p3-projetos";
import { ajustesModulos } from "./ajustes-modulos";
import { autoMet } from "./auto-met";
import { evidSemana } from "./evid-semana";
import { agenteInventario } from "./agente-inventario";
import { p3Filtros } from "./p3-filtros";
import { p3Kpis } from "./p3-kpis";
import { p3Denuncia } from "./p3-denuncia";
import { p3Import } from "./p3-import";
import { p3Wizard } from "./p3-wizard";
import { p7Wizard } from "./p7-wizard";
import { p7Enum } from "./p7-enums";
import { p8Layout } from "./p8-layout";
import { detalheRegisto } from "./detalhe-registo";
import { vinculoRequisitos } from "./vinculo-requisitos";
import { t4Ciclo } from "./t4-ciclo";
import { pwa } from "./pwa";
import { fornecedorStatus } from "./fornecedor-status";
import { privacidadePrograma } from "./privacidade-programa";

type ModuleDict = { pt: Record<string, unknown>; en: Record<string, unknown> };

function isDictionary(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Combina dicionários sem apagar chaves irmãs de namespaces compartilhados
 * como `common`. Um Object.assign superficial fazia o último módulo substituir
 * todo o namespace e deixava chaves válidas visíveis na interface.
 */
export function mergeDictionaries(
  base: Record<string, unknown>,
  addition: Record<string, unknown>,
): Record<string, unknown> {
  const merged = { ...base };

  for (const [key, value] of Object.entries(addition)) {
    const current = merged[key];
    merged[key] =
      isDictionary(current) && isDictionary(value)
        ? mergeDictionaries(current, value)
        : value;
  }

  return merged;
}

import canalExperience from './canal-experience';

import { evidenceIntelligence } from './evidence-intelligence';
import { calculationMethod } from './calculation-method';
import { bulkActions } from './bulk-actions';
import { trustCenter } from './trust-center';
import { pacoteAuditoria } from './pacote-auditoria';
const modules: Record<string, ModuleDict> = {
  bulkActions,
  trustCenter,
  pacoteAuditoria,
  calculationMethod,
  evidenceIntelligence,
  integrationPlatform,
  experience,
  executive,
  canalExperience,
  privacidadePrograma,
  fornecedorStatus,
  detalheRegisto,
  vinculoRequisitos,
  t4Ciclo,
  riscos,
  regulatory,
  riscosVisoes,
  riscosDialogs,
  riscosDetalhe,
  riscosControles,
  riscosBiblioteca,
  riscosSugeridos,
  documentos,
  documentosExtras,
  docgen,
  gapAnalysis,
  gapAdherence,
  gapV2,
  gapUi,
  configVisao,
  gapExports,
  gapFases,
  gapProntidao,
  gapEscopo,
  contratosAtivos,
  planosAcao,
  minhasTarefas,
  projetos,
  controlesAuditorias,
  dueDiligence,
  dadosDashboard,
  dashboardWidgets,
  dashboardBento,
  incidentesComp,
  continuidadeComp,
  contasPrivilegiadasComp,
  ativoFicha,
  revisaoAcessosComp,
  relatoriosComp,
  governancaComp,
  publicPortal,
  denunciasAdmin,
  admin,
  acessosDd,
  modDialogs,
  contratosDialogs,
  dadosDialogs,
  govDialogs,
  configIntegrations,
  configPerms,
  configPlanos,
  configGeral,
  finalI18n,
  campos,
  cardsKpi,
  residuos,
  publico,
  sweepConfig,
  sweepDocumentos,
  sweepDados,
  sweepDenuncias,
  sweepRiscos,
  sweepCore,
  buscaGlobal,
  consultoria,
  jurisdicao,
  p3Breadcrumbs,
  p3Projetos,
  ajustesModulos,
  autoMet,
  evidSemana,
  agenteInventario,
  p3Filtros,
  p3Kpis,
  p3Denuncia,
  p3Import,
  p3Wizard,
  p7Wizard,
  p7Enum,
  p8Layout,
  pwa,
};

import { site } from './site';

function collect(locale: "pt" | "en"): Record<string, unknown> {
  let out: Record<string, unknown> = {};
  for (const mod of Object.values(modules)) {
    out = mergeDictionaries(out, mod[locale]);
  }
  return mergeDictionaries(out, site[locale]);
}

export const modulesPt = collect("pt");
export const modulesEn = collect("en");
