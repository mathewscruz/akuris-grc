/**
 * Pilotos de interface ficam visíveis só no ambiente de desenvolvimento e nas
 * prévias; o site publicado (akuris.pt, akuris.com.br, *.lovable.app público)
 * continua com a tela de sempre, mesmo que uma publicação leve este código.
 * Só escolhe apresentação — nunca autoriza nada.
 */
const SUFIXOS = ['.lovable.app', '.gpt-eng.com', '.gptengineer.run'];
const PREVIA_ESTATICA = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const PREVIA_AO_VIVO = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;
const PROJETO_DEV = /^project--[0-9a-f-]{36}-dev$/;

export function hostDePrevia(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') return true;
  if (host.endsWith('.lovableproject.com') || host.endsWith('.lovableproject-dev.com')) return true;
  const sufixo = SUFIXOS.find((s) => host.endsWith(s));
  if (!sufixo) return false;
  const rotulos = host.slice(0, -sufixo.length).split('.');
  const primeiro = rotulos[0];
  if (PREVIA_AO_VIVO.test(primeiro)) return rotulos.length === 2;
  return PREVIA_ESTATICA.test(primeiro) || PROJETO_DEV.test(primeiro);
}

export function pilotoAtivoNaPrevia(): boolean {
  return typeof window !== 'undefined' && hostDePrevia(window.location.hostname);
}
