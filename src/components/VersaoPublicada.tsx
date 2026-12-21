import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from '@/lib/toast';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  VERSAO_DESTA_ABA, buscarVersaoPublicada, haVersaoNova, recarregarUmaVez,
} from '@/lib/versao-publicada';

const INTERVALO_MS = 60_000;

/**
 * Mantém a aba na versão publicada: verifica ao voltar à aba e ao mudar de
 * página; havendo versão nova, avisa e recarrega na mudança de página seguinte
 * (nunca a meio de um formulário).
 */
export function VersaoPublicada() {
  const { t } = useLanguage();
  const { pathname, state } = useLocation();
  const nova = useRef<string | null>(null);
  const ultima = useRef(0);
  const primeira = useRef(true);
  const tRef = useRef(t);
  tRef.current = t;

  const verificar = useRef(async () => {
    if (VERSAO_DESTA_ABA === 'dev' || nova.current) return;
    const agora = Date.now();
    if (agora - ultima.current < INTERVALO_MS) return;
    ultima.current = agora;
    const publicada = await buscarVersaoPublicada();
    if (!haVersaoNova(VERSAO_DESTA_ABA, publicada)) return;
    nova.current = publicada;
    toast.info(tRef.current('common.newVersion'), {
      duration: Infinity,
      action: { label: tRef.current('common.newVersionAction'), onClick: () => window.location.reload() },
    });
  });

  useEffect(() => {
    const aoVoltar = () => { if (document.visibilityState === 'visible') void verificar.current(); };
    /* Uma página de uma versão que já não existe no servidor: recarrega uma vez. */
    const aoFalharPagina = () => { recarregarUmaVez(`pagina:${VERSAO_DESTA_ABA}`); };
    document.addEventListener('visibilitychange', aoVoltar);
    window.addEventListener('vite:preloadError', aoFalharPagina);
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar);
      window.removeEventListener('vite:preloadError', aoFalharPagina);
    };
  }, []);

  useEffect(() => {
    if (primeira.current) { primeira.current = false; void verificar.current(); return; }
    /*
      Nunca recarregar quando a página seguinte traz dados só em memória, nem
      dentro do portal público de denúncia: o código de acompanhamento é
      mostrado uma única vez e um recarregar perdia-o.
    */
    const seguro = state == null && !pathname.startsWith('/denuncia/');
    if (nova.current) { if (seguro) recarregarUmaVez(`versao:${nova.current}`); return; }
    void verificar.current();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
