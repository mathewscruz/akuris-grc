/**
 * O canal cumpre o que a Lei n.º 93/2021 (Portugal) exige — e não regride.
 *
 * Cada caso aqui é uma obrigação que o produto falhava em silêncio:
 *
 *  · art. 18.º — o conteúdo do relato só para pessoas autorizadas: o e-mail de
 *    nova denúncia levava o título e o texto inteiro para caixas de correio
 *    livres (`emails_notificacao`).
 *  · art. 20.º — conservar durante a pendência de processos: o expurgo
 *    apagava a denúncia ao fim do prazo, houvesse processo ou não.
 *  · art. 11.º/1 — com a acusação de recebimento, informar da via externa.
 *  · art. 11.º/2-3 — comunicar a quem denunciou as medidas e o resultado.
 *  · e o link público por token, que sem identificador levava a `/null`.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

const ler = (p: string) => readFileSync(p, 'utf8');

describe('Lei n.º 93/2021 — canal de denúncia', () => {
  it('o e-mail de nova denúncia não leva o título nem o relato', () => {
    const src = ler('supabase/functions/send-denuncia-notification/index.ts');
    const chamada = src.slice(src.indexOf('operationalEmail("report"'));
    const objeto = chamada.slice(0, chamada.indexOf('});'));
    expect(objeto).not.toMatch(/denuncia\.descricao/);
    expect(objeto).not.toMatch(/denuncia\.titulo/);
    expect(objeto).not.toMatch(/description\s*:/);
    // O endereço do canal não pode estar fixo num domínio.
    expect(objeto).not.toContain('"https://akuris.pt/denuncia"');
  });

  it('o expurgo ignora denúncias com conservação suspensa', () => {
    const migracoes = readdirSync('supabase/migrations').sort();
    const ultima = (funcao: string) => {
      const comDef = migracoes.filter((m) =>
        ler(`supabase/migrations/${m}`).includes(`FUNCTION public.${funcao}()`),
      );
      const src = ler(`supabase/migrations/${comDef.at(-1)}`);
      const inicio = src.indexOf(`FUNCTION public.${funcao}()`);
      return src.slice(inicio, inicio + 3000);
    };
    for (const funcao of [
      'expurgar_denuncias_vencidas',
      'denuncias_vencidas_com_ficheiros',
      'prever_expurgo_denuncias',
    ]) {
      expect(ultima(funcao), funcao).toContain('NOT d.conservacao_suspensa');
    }
  });

  it('a acusação de recebimento informa da via externa', () => {
    const src = ler('supabase/functions/avisar-denunciante/index.ts');
    expect(src).toMatch(/motivo === 'recebimento'/);
    expect(src).toMatch(/orgao_externo_nome/);
    expect(src).toMatch(/\$\{viaExterna\}/);
  });

  it('encerrar o caso exige a comunicação do resultado a quem denunciou', () => {
    const src = ler('src/components/denuncia/DenunciaDialog.tsx');
    expect(src).toMatch(/vaiEncerrar && !comunicacao/);
    expect(src).toMatch(/from\('denuncias_mensagens'\)\.insert/);
  });

  it('o link por token não navega para um canal sem identificador', () => {
    const src = ler('src/pages/DenunciaExternaRedirect.tsx');
    expect(src).toMatch(/canal_ativo && company\.slug/);
    const cfg = ler('src/components/denuncia/ConfiguracoesDenuncia.tsx');
    expect(cfg).not.toMatch(/denuncia\/externa\/\$\{config\.token_publico\}/);
  });

  it('em Portugal a retenção não desce abaixo de 5 anos', () => {
    const src = ler('src/components/denuncia/CanalMarcaEComite.tsx');
    expect(src).toMatch(/RETENCAO_MINIMA_PT = 60/);
    expect(src).toMatch(/jurisdicao === 'PT_EU'/);
  });
});
