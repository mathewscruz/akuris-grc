import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/integrations/supabase/client';

/**
 * Pessoas da empresa atual (para responsável, dono, aprovador…).
 *
 * Vem da base (`usuarios_da_empresa`) e não de `profiles … eq('empresa_id')`:
 * num espaço de cliente do Modo Consultoria, a equipa da consultoria trabalha
 * lá mas só tem empresa_id = espaço enquanto está "dentro". Para uma empresa
 * comum o resultado é o mesmo de antes.
 */
export const useUsuariosEmpresa = () => {
  const { profile } = useAuth();
  const empresaId = profile?.empresa_id;

  return useQuery({
    queryKey: ['usuarios-empresa', empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('usuarios_da_empresa');
      if (error) throw error;
      return data || [];
    },
  });
};
