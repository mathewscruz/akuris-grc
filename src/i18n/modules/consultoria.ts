/**
 * Modo Consultoria (plano Partner): seletor de cliente, faixa de contexto,
 * carteira e /admin-akuris. Regra do projeto: todo texto existe em pt e en.
 */
export const consultoria = {
  pt: {
    consultoria: {
      trocaFalhou: 'Não foi possível entrar neste cliente. Verifique se ainda tem acesso.',
      seletor: {
        rotulo: 'Cliente em que está a trabalhar',
        pesquisar: 'Procurar cliente…',
        vazio: 'Nenhum cliente encontrado.',
        minhaConsultoria: 'Minha consultoria',
        clientes: 'Clientes',
      },
      faixa: {
        texto: 'Você está no espaço do cliente {cliente} · Consultoria {consultoria}',
        voltar: 'Voltar para a consultoria',
      },
      notificacao: {
        deCliente: 'Cliente: {cliente}',
      },
    },
  },
  en: {
    consultoria: {
      trocaFalhou: 'Could not open this client. Check that you still have access.',
      seletor: {
        rotulo: 'Client you are working on',
        pesquisar: 'Search client…',
        vazio: 'No client found.',
        minhaConsultoria: 'My consultancy',
        clientes: 'Clients',
      },
      faixa: {
        texto: 'You are in the workspace of client {cliente} · Consultancy {consultoria}',
        voltar: 'Back to the consultancy',
      },
      notificacao: {
        deCliente: 'Client: {cliente}',
      },
    },
  },
};
