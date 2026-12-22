CREATE TABLE public.indice_operacional_historico (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  mes date NOT NULL,
  valor integer NOT NULL CHECK (valor BETWEEN 0 AND 100),
  modulos_com_dados integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, mes)
);
GRANT SELECT, INSERT, UPDATE ON public.indice_operacional_historico TO authenticated;
GRANT ALL ON public.indice_operacional_historico TO service_role;
ALTER TABLE public.indice_operacional_historico ENABLE ROW LEVEL SECURITY;
CREATE POLICY "indice_hist_select_empresa" ON public.indice_operacional_historico
  FOR SELECT TO authenticated USING (empresa_id = public.get_user_empresa_id());
CREATE POLICY "indice_hist_insert_mes_atual" ON public.indice_operacional_historico
  FOR INSERT TO authenticated
  WITH CHECK (empresa_id = public.get_user_empresa_id() AND mes = date_trunc('month', now())::date);
CREATE POLICY "indice_hist_update_mes_atual" ON public.indice_operacional_historico
  FOR UPDATE TO authenticated
  USING (empresa_id = public.get_user_empresa_id() AND mes = date_trunc('month', now())::date)
  WITH CHECK (empresa_id = public.get_user_empresa_id() AND mes = date_trunc('month', now())::date);