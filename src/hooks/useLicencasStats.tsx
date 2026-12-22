import { readAllPages } from '@/lib/read-all-pages';
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { contarLicencas } from '@/lib/metrics/licencas';

interface LicencasStats {
  total: number;
  ativas: number;
  vencidas: number;
  vencendo30dias: number;
  /** Canceladas ficam fora dos cartões de prazo. */
  canceladas: number;
  /** Vigentes sem vencimento nos próximos 30 dias. */
  emDia: number;
  custoTotalAnual: number;
  porTipo: Record<string, number>;
  porCriticidade: Record<string, number>;
}

export const useLicencasStats = () => {
  const { profile } = useAuth();
  const empresaId = profile?.empresa_id;

  return useQuery({
    queryKey: ['licencas-stats', empresaId],
    queryFn: async ({ signal }): Promise<LicencasStats> => {
      const { data: licencas, error } = await readAllPages((from, to) => supabase
        .from('ativos_licencas')
        .select('*')
        .eq('empresa_id', empresaId!).order('id').range(from, to).abortSignal(signal), signal);

      if (error) throw error;

      // Contagens pela camada única de métricas (lib/metrics/licencas).
      const { total, ativas, vencidas, vencendo30dias, canceladas, emDia } = contarLicencas(licencas);

      const custoTotalAnual = licencas?.reduce((sum, l) => {
        if (l.periodicidade === 'anual') return sum + (l.valor_renovacao ?? l.valor_aquisicao ?? 0);
        if (l.periodicidade === 'mensal') return sum + (l.valor_renovacao || 0) * 12;
        return sum;
      }, 0) || 0;

      const porTipo: Record<string, number> = {};
      const porCriticidade: Record<string, number> = {};

      licencas?.forEach(l => {
        porTipo[l.tipo_licenca] = (porTipo[l.tipo_licenca] || 0) + 1;
        porCriticidade[l.criticidade] = (porCriticidade[l.criticidade] || 0) + 1;
      });

      return {
        total,
        ativas,
        vencidas,
        vencendo30dias,
        canceladas,
        emDia,
        custoTotalAnual,
        porTipo,
        porCriticidade
      };
    },
    enabled: !!empresaId,
  });
};
