const pt = {
  ativoFicha: {
    tabDetalhes: 'Detalhes', tabRiscos: 'Riscos', tabManutencoes: 'Manutenções', tabLinha: 'Linha do tempo',
    hardware: 'Hardware', software: 'Software', detalhesDoAtivo: 'Detalhes do ativo', recurso: 'Recurso', identificacao: 'Identificação', contrato: 'Contrato', gestao: 'Gestão',
    tipo: 'Tipo', situacao: 'Situação', marca: 'Marca', modelo: 'Modelo', condicao: 'Condição', localidade: 'Localidade',
    sistema: 'Sistema', regiao: 'Região', conta: 'Conta', servico: 'Serviço',
    serie: 'Número de série', patrimonio: 'Patrimônio', imei: 'IMEI', idExterno: 'ID externo', hostname: 'Hostname',
    fornecedor: 'Fornecedor', contratoNum: 'Contrato', custoMensal: 'Custo mensal', criticidade: 'Criticidade',
    responsavel: 'Responsável', usuarioAtual: 'Usuário atual', ultimoCheckin: 'Último check-in', cadastradoEm: 'Cadastrado em', observacoes: 'Observações',
    conformidade: 'Conformidade', conforme: 'Conforme', naoConforme: 'Não conforme', criptografia: 'Criptografia', sim: 'Sim', nao: 'Não',
    etiquetas: 'Etiquetas', semEtiquetas: 'Sem etiquetas', editar: 'editar', acoes: 'Ações',
    verQr: 'Ver QR Code', ocultarQr: 'Ocultar QR Code', registrarManutencao: 'Registrar manutenção', trilha: 'Ver trilha de auditoria',
    editarAtivo: 'Editar', arquivar: 'Excluir', anterior: 'Ativo anterior', proximo: 'Próximo ativo',
    sincronizado: 'Sincronizado via {fonte}', ultimoScan: 'último scan {data}',
    semRiscos: 'Nenhum risco ligado a este ativo.', semManutencoes: 'Nenhuma manutenção registrada.',
    linhaDesc: 'Veja todas as alterações feitas neste ativo.', abrirTrilha: 'Abrir linha do tempo',
  },
};
const en = {
  ativoFicha: {
    tabDetalhes: 'Details', tabRiscos: 'Risks', tabManutencoes: 'Maintenance', tabLinha: 'Timeline',
    hardware: 'Hardware', software: 'Software', detalhesDoAtivo: 'Asset details', recurso: 'Resource', identificacao: 'Identification', contrato: 'Contract', gestao: 'Management',
    tipo: 'Type', situacao: 'Status', marca: 'Brand', modelo: 'Model', condicao: 'Condition', localidade: 'Location',
    sistema: 'Operating system', regiao: 'Region', conta: 'Account', servico: 'Service',
    serie: 'Serial number', patrimonio: 'Asset tag', imei: 'IMEI', idExterno: 'External ID', hostname: 'Hostname',
    fornecedor: 'Vendor', contratoNum: 'Contract', custoMensal: 'Monthly cost', criticidade: 'Criticality',
    responsavel: 'Owner', usuarioAtual: 'Current user', ultimoCheckin: 'Last check-in', cadastradoEm: 'Created on', observacoes: 'Notes',
    conformidade: 'Compliance', conforme: 'Compliant', naoConforme: 'Non-compliant', criptografia: 'Encryption', sim: 'Yes', nao: 'No',
    etiquetas: 'Tags', semEtiquetas: 'No tags', editar: 'edit', acoes: 'Actions',
    verQr: 'Show QR Code', ocultarQr: 'Hide QR Code', registrarManutencao: 'Log maintenance', trilha: 'View audit trail',
    editarAtivo: 'Edit', arquivar: 'Delete', anterior: 'Previous asset', proximo: 'Next asset',
    sincronizado: 'Synced via {fonte}', ultimoScan: 'last scan {data}',
    semRiscos: 'No risks linked to this asset.', semManutencoes: 'No maintenance logged.',
    linhaDesc: 'See every change made to this asset.', abrirTrilha: 'Open timeline',
  },
};
export const ativoFicha = { pt, en };
