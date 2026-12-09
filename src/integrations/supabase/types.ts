export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      access_review_history: {
        Row: {
          acao_tomada: string
          conta_id: string | null
          created_at: string
          data_revisao: string
          decisao: string
          email_beneficiario: string | null
          empresa_id: string
          id: string
          justificativa_revisor: string | null
          nivel_privilegio: string
          review_id: string
          revisado_por: string | null
          sistema_nome: string
          sistema_usuario_id: string | null
          tipo_acesso: string
          usuario_beneficiario: string
        }
        ComputedFields: never
        Insert: {
          acao_tomada: string
          conta_id?: string | null
          created_at?: string
          data_revisao: string
          decisao: string
          email_beneficiario?: string | null
          empresa_id: string
          id?: string
          justificativa_revisor?: string | null
          nivel_privilegio: string
          review_id: string
          revisado_por?: string | null
          sistema_nome: string
          sistema_usuario_id?: string | null
          tipo_acesso: string
          usuario_beneficiario: string
        }
        Update: {
          acao_tomada?: string
          conta_id?: string | null
          created_at?: string
          data_revisao?: string
          decisao?: string
          email_beneficiario?: string | null
          empresa_id?: string
          id?: string
          justificativa_revisor?: string | null
          nivel_privilegio?: string
          review_id?: string
          revisado_por?: string | null
          sistema_nome?: string
          sistema_usuario_id?: string | null
          tipo_acesso?: string
          usuario_beneficiario?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_review_history_conta_id_fkey"
            columns: ["conta_id"]
            isOneToOne: false
            referencedRelation: "contas_privilegiadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_review_history_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_review_history_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "access_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_review_history_revisado_por_fkey"
            columns: ["revisado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "access_review_history_sistema_usuario_id_fkey"
            columns: ["sistema_usuario_id"]
            isOneToOne: false
            referencedRelation: "sistemas_usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      access_review_items: {
        Row: {
          conta_id: string | null
          created_at: string
          data_concessao: string | null
          data_expiracao: string | null
          data_revisao: string | null
          decisao: string
          email_beneficiario: string | null
          id: string
          justificativa_original: string | null
          justificativa_revisor: string | null
          nivel_privilegio: string
          nova_data_expiracao: string | null
          observacoes_revisor: string | null
          review_id: string
          revisado_por: string | null
          sistema_usuario_id: string | null
          tipo_acesso: string
          updated_at: string
          usuario_beneficiario: string
        }
        ComputedFields: never
        Insert: {
          conta_id?: string | null
          created_at?: string
          data_concessao?: string | null
          data_expiracao?: string | null
          data_revisao?: string | null
          decisao?: string
          email_beneficiario?: string | null
          id?: string
          justificativa_original?: string | null
          justificativa_revisor?: string | null
          nivel_privilegio: string
          nova_data_expiracao?: string | null
          observacoes_revisor?: string | null
          review_id: string
          revisado_por?: string | null
          sistema_usuario_id?: string | null
          tipo_acesso: string
          updated_at?: string
          usuario_beneficiario: string
        }
        Update: {
          conta_id?: string | null
          created_at?: string
          data_concessao?: string | null
          data_expiracao?: string | null
          data_revisao?: string | null
          decisao?: string
          email_beneficiario?: string | null
          id?: string
          justificativa_original?: string | null
          justificativa_revisor?: string | null
          nivel_privilegio?: string
          nova_data_expiracao?: string | null
          observacoes_revisor?: string | null
          review_id?: string
          revisado_por?: string | null
          sistema_usuario_id?: string | null
          tipo_acesso?: string
          updated_at?: string
          usuario_beneficiario?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_review_items_conta_id_fkey"
            columns: ["conta_id"]
            isOneToOne: false
            referencedRelation: "contas_privilegiadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_review_items_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "access_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_review_items_revisado_por_fkey"
            columns: ["revisado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "access_review_items_sistema_usuario_id_fkey"
            columns: ["sistema_usuario_id"]
            isOneToOne: false
            referencedRelation: "sistemas_usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      access_reviews: {
        Row: {
          contas_aprovadas: number
          contas_revisadas: number
          contas_revogadas: number
          created_at: string
          created_by: string
          data_conclusao: string | null
          data_criacao: string
          data_inicio: string
          data_limite: string
          descricao: string | null
          empresa_id: string
          id: string
          link_token: string | null
          nome_revisao: string
          observacoes: string | null
          responsavel_revisao: string
          sistema_id: string
          status: string
          tipo_revisao: string
          total_contas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contas_aprovadas?: number
          contas_revisadas?: number
          contas_revogadas?: number
          created_at?: string
          created_by: string
          data_conclusao?: string | null
          data_criacao?: string
          data_inicio?: string
          data_limite: string
          descricao?: string | null
          empresa_id: string
          id?: string
          link_token?: string | null
          nome_revisao: string
          observacoes?: string | null
          responsavel_revisao: string
          sistema_id: string
          status?: string
          tipo_revisao: string
          total_contas?: number
          updated_at?: string
        }
        Update: {
          contas_aprovadas?: number
          contas_revisadas?: number
          contas_revogadas?: number
          created_at?: string
          created_by?: string
          data_conclusao?: string | null
          data_criacao?: string
          data_inicio?: string
          data_limite?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          link_token?: string | null
          nome_revisao?: string
          observacoes?: string | null
          responsavel_revisao?: string
          sistema_id?: string
          status?: string
          tipo_revisao?: string
          total_contas?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_reviews_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "access_reviews_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_reviews_responsavel_revisao_fkey"
            columns: ["responsavel_revisao"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "access_reviews_sistema_id_fkey"
            columns: ["sistema_id"]
            isOneToOne: false
            referencedRelation: "sistemas_privilegiados"
            referencedColumns: ["id"]
          },
        ]
      }
      analise_aderencia_jobs: {
        Row: {
          assessment_id: string
          contexto: NonNullable<Json>
          created_at: string
          empresa_id: string
          erro: string | null
          etapa: string
          id: string
          locked_until: string | null
          lotes: NonNullable<Json>
          progresso: number
          resultados: NonNullable<Json>
          resumos: NonNullable<Json>
          saltos_restantes: number
          status: string
          total: number
          trechos: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          contexto?: NonNullable<Json>
          created_at?: string
          empresa_id: string
          erro?: string | null
          etapa?: string
          id?: string
          locked_until?: string | null
          lotes?: NonNullable<Json>
          progresso?: number
          resultados?: NonNullable<Json>
          resumos?: NonNullable<Json>
          saltos_restantes?: number
          status?: string
          total?: number
          trechos?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          assessment_id?: string
          contexto?: NonNullable<Json>
          created_at?: string
          empresa_id?: string
          erro?: string | null
          etapa?: string
          id?: string
          locked_until?: string | null
          lotes?: NonNullable<Json>
          progresso?: number
          resultados?: NonNullable<Json>
          resumos?: NonNullable<Json>
          saltos_restantes?: number
          status?: string
          total?: number
          trechos?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analise_aderencia_jobs_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: true
            referencedRelation: "gap_analysis_adherence_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      api_inbound_webhooks: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          created_by: string | null
          descricao: string | null
          empresa_id: string
          id: string
          mapeamento_campos: Json | null
          modulo_destino: string
          nome: string
          signing_secret: string | null
          tipo_evento: string
          token_prefix: string
          total_recebidos: number | null
          ultimo_recebimento: string | null
          updated_at: string | null
          webhook_token: string | null
          webhook_token_hash: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          created_by?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          mapeamento_campos?: Json | null
          modulo_destino: string
          nome: string
          signing_secret?: string | null
          tipo_evento: string
          token_prefix: string
          total_recebidos?: number | null
          ultimo_recebimento?: string | null
          updated_at?: string | null
          webhook_token?: string | null
          webhook_token_hash: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          created_by?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          mapeamento_campos?: Json | null
          modulo_destino?: string
          nome?: string
          signing_secret?: string | null
          tipo_evento?: string
          token_prefix?: string
          total_recebidos?: number | null
          ultimo_recebimento?: string | null
          updated_at?: string | null
          webhook_token?: string | null
          webhook_token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_inbound_webhooks_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      api_keys: {
        Row: {
          api_key: string | null
          api_key_hash: string | null
          ativo: boolean | null
          created_at: string | null
          created_by: string | null
          empresa_id: string
          expires_at: string | null
          id: string
          ip_whitelist: string[] | null
          nome: string
          permissoes: string[] | null
          prefixo: string
          rate_limit_por_minuto: number | null
          total_requisicoes: number | null
          ultimo_uso: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          api_key_hash?: string | null
          ativo?: boolean | null
          created_at?: string | null
          created_by?: string | null
          empresa_id: string
          expires_at?: string | null
          id?: string
          ip_whitelist?: string[] | null
          nome: string
          permissoes?: string[] | null
          prefixo: string
          rate_limit_por_minuto?: number | null
          total_requisicoes?: number | null
          ultimo_uso?: string | null
          updated_at?: string | null
        }
        Update: {
          api_key?: string | null
          api_key_hash?: string | null
          ativo?: boolean | null
          created_at?: string | null
          created_by?: string | null
          empresa_id?: string
          expires_at?: string | null
          id?: string
          ip_whitelist?: string[] | null
          nome?: string
          permissoes?: string[] | null
          prefixo?: string
          rate_limit_por_minuto?: number | null
          total_requisicoes?: number | null
          ultimo_uso?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_keys_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      api_request_logs: {
        Row: {
          api_key_id: string | null
          created_at: string | null
          empresa_id: string
          endpoint: string
          id: string
          ip_address: unknown
          metodo: string
          request_body: Json | null
          response_time_ms: number | null
          status_code: number | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          api_key_id?: string | null
          created_at?: string | null
          empresa_id: string
          endpoint: string
          id?: string
          ip_address?: unknown
          metodo: string
          request_body?: Json | null
          response_time_ms?: number | null
          status_code?: number | null
          user_agent?: string | null
        }
        Update: {
          api_key_id?: string | null
          created_at?: string | null
          empresa_id?: string
          endpoint?: string
          id?: string
          ip_address?: unknown
          metodo?: string
          request_body?: Json | null
          response_time_ms?: number | null
          status_code?: number | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_request_logs_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "api_keys"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "api_request_logs_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_agents: {
        Row: {
          agent_token: string
          created_at: string | null
          empresa_id: string
          hostname: string
          id: string
          installed_at: string | null
          ip_address: unknown
          last_heartbeat: string | null
          mac_address: string | null
          operating_system: string | null
          os_version: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agent_token: string
          created_at?: string | null
          empresa_id: string
          hostname: string
          id?: string
          installed_at?: string | null
          ip_address?: unknown
          last_heartbeat?: string | null
          mac_address?: string | null
          operating_system?: string | null
          os_version?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          agent_token?: string
          created_at?: string | null
          empresa_id?: string
          hostname?: string
          id?: string
          installed_at?: string | null
          ip_address?: unknown
          last_heartbeat?: string | null
          mac_address?: string | null
          operating_system?: string | null
          os_version?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_agents_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      ativos: {
        Row: {
          agente_online: boolean | null
          agente_ultimo_contato: string | null
          atributos: NonNullable<Json>
          cliente: string | null
          created_at: string
          criticidade: string | null
          data_aquisicao: string | null
          descricao: string | null
          empresa_id: string
          fornecedor: string | null
          google_connection_id: string | null
          google_device_id: string | null
          id: string
          imei: string | null
          integration_connection_id: string | null
          intune_device_id: string | null
          localizacao: string | null
          mesh_node_id: string | null
          nome: string
          proprietario: string | null
          quantidade: number | null
          status: string | null
          tags: string[] | null
          tipo: string
          updated_at: string
          valor_negocio: string | null
          versao: string | null
        }
        ComputedFields: never
        Insert: {
          agente_online?: boolean | null
          agente_ultimo_contato?: string | null
          atributos?: NonNullable<Json>
          cliente?: string | null
          created_at?: string
          criticidade?: string | null
          data_aquisicao?: string | null
          descricao?: string | null
          empresa_id: string
          fornecedor?: string | null
          google_connection_id?: string | null
          google_device_id?: string | null
          id?: string
          imei?: string | null
          integration_connection_id?: string | null
          intune_device_id?: string | null
          localizacao?: string | null
          mesh_node_id?: string | null
          nome: string
          proprietario?: string | null
          quantidade?: number | null
          status?: string | null
          tags?: string[] | null
          tipo: string
          updated_at?: string
          valor_negocio?: string | null
          versao?: string | null
        }
        Update: {
          agente_online?: boolean | null
          agente_ultimo_contato?: string | null
          atributos?: NonNullable<Json>
          cliente?: string | null
          created_at?: string
          criticidade?: string | null
          data_aquisicao?: string | null
          descricao?: string | null
          empresa_id?: string
          fornecedor?: string | null
          google_connection_id?: string | null
          google_device_id?: string | null
          id?: string
          imei?: string | null
          integration_connection_id?: string | null
          intune_device_id?: string | null
          localizacao?: string | null
          mesh_node_id?: string | null
          nome?: string
          proprietario?: string | null
          quantidade?: number | null
          status?: string | null
          tags?: string[] | null
          tipo?: string
          updated_at?: string
          valor_negocio?: string | null
          versao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ativos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      ativos_chaves_criptograficas: {
        Row: {
          algoritmo: string | null
          ambiente: string
          arquivo_publico_url: string | null
          created_at: string | null
          created_by: string | null
          criticidade: string | null
          data_criacao: string
          data_proxima_rotacao: string
          data_ultima_rotacao: string | null
          empresa_id: string
          id: string
          localizacao: string
          nome: string
          observacoes: string | null
          periodicidade_rotacao: string | null
          responsavel: string | null
          rotacao_automatica: boolean | null
          sistema_aplicacao: string | null
          status: string | null
          tags: string[] | null
          tipo_chave: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          algoritmo?: string | null
          ambiente: string
          arquivo_publico_url?: string | null
          created_at?: string | null
          created_by?: string | null
          criticidade?: string | null
          data_criacao: string
          data_proxima_rotacao: string
          data_ultima_rotacao?: string | null
          empresa_id: string
          id?: string
          localizacao: string
          nome: string
          observacoes?: string | null
          periodicidade_rotacao?: string | null
          responsavel?: string | null
          rotacao_automatica?: boolean | null
          sistema_aplicacao?: string | null
          status?: string | null
          tags?: string[] | null
          tipo_chave: string
          updated_at?: string | null
        }
        Update: {
          algoritmo?: string | null
          ambiente?: string
          arquivo_publico_url?: string | null
          created_at?: string | null
          created_by?: string | null
          criticidade?: string | null
          data_criacao?: string
          data_proxima_rotacao?: string
          data_ultima_rotacao?: string | null
          empresa_id?: string
          id?: string
          localizacao?: string
          nome?: string
          observacoes?: string | null
          periodicidade_rotacao?: string | null
          responsavel?: string | null
          rotacao_automatica?: boolean | null
          sistema_aplicacao?: string | null
          status?: string | null
          tags?: string[] | null
          tipo_chave?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ativos_licencas: {
        Row: {
          arquivo_nome: string | null
          arquivo_url: string | null
          created_at: string | null
          created_by: string | null
          criticidade: string | null
          data_aquisicao: string | null
          data_inicio: string
          data_renovacao: string | null
          data_vencimento: string
          departamento: string | null
          empresa_id: string
          fornecedor: string | null
          id: string
          nome: string
          numero_licenca: string | null
          observacoes: string | null
          periodicidade: string | null
          quantidade_licencas: number | null
          renovacao_automatica: boolean | null
          responsavel: string | null
          status: string | null
          tags: string[] | null
          tipo_licenca: string
          updated_at: string | null
          valor_aquisicao: number | null
          valor_renovacao: number | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_url?: string | null
          created_at?: string | null
          created_by?: string | null
          criticidade?: string | null
          data_aquisicao?: string | null
          data_inicio: string
          data_renovacao?: string | null
          data_vencimento: string
          departamento?: string | null
          empresa_id: string
          fornecedor?: string | null
          id?: string
          nome: string
          numero_licenca?: string | null
          observacoes?: string | null
          periodicidade?: string | null
          quantidade_licencas?: number | null
          renovacao_automatica?: boolean | null
          responsavel?: string | null
          status?: string | null
          tags?: string[] | null
          tipo_licenca: string
          updated_at?: string | null
          valor_aquisicao?: number | null
          valor_renovacao?: number | null
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_url?: string | null
          created_at?: string | null
          created_by?: string | null
          criticidade?: string | null
          data_aquisicao?: string | null
          data_inicio?: string
          data_renovacao?: string | null
          data_vencimento?: string
          departamento?: string | null
          empresa_id?: string
          fornecedor?: string | null
          id?: string
          nome?: string
          numero_licenca?: string | null
          observacoes?: string | null
          periodicidade?: string | null
          quantidade_licencas?: number | null
          renovacao_automatica?: boolean | null
          responsavel?: string | null
          status?: string | null
          tags?: string[] | null
          tipo_licenca?: string
          updated_at?: string | null
          valor_aquisicao?: number | null
          valor_renovacao?: number | null
        }
        Relationships: []
      }
      ativos_localizacoes: {
        Row: {
          ativo: boolean | null
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      ativos_manutencoes: {
        Row: {
          ativo_id: string
          created_at: string
          created_by: string | null
          criticidade: string | null
          custo: number | null
          data_conclusao: string | null
          data_manutencao: string
          data_prevista_conclusao: string | null
          descricao: string
          empresa_id: string
          fornecedor: string | null
          id: string
          observacoes: string | null
          proxima_manutencao: string | null
          responsavel: string | null
          status: string
          tipo_manutencao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo_id: string
          created_at?: string
          created_by?: string | null
          criticidade?: string | null
          custo?: number | null
          data_conclusao?: string | null
          data_manutencao: string
          data_prevista_conclusao?: string | null
          descricao: string
          empresa_id: string
          fornecedor?: string | null
          id?: string
          observacoes?: string | null
          proxima_manutencao?: string | null
          responsavel?: string | null
          status?: string
          tipo_manutencao: string
          updated_at?: string
        }
        Update: {
          ativo_id?: string
          created_at?: string
          created_by?: string | null
          criticidade?: string | null
          custo?: number | null
          data_conclusao?: string | null
          data_manutencao?: string
          data_prevista_conclusao?: string | null
          descricao?: string
          empresa_id?: string
          fornecedor?: string | null
          id?: string
          observacoes?: string | null
          proxima_manutencao?: string | null
          responsavel?: string | null
          status?: string
          tipo_manutencao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ativos_manutencoes_ativo_id_ativos_fkey"
            columns: ["ativo_id"]
            isOneToOne: false
            referencedRelation: "ativos"
            referencedColumns: ["id"]
          },
        ]
      }
      ativos_notificacoes_enviadas: {
        Row: {
          canal: string
          destinatario_email: string | null
          empresa_id: string
          enviado_em: string | null
          id: string
          modulo: string
          registro_id: string
          status: string | null
          tipo_notificacao: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          destinatario_email?: string | null
          empresa_id: string
          enviado_em?: string | null
          id?: string
          modulo: string
          registro_id: string
          status?: string | null
          tipo_notificacao: string
        }
        Update: {
          canal?: string
          destinatario_email?: string | null
          empresa_id?: string
          enviado_em?: string | null
          id?: string
          modulo?: string
          registro_id?: string
          status?: string | null
          tipo_notificacao?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          changed_fields: string[] | null
          created_at: string | null
          empresa_id: string
          id: string
          ip_address: unknown
          new_values: Json | null
          old_values: Json | null
          record_id: string
          table_name: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_fields?: string[] | null
          created_at?: string | null
          empresa_id: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          record_id: string
          table_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changed_fields?: string[] | null
          created_at?: string | null
          empresa_id?: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string
          table_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      auditoria_achados: {
        Row: {
          area_afetada: string | null
          auditoria_id: string
          causa_raiz: string | null
          classificacao: string
          controle_ref_id: string | null
          created_at: string | null
          created_by: string | null
          criticidade: string
          descricao: string
          evidencia_objetiva: string | null
          id: string
          impacto: string | null
          item_id: string | null
          requisito_ref_id: string | null
          status: string
          tipo: string
          titulo: string
          trabalho_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          area_afetada?: string | null
          auditoria_id: string
          causa_raiz?: string | null
          classificacao?: string
          controle_ref_id?: string | null
          created_at?: string | null
          created_by?: string | null
          criticidade?: string
          descricao: string
          evidencia_objetiva?: string | null
          id?: string
          impacto?: string | null
          item_id?: string | null
          requisito_ref_id?: string | null
          status?: string
          tipo: string
          titulo: string
          trabalho_id?: string | null
          updated_at?: string | null
        }
        Update: {
          area_afetada?: string | null
          auditoria_id?: string
          causa_raiz?: string | null
          classificacao?: string
          controle_ref_id?: string | null
          created_at?: string | null
          created_by?: string | null
          criticidade?: string
          descricao?: string
          evidencia_objetiva?: string | null
          id?: string
          impacto?: string | null
          item_id?: string | null
          requisito_ref_id?: string | null
          status?: string
          tipo?: string
          titulo?: string
          trabalho_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_achados_auditoria_id_fkey"
            columns: ["auditoria_id"]
            isOneToOne: false
            referencedRelation: "auditorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_achados_controle_ref_id_fkey"
            columns: ["controle_ref_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_achados_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "auditoria_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_achados_trabalho_id_fkey"
            columns: ["trabalho_id"]
            isOneToOne: false
            referencedRelation: "auditoria_trabalhos"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_areas_sistemas: {
        Row: {
          auditoria_id: string | null
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          tipo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auditoria_id?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          tipo?: string | null
          updated_at?: string
        }
        Update: {
          auditoria_id?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          tipo?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_areas_sistemas_auditoria_id_fkey"
            columns: ["auditoria_id"]
            isOneToOne: false
            referencedRelation: "auditorias"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_evidencias: {
        Row: {
          achado_id: string | null
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          auditoria_id: string | null
          created_at: string | null
          created_by: string | null
          descricao: string | null
          id: string
          nome: string
          tipo: string
          trabalho_id: string | null
        }
        ComputedFields: never
        Insert: {
          achado_id?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          auditoria_id?: string | null
          created_at?: string | null
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome: string
          tipo: string
          trabalho_id?: string | null
        }
        Update: {
          achado_id?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          auditoria_id?: string | null
          created_at?: string | null
          created_by?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          tipo?: string
          trabalho_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_evidencias_achado_id_fkey"
            columns: ["achado_id"]
            isOneToOne: false
            referencedRelation: "auditoria_achados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_evidencias_auditoria_id_fkey"
            columns: ["auditoria_id"]
            isOneToOne: false
            referencedRelation: "auditorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_evidencias_trabalho_id_fkey"
            columns: ["trabalho_id"]
            isOneToOne: false
            referencedRelation: "auditoria_trabalhos"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_itens: {
        Row: {
          area_sistema_id: string | null
          auditoria_id: string
          codigo: string
          controle_excluido_em: string | null
          controle_excluido_id: string | null
          controle_gerado_automaticamente: boolean
          controle_vinculado_id: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          framework_vinculado_id: string | null
          id: string
          justificativa_sem_evidencia: string | null
          observacoes: string | null
          prazo: string | null
          prioridade: string
          requisito_vinculado_id: string | null
          responsavel_id: string | null
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_sistema_id?: string | null
          auditoria_id: string
          codigo: string
          controle_excluido_em?: string | null
          controle_excluido_id?: string | null
          controle_gerado_automaticamente?: boolean
          controle_vinculado_id?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          framework_vinculado_id?: string | null
          id?: string
          justificativa_sem_evidencia?: string | null
          observacoes?: string | null
          prazo?: string | null
          prioridade?: string
          requisito_vinculado_id?: string | null
          responsavel_id?: string | null
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          area_sistema_id?: string | null
          auditoria_id?: string
          codigo?: string
          controle_excluido_em?: string | null
          controle_excluido_id?: string | null
          controle_gerado_automaticamente?: boolean
          controle_vinculado_id?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          framework_vinculado_id?: string | null
          id?: string
          justificativa_sem_evidencia?: string | null
          observacoes?: string | null
          prazo?: string | null
          prioridade?: string
          requisito_vinculado_id?: string | null
          responsavel_id?: string | null
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_itens_area_sistema_id_fkey"
            columns: ["area_sistema_id"]
            isOneToOne: false
            referencedRelation: "auditoria_areas_sistemas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_itens_auditoria_id_fkey"
            columns: ["auditoria_id"]
            isOneToOne: false
            referencedRelation: "auditorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_itens_controle_vinculado_id_fkey"
            columns: ["controle_vinculado_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_itens_framework_vinculado_id_fkey"
            columns: ["framework_vinculado_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_itens_requisito_vinculado_id_fkey"
            columns: ["requisito_vinculado_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_itens_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      auditoria_itens_comentarios: {
        Row: {
          comentario: string
          created_at: string
          id: string
          item_id: string
          mencoes: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario: string
          created_at?: string
          id?: string
          item_id: string
          mencoes?: string[] | null
          user_id: string
        }
        Update: {
          comentario?: string
          created_at?: string
          id?: string
          item_id?: string
          mencoes?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_itens_comentarios_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "auditoria_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_itens_evidencias: {
        Row: {
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          created_at: string
          descricao: string | null
          id: string
          item_id: string
          nome: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          item_id: string
          nome: string
          uploaded_by?: string | null
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          item_id?: string
          nome?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_itens_evidencias_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "auditoria_itens"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_recomendacoes: {
        Row: {
          achado_id: string
          created_at: string | null
          data_implementacao: string | null
          descricao: string
          evidencia_implementacao: string | null
          id: string
          observacoes: string | null
          prazo_implementacao: string | null
          prioridade: string
          responsavel: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          achado_id: string
          created_at?: string | null
          data_implementacao?: string | null
          descricao: string
          evidencia_implementacao?: string | null
          id?: string
          observacoes?: string | null
          prazo_implementacao?: string | null
          prioridade?: string
          responsavel?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          achado_id?: string
          created_at?: string | null
          data_implementacao?: string | null
          descricao?: string
          evidencia_implementacao?: string | null
          id?: string
          observacoes?: string | null
          prazo_implementacao?: string | null
          prioridade?: string
          responsavel?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_recomendacoes_achado_id_fkey"
            columns: ["achado_id"]
            isOneToOne: false
            referencedRelation: "auditoria_achados"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_trabalhos: {
        Row: {
          auditoria_id: string
          conclusoes: string | null
          created_at: string | null
          data_conclusao: string | null
          data_inicio: string | null
          descricao: string | null
          id: string
          nome: string
          observacoes: string | null
          responsavel: string | null
          status: string
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auditoria_id: string
          conclusoes?: string | null
          created_at?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          descricao?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          responsavel?: string | null
          status?: string
          tipo: string
          updated_at?: string | null
        }
        Update: {
          auditoria_id?: string
          conclusoes?: string | null
          created_at?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          responsavel?: string | null
          status?: string
          tipo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_trabalhos_auditoria_id_fkey"
            columns: ["auditoria_id"]
            isOneToOne: false
            referencedRelation: "auditorias"
            referencedColumns: ["id"]
          },
        ]
      }
      auditorias: {
        Row: {
          auditor_equipe: string[] | null
          auditor_responsavel: string | null
          conclusao_forcada: boolean
          conclusao_justificativa: string | null
          created_at: string | null
          created_by: string | null
          data_fim_prevista: string | null
          data_fim_real: string | null
          data_inicio: string | null
          descricao: string | null
          empresa_id: string
          escopo: string | null
          framework: string | null
          framework_id: string | null
          id: string
          metodologia: string | null
          nome: string
          objetivos: string | null
          prioridade: string
          status: string
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auditor_equipe?: string[] | null
          auditor_responsavel?: string | null
          conclusao_forcada?: boolean
          conclusao_justificativa?: string | null
          created_at?: string | null
          created_by?: string | null
          data_fim_prevista?: string | null
          data_fim_real?: string | null
          data_inicio?: string | null
          descricao?: string | null
          empresa_id: string
          escopo?: string | null
          framework?: string | null
          framework_id?: string | null
          id?: string
          metodologia?: string | null
          nome: string
          objetivos?: string | null
          prioridade?: string
          status?: string
          tipo: string
          updated_at?: string | null
        }
        Update: {
          auditor_equipe?: string[] | null
          auditor_responsavel?: string | null
          conclusao_forcada?: boolean
          conclusao_justificativa?: string | null
          created_at?: string | null
          created_by?: string | null
          data_fim_prevista?: string | null
          data_fim_real?: string | null
          data_inicio?: string | null
          descricao?: string | null
          empresa_id?: string
          escopo?: string | null
          framework?: string | null
          framework_id?: string | null
          id?: string
          metodologia?: string | null
          nome?: string
          objetivos?: string | null
          prioridade?: string
          status?: string
          tipo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditorias_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          autor: string
          capa_url: string | null
          conteudo_md: string
          created_at: string
          framework_slug: string | null
          id: string
          published: boolean
          published_at: string | null
          resumo: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          tags: string[]
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          capa_url?: string | null
          conteudo_md: string
          created_at?: string
          framework_slug?: string | null
          id?: string
          published?: boolean
          published_at?: string | null
          resumo: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          tags?: string[]
          titulo: string
          updated_at?: string
        }
        Update: {
          autor?: string
          capa_url?: string | null
          conteudo_md?: string
          created_at?: string
          framework_slug?: string | null
          id?: string
          published?: boolean
          published_at?: string | null
          resumo?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          tags?: string[]
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      changelog_entries: {
        Row: {
          created_at: string | null
          id: string
          items: NonNullable<Json>
          release_date: string
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          items?: NonNullable<Json>
          release_date?: string
          version: string
        }
        Update: {
          created_at?: string | null
          id?: string
          items?: NonNullable<Json>
          release_date?: string
          version?: string
        }
        Relationships: []
      }
      compliance_review_events: {
        Row: {
          actor_id: string
          created_at: string
          empresa_id: string
          evaluation_id: string
          id: string
          kind: string
          reason: string
          request_id: string | null
          snapshot: NonNullable<Json>
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          empresa_id: string
          evaluation_id: string
          id?: string
          kind: string
          reason: string
          request_id?: string | null
          snapshot?: NonNullable<Json>
          valid_until?: string | null
        }
        Update: {
          actor_id?: string
          created_at?: string
          empresa_id?: string
          evaluation_id?: string
          id?: string
          kind?: string
          reason?: string
          request_id?: string | null
          snapshot?: NonNullable<Json>
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compliance_review_events_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_review_events_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_evaluations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_review_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "compliance_review_events"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_templates: {
        Row: {
          checklist: NonNullable<Json>
          created_at: string | null
          descricao: string | null
          empresa_id: string
          framework: string
          id: string
          nome: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          checklist: NonNullable<Json>
          created_at?: string | null
          descricao?: string | null
          empresa_id: string
          framework: string
          id?: string
          nome: string
          updated_at?: string | null
        }
        Update: {
          checklist?: NonNullable<Json>
          created_at?: string | null
          descricao?: string | null
          empresa_id?: string
          framework?: string
          id?: string
          nome?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      consultoria_acessos: {
        Row: {
          concedido_por: string | null
          created_at: string
          empresa_id: string
          id: string
          permission_profile_id: string | null
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          concedido_por?: string | null
          created_at?: string
          empresa_id: string
          id?: string
          permission_profile_id?: string | null
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          concedido_por?: string | null
          created_at?: string
          empresa_id?: string
          id?: string
          permission_profile_id?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: []
      }
      contact_form_rate_limits: {
        Row: {
          created_at: string
          fingerprint_hash: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint_hash: string
          id?: never
        }
        Update: {
          created_at?: string
          fingerprint_hash?: string
          id?: never
        }
        Relationships: []
      }
      contact_form_submissions: {
        Row: {
          company: string | null
          company_size: string | null
          created_at: string | null
          email: string
          id: string
          interest: string | null
          locale: string
          message: string | null
          name: string
          notification_attempts: number
          notification_error: string | null
          notification_provider_id: string | null
          phone: string | null
          plan_code: string | null
          processed_at: string | null
          request_hash: string | null
          request_id: string | null
          role: string | null
          source_path: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          company_size?: string | null
          created_at?: string | null
          email: string
          id?: string
          interest?: string | null
          locale?: string
          message?: string | null
          name: string
          notification_attempts?: number
          notification_error?: string | null
          notification_provider_id?: string | null
          phone?: string | null
          plan_code?: string | null
          processed_at?: string | null
          request_hash?: string | null
          request_id?: string | null
          role?: string | null
          source_path?: string | null
          status?: string | null
        }
        Update: {
          company?: string | null
          company_size?: string | null
          created_at?: string | null
          email?: string
          id?: string
          interest?: string | null
          locale?: string
          message?: string | null
          name?: string
          notification_attempts?: number
          notification_error?: string | null
          notification_provider_id?: string | null
          phone?: string | null
          plan_code?: string | null
          processed_at?: string | null
          request_hash?: string | null
          request_id?: string | null
          role?: string | null
          source_path?: string | null
          status?: string | null
        }
        Relationships: []
      }
      contas_aprovacoes: {
        Row: {
          aprovador_id: string
          comentarios: string | null
          conta_id: string
          created_at: string | null
          data_aprovacao: string | null
          id: string
          nivel_aprovacao: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          aprovador_id: string
          comentarios?: string | null
          conta_id: string
          created_at?: string | null
          data_aprovacao?: string | null
          id?: string
          nivel_aprovacao?: number | null
          status?: string
        }
        Update: {
          aprovador_id?: string
          comentarios?: string | null
          conta_id?: string
          created_at?: string | null
          data_aprovacao?: string | null
          id?: string
          nivel_aprovacao?: number | null
          status?: string
        }
        Relationships: []
      }
      contas_auditoria: {
        Row: {
          acao: string
          conta_id: string
          data_acao: string | null
          detalhes_alteracao: Json | null
          id: string
          ip_address: unknown
          user_agent: string | null
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          conta_id: string
          data_acao?: string | null
          detalhes_alteracao?: Json | null
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          usuario_id?: string | null
        }
        Update: {
          acao?: string
          conta_id?: string
          data_acao?: string | null
          detalhes_alteracao?: Json | null
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          usuario_id?: string | null
        }
        Relationships: []
      }
      contas_privilegiadas: {
        Row: {
          alerta_15_dias: boolean | null
          alerta_30_dias: boolean | null
          alerta_7_dias: boolean | null
          aprovado_por: string | null
          concedido_por: string | null
          created_at: string | null
          created_by: string | null
          data_aprovacao: string | null
          data_concessao: string
          data_expiracao: string | null
          email_beneficiario: string | null
          empresa_id: string
          id: string
          justificativa_negocio: string
          nivel_privilegio: string
          observacoes: string | null
          renovavel: boolean | null
          sistema_id: string
          status: string
          tipo_acesso: string
          updated_at: string | null
          usuario_beneficiario: string
        }
        ComputedFields: never
        Insert: {
          alerta_15_dias?: boolean | null
          alerta_30_dias?: boolean | null
          alerta_7_dias?: boolean | null
          aprovado_por?: string | null
          concedido_por?: string | null
          created_at?: string | null
          created_by?: string | null
          data_aprovacao?: string | null
          data_concessao: string
          data_expiracao?: string | null
          email_beneficiario?: string | null
          empresa_id: string
          id?: string
          justificativa_negocio: string
          nivel_privilegio: string
          observacoes?: string | null
          renovavel?: boolean | null
          sistema_id: string
          status?: string
          tipo_acesso: string
          updated_at?: string | null
          usuario_beneficiario: string
        }
        Update: {
          alerta_15_dias?: boolean | null
          alerta_30_dias?: boolean | null
          alerta_7_dias?: boolean | null
          aprovado_por?: string | null
          concedido_por?: string | null
          created_at?: string | null
          created_by?: string | null
          data_aprovacao?: string | null
          data_concessao?: string
          data_expiracao?: string | null
          email_beneficiario?: string | null
          empresa_id?: string
          id?: string
          justificativa_negocio?: string
          nivel_privilegio?: string
          observacoes?: string | null
          renovavel?: boolean | null
          sistema_id?: string
          status?: string
          tipo_acesso?: string
          updated_at?: string | null
          usuario_beneficiario?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_contas_privilegiadas_sistema"
            columns: ["sistema_id"]
            isOneToOne: false
            referencedRelation: "sistemas_privilegiados"
            referencedColumns: ["id"]
          },
        ]
      }
      continuidade_planos: {
        Row: {
          bia_revisada_em: string | null
          created_at: string
          created_by: string | null
          criterios_ativacao: string | null
          criticidade: string
          data_ultima_revisao: string | null
          descricao: string | null
          empresa_id: string
          equipe_crise: NonNullable<Json>
          escopo: string | null
          estrategia_recuperacao: string | null
          id: string
          nome: string
          objetivos: string | null
          plano_comunicacao: string | null
          processos_criticos: NonNullable<Json>
          proxima_revisao: string | null
          responsavel_id: string | null
          rpo_horas: number | null
          rto_horas: number | null
          runbook: string | null
          sistema_id: string | null
          status: string
          tipo: string
          updated_at: string
          versao: string | null
        }
        ComputedFields: never
        Insert: {
          bia_revisada_em?: string | null
          created_at?: string
          created_by?: string | null
          criterios_ativacao?: string | null
          criticidade?: string
          data_ultima_revisao?: string | null
          descricao?: string | null
          empresa_id: string
          equipe_crise?: NonNullable<Json>
          escopo?: string | null
          estrategia_recuperacao?: string | null
          id?: string
          nome: string
          objetivos?: string | null
          plano_comunicacao?: string | null
          processos_criticos?: NonNullable<Json>
          proxima_revisao?: string | null
          responsavel_id?: string | null
          rpo_horas?: number | null
          rto_horas?: number | null
          runbook?: string | null
          sistema_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          versao?: string | null
        }
        Update: {
          bia_revisada_em?: string | null
          created_at?: string
          created_by?: string | null
          criterios_ativacao?: string | null
          criticidade?: string
          data_ultima_revisao?: string | null
          descricao?: string | null
          empresa_id?: string
          equipe_crise?: NonNullable<Json>
          escopo?: string | null
          estrategia_recuperacao?: string | null
          id?: string
          nome?: string
          objetivos?: string | null
          plano_comunicacao?: string | null
          processos_criticos?: NonNullable<Json>
          proxima_revisao?: string | null
          responsavel_id?: string | null
          rpo_horas?: number | null
          rto_horas?: number | null
          runbook?: string | null
          sistema_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          versao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "continuidade_planos_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "continuidade_planos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "continuidade_planos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "continuidade_planos_sistema_id_fkey"
            columns: ["sistema_id"]
            isOneToOne: false
            referencedRelation: "sistemas_privilegiados"
            referencedColumns: ["id"]
          },
        ]
      }
      continuidade_tarefas: {
        Row: {
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          ordem: number | null
          plano_id: string
          prazo: string | null
          prioridade: string
          responsavel_id: string | null
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          ordem?: number | null
          plano_id: string
          prazo?: string | null
          prioridade?: string
          responsavel_id?: string | null
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          ordem?: number | null
          plano_id?: string
          prazo?: string | null
          prioridade?: string
          responsavel_id?: string | null
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "continuidade_tarefas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "continuidade_tarefas_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "continuidade_planos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "continuidade_tarefas_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      continuidade_testes: {
        Row: {
          created_at: string
          created_by: string | null
          data_teste: string
          descricao: string | null
          empresa_id: string
          id: string
          licoes_aprendidas: string | null
          observacoes: string | null
          participantes: string[] | null
          plano_id: string
          resultado: string | null
          tipo_teste: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_teste: string
          descricao?: string | null
          empresa_id: string
          id?: string
          licoes_aprendidas?: string | null
          observacoes?: string | null
          participantes?: string[] | null
          plano_id: string
          resultado?: string | null
          tipo_teste?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_teste?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          licoes_aprendidas?: string | null
          observacoes?: string | null
          participantes?: string[] | null
          plano_id?: string
          resultado?: string | null
          tipo_teste?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "continuidade_testes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "continuidade_testes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "continuidade_testes_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "continuidade_planos"
            referencedColumns: ["id"]
          },
        ]
      }
      continuidade_vinculos: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          plano_id: string
          registro_id: string
          tipo_vinculo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          plano_id: string
          registro_id: string
          tipo_vinculo: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          plano_id?: string
          registro_id?: string
          tipo_vinculo?: string
        }
        Relationships: [
          {
            foreignKeyName: "continuidade_vinculos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "continuidade_vinculos_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "continuidade_planos"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_aditivos: {
        Row: {
          aprovado_por: string | null
          contrato_id: string
          created_at: string
          created_by: string | null
          data_assinatura: string | null
          data_fim_anterior: string | null
          data_fim_nova: string | null
          data_inicio_anterior: string | null
          data_inicio_nova: string | null
          id: string
          justificativa: string | null
          motivo: string
          numero_aditivo: string
          status: string
          tipo: string
          updated_at: string
          valor_anterior: number | null
          valor_novo: number | null
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          contrato_id: string
          created_at?: string
          created_by?: string | null
          data_assinatura?: string | null
          data_fim_anterior?: string | null
          data_fim_nova?: string | null
          data_inicio_anterior?: string | null
          data_inicio_nova?: string | null
          id?: string
          justificativa?: string | null
          motivo: string
          numero_aditivo: string
          status?: string
          tipo: string
          updated_at?: string
          valor_anterior?: number | null
          valor_novo?: number | null
        }
        Update: {
          aprovado_por?: string | null
          contrato_id?: string
          created_at?: string
          created_by?: string | null
          data_assinatura?: string | null
          data_fim_anterior?: string | null
          data_fim_nova?: string | null
          data_inicio_anterior?: string | null
          data_inicio_nova?: string | null
          id?: string
          justificativa?: string | null
          motivo?: string
          numero_aditivo?: string
          status?: string
          tipo?: string
          updated_at?: string
          valor_anterior?: number | null
          valor_novo?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_aditivos_contrato_fk"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_documentos: {
        Row: {
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          contrato_id: string
          created_at: string
          data_upload: string | null
          descricao: string | null
          id: string
          is_current_version: boolean | null
          nome: string
          tipo: string
          uploaded_by: string | null
          versao: number | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          contrato_id: string
          created_at?: string
          data_upload?: string | null
          descricao?: string | null
          id?: string
          is_current_version?: boolean | null
          nome: string
          tipo: string
          uploaded_by?: string | null
          versao?: number | null
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          contrato_id?: string
          created_at?: string
          data_upload?: string | null
          descricao?: string | null
          id?: string
          is_current_version?: boolean | null
          nome?: string
          tipo?: string
          uploaded_by?: string | null
          versao?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_documentos_contrato_fk"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_marcos: {
        Row: {
          alerta_antecedencia: number | null
          contrato_id: string
          created_at: string
          data_prevista: string
          data_realizada: string | null
          descricao: string | null
          id: string
          nome: string
          observacoes: string | null
          responsavel: string | null
          status: string
          tipo: string
          updated_at: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          alerta_antecedencia?: number | null
          contrato_id: string
          created_at?: string
          data_prevista: string
          data_realizada?: string | null
          descricao?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          responsavel?: string | null
          status?: string
          tipo: string
          updated_at?: string
          valor?: number | null
        }
        Update: {
          alerta_antecedencia?: number | null
          contrato_id?: string
          created_at?: string
          data_prevista?: string
          data_realizada?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          responsavel?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contrato_marcos_contrato_fk"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos: {
        Row: {
          area_solicitante: string | null
          clausulas_especiais: string | null
          confidencial: boolean | null
          created_at: string
          created_by: string | null
          data_assinatura: string | null
          data_fim: string | null
          data_inicio: string | null
          empresa_id: string
          fornecedor_id: string
          gestor_contrato: string | null
          id: string
          moeda: string | null
          nome: string
          numero_contrato: string
          objeto: string | null
          observacoes: string | null
          penalidades: string | null
          prazo_renovacao: number | null
          renovacao_automatica: boolean | null
          sla_principal: string | null
          status: string
          tipo: string
          updated_at: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          area_solicitante?: string | null
          clausulas_especiais?: string | null
          confidencial?: boolean | null
          created_at?: string
          created_by?: string | null
          data_assinatura?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          empresa_id: string
          fornecedor_id: string
          gestor_contrato?: string | null
          id?: string
          moeda?: string | null
          nome: string
          numero_contrato: string
          objeto?: string | null
          observacoes?: string | null
          penalidades?: string | null
          prazo_renovacao?: number | null
          renovacao_automatica?: boolean | null
          sla_principal?: string | null
          status?: string
          tipo: string
          updated_at?: string
          valor?: number | null
        }
        Update: {
          area_solicitante?: string | null
          clausulas_especiais?: string | null
          confidencial?: boolean | null
          created_at?: string
          created_by?: string | null
          data_assinatura?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          empresa_id?: string
          fornecedor_id?: string
          gestor_contrato?: string | null
          id?: string
          moeda?: string | null
          nome?: string
          numero_contrato?: string
          objeto?: string | null
          observacoes?: string | null
          penalidades?: string | null
          prazo_renovacao?: number | null
          renovacao_automatica?: boolean | null
          sla_principal?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_empresa_fk"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_fornecedor_fk"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos_templates: {
        Row: {
          campos_obrigatorios: string[]
          clausulas_padrao: string
          created_at: string
          created_by: string | null
          descricao: string
          empresa_id: string
          id: string
          nome: string
          objeto_padrao: string
          penalidades_padrao: string | null
          prazo_pagamento_padrao: number | null
          sla_padrao: string | null
          tipo: string
          updated_at: string
          valor_estimado: number | null
        }
        ComputedFields: never
        Insert: {
          campos_obrigatorios?: string[]
          clausulas_padrao?: string
          created_at?: string
          created_by?: string | null
          descricao?: string
          empresa_id: string
          id?: string
          nome: string
          objeto_padrao?: string
          penalidades_padrao?: string | null
          prazo_pagamento_padrao?: number | null
          sla_padrao?: string | null
          tipo?: string
          updated_at?: string
          valor_estimado?: number | null
        }
        Update: {
          campos_obrigatorios?: string[]
          clausulas_padrao?: string
          created_at?: string
          created_by?: string | null
          descricao?: string
          empresa_id?: string
          id?: string
          nome?: string
          objeto_padrao?: string
          penalidades_padrao?: string | null
          prazo_pagamento_padrao?: number | null
          sla_padrao?: string | null
          tipo?: string
          updated_at?: string
          valor_estimado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_templates_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      control_framework_mappings: {
        Row: {
          control_id: string
          created_at: string
          framework_version_id: string | null
          id: string
          mapping_notes: string
          mapping_strength: string
          requirement_id: string
          review_status: string
          source_url: string
        }
        ComputedFields: never
        Insert: {
          control_id: string
          created_at?: string
          framework_version_id?: string | null
          id?: string
          mapping_notes: string
          mapping_strength: string
          requirement_id: string
          review_status?: string
          source_url: string
        }
        Update: {
          control_id?: string
          created_at?: string
          framework_version_id?: string | null
          id?: string
          mapping_notes?: string
          mapping_strength?: string
          requirement_id?: string
          review_status?: string
          source_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "control_framework_mappings_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "universal_controls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "control_framework_mappings_framework_version_id_fkey"
            columns: ["framework_version_id"]
            isOneToOne: false
            referencedRelation: "regulatory_framework_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "control_framework_mappings_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      controles: {
        Row: {
          area: string | null
          categoria_id: string | null
          codigo: string | null
          created_at: string
          criticidade: string
          data_implementacao: string | null
          descricao: string | null
          empresa_id: string
          frequencia: string | null
          id: string
          nome: string
          processo_backup: string | null
          proxima_avaliacao: string | null
          responsavel_backup: string | null
          responsavel_id: string | null
          status: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          categoria_id?: string | null
          codigo?: string | null
          created_at?: string
          criticidade?: string
          data_implementacao?: string | null
          descricao?: string | null
          empresa_id: string
          frequencia?: string | null
          id?: string
          nome: string
          processo_backup?: string | null
          proxima_avaliacao?: string | null
          responsavel_backup?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          area?: string | null
          categoria_id?: string | null
          codigo?: string | null
          created_at?: string
          criticidade?: string
          data_implementacao?: string | null
          descricao?: string | null
          empresa_id?: string
          frequencia?: string | null
          id?: string
          nome?: string
          processo_backup?: string | null
          proxima_avaliacao?: string | null
          responsavel_backup?: string | null
          responsavel_id?: string | null
          status?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "controles_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_controles_responsavel"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      controles_ativos: {
        Row: {
          ativo_id: string
          controle_id: string
          created_at: string
          id: string
          observacoes: string | null
          tipo_protecao: string
        }
        ComputedFields: never
        Insert: {
          ativo_id: string
          controle_id: string
          created_at?: string
          id?: string
          observacoes?: string | null
          tipo_protecao?: string
        }
        Update: {
          ativo_id?: string
          controle_id?: string
          created_at?: string
          id?: string
          observacoes?: string | null
          tipo_protecao?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_ativos_ativo_id_fkey"
            columns: ["ativo_id"]
            isOneToOne: false
            referencedRelation: "ativos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controles_ativos_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
        ]
      }
      controles_auditorias: {
        Row: {
          auditoria_id: string
          controle_id: string
          created_at: string | null
          id: string
          observacoes: string | null
          tipo_relacao: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auditoria_id: string
          controle_id: string
          created_at?: string | null
          id?: string
          observacoes?: string | null
          tipo_relacao?: string | null
          updated_at?: string | null
        }
        Update: {
          auditoria_id?: string
          controle_id?: string
          created_at?: string | null
          id?: string
          observacoes?: string | null
          tipo_relacao?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "controles_auditorias_auditoria_id_fkey"
            columns: ["auditoria_id"]
            isOneToOne: false
            referencedRelation: "auditorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controles_auditorias_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
        ]
      }
      controles_categorias: {
        Row: {
          cor: string | null
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      controles_comentarios: {
        Row: {
          comentario: string
          controle_id: string
          created_at: string
          id: string
          mencoes: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario: string
          controle_id: string
          created_at?: string
          id?: string
          mencoes?: string[] | null
          user_id: string
        }
        Update: {
          comentario?: string
          controle_id?: string
          created_at?: string
          id?: string
          mencoes?: string[] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_comentarios_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
        ]
      }
      controles_evidencias: {
        Row: {
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          controle_id: string
          controle_teste_id: string | null
          created_at: string | null
          created_by: string | null
          descricao: string | null
          id: string
          is_current_version: boolean | null
          nome: string
          updated_at: string | null
          versao: number | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          controle_id: string
          controle_teste_id?: string | null
          created_at?: string | null
          created_by?: string | null
          descricao?: string | null
          id?: string
          is_current_version?: boolean | null
          nome: string
          updated_at?: string | null
          versao?: number | null
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          controle_id?: string
          controle_teste_id?: string | null
          created_at?: string | null
          created_by?: string | null
          descricao?: string | null
          id?: string
          is_current_version?: boolean | null
          nome?: string
          updated_at?: string | null
          versao?: number | null
        }
        Relationships: []
      }
      controles_requisitos: {
        Row: {
          controle_id: string
          created_at: string
          created_by: string | null
          empresa_id: string
          framework_id: string
          id: string
          notas: string | null
          requirement_id: string
          tipo_cobertura: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          controle_id: string
          created_at?: string
          created_by?: string | null
          empresa_id: string
          framework_id: string
          id?: string
          notas?: string | null
          requirement_id: string
          tipo_cobertura?: string
          updated_at?: string
        }
        Update: {
          controle_id?: string
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          framework_id?: string
          id?: string
          notas?: string | null
          requirement_id?: string
          tipo_cobertura?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_requisitos_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controles_requisitos_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controles_requisitos_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      controles_riscos: {
        Row: {
          controle_id: string
          created_at: string
          eficacia_estimada: string | null
          id: string
          observacoes: string | null
          risco_id: string
          tipo_vinculacao: string
        }
        ComputedFields: never
        Insert: {
          controle_id: string
          created_at?: string
          eficacia_estimada?: string | null
          id?: string
          observacoes?: string | null
          risco_id: string
          tipo_vinculacao?: string
        }
        Update: {
          controle_id?: string
          created_at?: string
          eficacia_estimada?: string | null
          id?: string
          observacoes?: string | null
          risco_id?: string
          tipo_vinculacao?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_riscos_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controles_riscos_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      controles_testes: {
        Row: {
          amostra_excecoes: number | null
          amostra_total: number | null
          atestado_em: string | null
          atestado_por: string | null
          controle_id: string
          created_at: string
          created_by: string | null
          data_teste: string
          eficacia_desenho: string | null
          eficacia_operacional: string | null
          estado: string
          evidencia_nome: string | null
          evidencia_url: string | null
          evidencias: string | null
          id: string
          observacoes: string | null
          parecer_atestacao: string | null
          proxima_avaliacao: string | null
          resultado: string
          submetido_em: string | null
          testador: string | null
          testador_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amostra_excecoes?: number | null
          amostra_total?: number | null
          atestado_em?: string | null
          atestado_por?: string | null
          controle_id: string
          created_at?: string
          created_by?: string | null
          data_teste: string
          eficacia_desenho?: string | null
          eficacia_operacional?: string | null
          estado?: string
          evidencia_nome?: string | null
          evidencia_url?: string | null
          evidencias?: string | null
          id?: string
          observacoes?: string | null
          parecer_atestacao?: string | null
          proxima_avaliacao?: string | null
          resultado: string
          submetido_em?: string | null
          testador?: string | null
          testador_id?: string | null
          updated_at?: string
        }
        Update: {
          amostra_excecoes?: number | null
          amostra_total?: number | null
          atestado_em?: string | null
          atestado_por?: string | null
          controle_id?: string
          created_at?: string
          created_by?: string | null
          data_teste?: string
          eficacia_desenho?: string | null
          eficacia_operacional?: string | null
          estado?: string
          evidencia_nome?: string | null
          evidencia_url?: string | null
          evidencias?: string | null
          id?: string
          observacoes?: string | null
          parecer_atestacao?: string | null
          proxima_avaliacao?: string | null
          resultado?: string
          submetido_em?: string | null
          testador?: string | null
          testador_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "controles_testes_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
        ]
      }
      creditos_consumo: {
        Row: {
          created_at: string | null
          descricao: string | null
          empresa_id: string
          estornado: boolean
          estornado_em: string | null
          funcionalidade: string
          id: string
          idempotency_key: string | null
          quantidade: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          descricao?: string | null
          empresa_id: string
          estornado?: boolean
          estornado_em?: string | null
          funcionalidade: string
          id?: string
          idempotency_key?: string | null
          quantidade?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          descricao?: string | null
          empresa_id?: string
          estornado?: boolean
          estornado_em?: string | null
          funcionalidade?: string
          id?: string
          idempotency_key?: string | null
          quantidade?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creditos_consumo_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_descobertas: {
        Row: {
          campos_criticos: number | null
          campos_importados: number | null
          campos_sensiveis: number | null
          created_at: string
          created_by: string | null
          empresa_id: string
          id: string
          resultado_scan: Json | null
          status: string | null
          titulo_pagina: string | null
          total_campos: number | null
          total_formularios: number | null
          url: string
        }
        ComputedFields: never
        Insert: {
          campos_criticos?: number | null
          campos_importados?: number | null
          campos_sensiveis?: number | null
          created_at?: string
          created_by?: string | null
          empresa_id: string
          id?: string
          resultado_scan?: Json | null
          status?: string | null
          titulo_pagina?: string | null
          total_campos?: number | null
          total_formularios?: number | null
          url: string
        }
        Update: {
          campos_criticos?: number | null
          campos_importados?: number | null
          campos_sensiveis?: number | null
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          id?: string
          resultado_scan?: Json | null
          status?: string | null
          titulo_pagina?: string | null
          total_campos?: number | null
          total_formularios?: number | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "dados_descobertas_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_fluxos: {
        Row: {
          aprovacao_necessaria: boolean | null
          created_at: string
          criptografia_transit: boolean | null
          dados_pessoais_id: string
          empresa_id: string
          frequencia: string | null
          id: string
          mapeamento_campos: Json | null
          nome_fluxo: string
          observacoes: string | null
          responsavel_fluxo: string | null
          sistema_destino: string
          sistema_origem: string
          status: string
          tipo_transferencia: string
          updated_at: string
          volume_aproximado: string | null
        }
        ComputedFields: never
        Insert: {
          aprovacao_necessaria?: boolean | null
          created_at?: string
          criptografia_transit?: boolean | null
          dados_pessoais_id: string
          empresa_id: string
          frequencia?: string | null
          id?: string
          mapeamento_campos?: Json | null
          nome_fluxo: string
          observacoes?: string | null
          responsavel_fluxo?: string | null
          sistema_destino: string
          sistema_origem: string
          status?: string
          tipo_transferencia: string
          updated_at?: string
          volume_aproximado?: string | null
        }
        Update: {
          aprovacao_necessaria?: boolean | null
          created_at?: string
          criptografia_transit?: boolean | null
          dados_pessoais_id?: string
          empresa_id?: string
          frequencia?: string | null
          id?: string
          mapeamento_campos?: Json | null
          nome_fluxo?: string
          observacoes?: string | null
          responsavel_fluxo?: string | null
          sistema_destino?: string
          sistema_origem?: string
          status?: string
          tipo_transferencia?: string
          updated_at?: string
          volume_aproximado?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dados_fluxos_dados_pessoais_id_fkey"
            columns: ["dados_pessoais_id"]
            isOneToOne: false
            referencedRelation: "dados_pessoais"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_mapeamento: {
        Row: {
          ativo_id: string
          controles_acesso: string | null
          created_at: string
          criptografia_aplicada: boolean | null
          dados_pessoais_id: string
          frequencia_acesso: string | null
          id: string
          localizacao_dados: string | null
          observacoes: string | null
          tipo_armazenamento: string
          updated_at: string
          volume_aproximado: string | null
        }
        ComputedFields: never
        Insert: {
          ativo_id: string
          controles_acesso?: string | null
          created_at?: string
          criptografia_aplicada?: boolean | null
          dados_pessoais_id: string
          frequencia_acesso?: string | null
          id?: string
          localizacao_dados?: string | null
          observacoes?: string | null
          tipo_armazenamento?: string
          updated_at?: string
          volume_aproximado?: string | null
        }
        Update: {
          ativo_id?: string
          controles_acesso?: string | null
          created_at?: string
          criptografia_aplicada?: boolean | null
          dados_pessoais_id?: string
          frequencia_acesso?: string | null
          id?: string
          localizacao_dados?: string | null
          observacoes?: string | null
          tipo_armazenamento?: string
          updated_at?: string
          volume_aproximado?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dados_mapeamento_ativo_id_fkey"
            columns: ["ativo_id"]
            isOneToOne: false
            referencedRelation: "ativos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dados_mapeamento_dados_pessoais_id_fkey"
            columns: ["dados_pessoais_id"]
            isOneToOne: false
            referencedRelation: "dados_pessoais"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_pessoais: {
        Row: {
          base_legal: string | null
          categoria_dados: string
          created_at: string
          created_by: string | null
          descricao: string | null
          empresa_id: string
          finalidade_tratamento: string
          forma_coleta: string | null
          id: string
          nivel_catalogo: string
          nome: string
          observacoes: string | null
          origem_coleta: string | null
          origem_validada: boolean
          prazo_retencao: string | null
          registro_pai_id: string | null
          sensibilidade: string
          tipo_dados: string
          titulares_vulneraveis: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_legal?: string | null
          categoria_dados: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id: string
          finalidade_tratamento: string
          forma_coleta?: string | null
          id?: string
          nivel_catalogo?: string
          nome: string
          observacoes?: string | null
          origem_coleta?: string | null
          origem_validada?: boolean
          prazo_retencao?: string | null
          registro_pai_id?: string | null
          sensibilidade?: string
          tipo_dados: string
          titulares_vulneraveis?: boolean
          updated_at?: string
        }
        Update: {
          base_legal?: string | null
          categoria_dados?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id?: string
          finalidade_tratamento?: string
          forma_coleta?: string | null
          id?: string
          nivel_catalogo?: string
          nome?: string
          observacoes?: string | null
          origem_coleta?: string | null
          origem_validada?: boolean
          prazo_retencao?: string | null
          registro_pai_id?: string | null
          sensibilidade?: string
          tipo_dados?: string
          titulares_vulneraveis?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dados_pessoais_registro_pai_id_fkey"
            columns: ["registro_pai_id"]
            isOneToOne: false
            referencedRelation: "dados_pessoais"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_solicitacao_anexos: {
        Row: {
          caminho: string
          categoria: string
          created_at: string
          empresa_id: string
          id: string
          mime_type: string | null
          nome_arquivo: string
          solicitacao_id: string
          tamanho: number | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          caminho: string
          categoria?: string
          created_at?: string
          empresa_id: string
          id?: string
          mime_type?: string | null
          nome_arquivo: string
          solicitacao_id: string
          tamanho?: number | null
          uploaded_by?: string | null
        }
        Update: {
          caminho?: string
          categoria?: string
          created_at?: string
          empresa_id?: string
          id?: string
          mime_type?: string | null
          nome_arquivo?: string
          solicitacao_id?: string
          tamanho?: number | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dados_solicitacao_anexos_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "dados_solicitacoes_titular"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_solicitacao_eventos: {
        Row: {
          created_at: string
          created_by: string | null
          descricao: string
          empresa_id: string
          id: string
          metadados: NonNullable<Json>
          solicitacao_id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          descricao: string
          empresa_id: string
          id?: string
          metadados?: NonNullable<Json>
          solicitacao_id: string
          tipo: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          descricao?: string
          empresa_id?: string
          id?: string
          metadados?: NonNullable<Json>
          solicitacao_id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "dados_solicitacao_eventos_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "dados_solicitacoes_titular"
            referencedColumns: ["id"]
          },
        ]
      }
      dados_solicitacoes_titular: {
        Row: {
          canal_resposta: string | null
          canal_solicitacao: string | null
          created_at: string
          dados_solicitados: string | null
          dados_titular: NonNullable<Json>
          data_resposta: string | null
          data_solicitacao: string
          empresa_id: string
          evidencias_atendimento: string | null
          id: string
          identidade_metodo: string | null
          identidade_status: string
          justificativa: string | null
          motivo_prorrogacao: string | null
          motivo_recusa: string | null
          observacoes_internas: string | null
          prazo_fonte: string
          prazo_resposta: string
          prorrogada_ate: string | null
          recebida_em: string | null
          responsavel_analise: string | null
          resposta_titular: string | null
          status: string
          tipo_solicitacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canal_resposta?: string | null
          canal_solicitacao?: string | null
          created_at?: string
          dados_solicitados?: string | null
          dados_titular: NonNullable<Json>
          data_resposta?: string | null
          data_solicitacao?: string
          empresa_id: string
          evidencias_atendimento?: string | null
          id?: string
          identidade_metodo?: string | null
          identidade_status?: string
          justificativa?: string | null
          motivo_prorrogacao?: string | null
          motivo_recusa?: string | null
          observacoes_internas?: string | null
          prazo_fonte?: string
          prazo_resposta: string
          prorrogada_ate?: string | null
          recebida_em?: string | null
          responsavel_analise?: string | null
          resposta_titular?: string | null
          status?: string
          tipo_solicitacao: string
          updated_at?: string
        }
        Update: {
          canal_resposta?: string | null
          canal_solicitacao?: string | null
          created_at?: string
          dados_solicitados?: string | null
          dados_titular?: NonNullable<Json>
          data_resposta?: string | null
          data_solicitacao?: string
          empresa_id?: string
          evidencias_atendimento?: string | null
          id?: string
          identidade_metodo?: string | null
          identidade_status?: string
          justificativa?: string | null
          motivo_prorrogacao?: string | null
          motivo_recusa?: string | null
          observacoes_internas?: string | null
          prazo_fonte?: string
          prazo_resposta?: string
          prorrogada_ate?: string | null
          recebida_em?: string | null
          responsavel_analise?: string | null
          resposta_titular?: string | null
          status?: string
          tipo_solicitacao?: string
          updated_at?: string
        }
        Relationships: []
      }
      denuncia_submission_limits: {
        Row: {
          created_at: string
          empresa_id: string
          fingerprint_hash: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          fingerprint_hash: string
          id?: never
        }
        Update: {
          created_at?: string
          empresa_id?: string
          fingerprint_hash?: string
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "denuncia_submission_limits_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias: {
        Row: {
          anonima: boolean | null
          categoria_id: string | null
          conservacao_motivo: string | null
          conservacao_suspensa: boolean
          conservacao_suspensa_em: string | null
          conservacao_suspensa_por: string | null
          created_at: string | null
          data_acusacao_recebimento: string | null
          data_atribuicao: string | null
          data_conclusao: string | null
          data_inicio_investigacao: string | null
          data_ocorrencia: string | null
          data_parecer: string | null
          denunciante_telefone: string | null
          descricao: string
          email_denunciante: string | null
          empresa_id: string
          evidencias_descricao: string | null
          gravidade: string | null
          id: string
          incidente_id: string | null
          ip_origem: unknown
          local_ocorrencia: string | null
          medidas_adotadas: string | null
          nivel_identificacao: string | null
          nome_denunciante: string | null
          parecer_final: string | null
          plano_acao_id: string | null
          politica_aceita: boolean | null
          prazo_acusacao: string | null
          prazo_retorno: string | null
          protocolo: string
          responsavel_id: string | null
          resultado: string | null
          risco_id: string | null
          status: string | null
          testemunhas: string | null
          titulo: string
          token_acompanhamento_hash: string | null
          token_acompanhamento_revoked_at: string | null
          token_publico: string
          updated_at: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          anonima?: boolean | null
          categoria_id?: string | null
          conservacao_motivo?: string | null
          conservacao_suspensa?: boolean
          conservacao_suspensa_em?: string | null
          conservacao_suspensa_por?: string | null
          created_at?: string | null
          data_acusacao_recebimento?: string | null
          data_atribuicao?: string | null
          data_conclusao?: string | null
          data_inicio_investigacao?: string | null
          data_ocorrencia?: string | null
          data_parecer?: string | null
          denunciante_telefone?: string | null
          descricao: string
          email_denunciante?: string | null
          empresa_id: string
          evidencias_descricao?: string | null
          gravidade?: string | null
          id?: string
          incidente_id?: string | null
          ip_origem?: unknown
          local_ocorrencia?: string | null
          medidas_adotadas?: string | null
          nivel_identificacao?: string | null
          nome_denunciante?: string | null
          parecer_final?: string | null
          plano_acao_id?: string | null
          politica_aceita?: boolean | null
          prazo_acusacao?: string | null
          prazo_retorno?: string | null
          protocolo: string
          responsavel_id?: string | null
          resultado?: string | null
          risco_id?: string | null
          status?: string | null
          testemunhas?: string | null
          titulo: string
          token_acompanhamento_hash?: string | null
          token_acompanhamento_revoked_at?: string | null
          token_publico: string
          updated_at?: string | null
          user_agent?: string | null
        }
        Update: {
          anonima?: boolean | null
          categoria_id?: string | null
          conservacao_motivo?: string | null
          conservacao_suspensa?: boolean
          conservacao_suspensa_em?: string | null
          conservacao_suspensa_por?: string | null
          created_at?: string | null
          data_acusacao_recebimento?: string | null
          data_atribuicao?: string | null
          data_conclusao?: string | null
          data_inicio_investigacao?: string | null
          data_ocorrencia?: string | null
          data_parecer?: string | null
          denunciante_telefone?: string | null
          descricao?: string
          email_denunciante?: string | null
          empresa_id?: string
          evidencias_descricao?: string | null
          gravidade?: string | null
          id?: string
          incidente_id?: string | null
          ip_origem?: unknown
          local_ocorrencia?: string | null
          medidas_adotadas?: string | null
          nivel_identificacao?: string | null
          nome_denunciante?: string | null
          parecer_final?: string | null
          plano_acao_id?: string | null
          politica_aceita?: boolean | null
          prazo_acusacao?: string | null
          prazo_retorno?: string | null
          protocolo?: string
          responsavel_id?: string | null
          resultado?: string | null
          risco_id?: string | null
          status?: string | null
          testemunhas?: string | null
          titulo?: string
          token_acompanhamento_hash?: string | null
          token_acompanhamento_revoked_at?: string | null
          token_publico?: string
          updated_at?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "denuncias_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_incidente_id_fkey"
            columns: ["incidente_id"]
            isOneToOne: false
            referencedRelation: "incidentes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_plano_acao_id_fkey"
            columns: ["plano_acao_id"]
            isOneToOne: false
            referencedRelation: "planos_acao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_denuncias_responsavel"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      denuncias_anexos: {
        Row: {
          arquivo_url: string | null
          created_at: string | null
          denuncia_id: string
          id: string
          movimentacao_id: string | null
          nome_arquivo: string
          tamanho_arquivo: number | null
          tipo_anexo: string | null
          tipo_arquivo: string
          upload_status: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_url?: string | null
          created_at?: string | null
          denuncia_id: string
          id?: string
          movimentacao_id?: string | null
          nome_arquivo: string
          tamanho_arquivo?: number | null
          tipo_anexo?: string | null
          tipo_arquivo: string
          upload_status?: string
          uploaded_by?: string | null
        }
        Update: {
          arquivo_url?: string | null
          created_at?: string | null
          denuncia_id?: string
          id?: string
          movimentacao_id?: string | null
          nome_arquivo?: string
          tamanho_arquivo?: number | null
          tipo_anexo?: string | null
          tipo_arquivo?: string
          upload_status?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_anexos_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_anexos_movimentacao_id_fkey"
            columns: ["movimentacao_id"]
            isOneToOne: false
            referencedRelation: "denuncias_movimentacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_categorias: {
        Row: {
          ativo: boolean | null
          cor: string | null
          created_at: string | null
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          cor?: string | null
          created_at?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          cor?: string | null
          created_at?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_categorias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_comite: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          papel: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          papel?: string
          user_id: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          papel?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_comite_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_configuracoes: {
        Row: {
          ativo: boolean | null
          avisar_denunciante_por_email: boolean
          cor_destaque: string | null
          created_at: string | null
          emails_notificacao: string[] | null
          empresa_id: string
          id: string
          idioma_padrao: string
          logo_url: string | null
          nome_exibicao: string | null
          notificar_administradores: boolean | null
          orgao_externo_nome: string | null
          orgao_externo_url: string | null
          permitir_anonimas: boolean | null
          permitir_reuniao: boolean
          politica_privacidade: string | null
          prazo_acusacao_dias: number
          prazo_retorno_dias: number
          requerer_email: boolean | null
          retencao_meses: number
          texto_apresentacao: string | null
          texto_retaliacao: string | null
          token_publico: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          avisar_denunciante_por_email?: boolean
          cor_destaque?: string | null
          created_at?: string | null
          emails_notificacao?: string[] | null
          empresa_id?: string
          id?: string
          idioma_padrao?: string
          logo_url?: string | null
          nome_exibicao?: string | null
          notificar_administradores?: boolean | null
          orgao_externo_nome?: string | null
          orgao_externo_url?: string | null
          permitir_anonimas?: boolean | null
          permitir_reuniao?: boolean
          politica_privacidade?: string | null
          prazo_acusacao_dias?: number
          prazo_retorno_dias?: number
          requerer_email?: boolean | null
          retencao_meses?: number
          texto_apresentacao?: string | null
          texto_retaliacao?: string | null
          token_publico: string
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          avisar_denunciante_por_email?: boolean
          cor_destaque?: string | null
          created_at?: string | null
          emails_notificacao?: string[] | null
          empresa_id?: string
          id?: string
          idioma_padrao?: string
          logo_url?: string | null
          nome_exibicao?: string | null
          notificar_administradores?: boolean | null
          orgao_externo_nome?: string | null
          orgao_externo_url?: string | null
          permitir_anonimas?: boolean | null
          permitir_reuniao?: boolean
          politica_privacidade?: string | null
          prazo_acusacao_dias?: number
          prazo_retorno_dias?: number
          requerer_email?: boolean | null
          retencao_meses?: number
          texto_apresentacao?: string | null
          texto_retaliacao?: string | null
          token_publico?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_configuracoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: true
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_consultoria: {
        Row: {
          concedido_por: string | null
          created_at: string
          empresa_id: string
          id: string
          papel: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concedido_por?: string | null
          created_at?: string
          empresa_id: string
          id?: string
          papel?: string
          user_id: string
        }
        Update: {
          concedido_por?: string | null
          created_at?: string
          empresa_id?: string
          id?: string
          papel?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_consultoria_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_ficheiros_por_apagar: {
        Row: {
          apagado_em: string | null
          caminho: string
          empresa_id: string | null
          enfileirado_em: string
          id: string
          tentativas: number
          ultimo_erro: string | null
        }
        ComputedFields: never
        Insert: {
          apagado_em?: string | null
          caminho: string
          empresa_id?: string | null
          enfileirado_em?: string
          id?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Update: {
          apagado_em?: string | null
          caminho?: string
          empresa_id?: string | null
          enfileirado_em?: string
          id?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Relationships: []
      }
      denuncias_impedimentos: {
        Row: {
          created_at: string
          denuncia_id: string
          id: string
          motivo: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          denuncia_id: string
          id?: string
          motivo?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          denuncia_id?: string
          id?: string
          motivo?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_impedimentos_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_mensagens: {
        Row: {
          autor_id: string | null
          autor_tipo: string
          created_at: string
          denuncia_id: string
          empresa_id: string
          id: string
          lida_em: string | null
          mensagem: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          autor_tipo: string
          created_at?: string
          denuncia_id: string
          empresa_id: string
          id?: string
          lida_em?: string | null
          mensagem: string
        }
        Update: {
          autor_id?: string | null
          autor_tipo?: string
          created_at?: string
          denuncia_id?: string
          empresa_id?: string
          id?: string
          lida_em?: string | null
          mensagem?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_mensagens_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_mensagens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      denuncias_movimentacoes: {
        Row: {
          acao: string
          created_at: string | null
          denuncia_id: string
          id: string
          observacoes: string | null
          status_anterior: string | null
          status_novo: string | null
          usuario_id: string | null
          visibilidade: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string | null
          denuncia_id: string
          id?: string
          observacoes?: string | null
          status_anterior?: string | null
          status_novo?: string | null
          usuario_id?: string | null
          visibilidade?: string
        }
        Update: {
          acao?: string
          created_at?: string | null
          denuncia_id?: string
          id?: string
          observacoes?: string | null
          status_anterior?: string | null
          status_novo?: string | null
          usuario_id?: string | null
          visibilidade?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_movimentacoes_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_movimentacoes_usuario"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      denuncias_reunioes: {
        Row: {
          agendada_para: string | null
          ata: string | null
          ata_confirmada_em: string | null
          ata_partilhada_em: string | null
          atualizado_por: string | null
          consentimento_registo: boolean
          created_at: string
          criado_por: string | null
          denuncia_id: string
          empresa_id: string
          estado: string
          id: string
          local: string | null
          modalidade: string
          preferencia: string | null
          realizada_em: string | null
          resposta: string | null
          solicitada_em: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendada_para?: string | null
          ata?: string | null
          ata_confirmada_em?: string | null
          ata_partilhada_em?: string | null
          atualizado_por?: string | null
          consentimento_registo?: boolean
          created_at?: string
          criado_por?: string | null
          denuncia_id: string
          empresa_id: string
          estado?: string
          id?: string
          local?: string | null
          modalidade?: string
          preferencia?: string | null
          realizada_em?: string | null
          resposta?: string | null
          solicitada_em?: string
          updated_at?: string
        }
        Update: {
          agendada_para?: string | null
          ata?: string | null
          ata_confirmada_em?: string | null
          ata_partilhada_em?: string | null
          atualizado_por?: string | null
          consentimento_registo?: boolean
          created_at?: string
          criado_por?: string | null
          denuncia_id?: string
          empresa_id?: string
          estado?: string
          id?: string
          local?: string | null
          modalidade?: string
          preferencia?: string | null
          realizada_em?: string | null
          resposta?: string | null
          solicitada_em?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_reunioes_denuncia_id_fkey"
            columns: ["denuncia_id"]
            isOneToOne: false
            referencedRelation: "denuncias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "denuncias_reunioes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      docgen_conversations: {
        Row: {
          contexto: Json | null
          created_at: string
          empresa_id: string
          id: string
          mensagens: NonNullable<Json>
          status: string
          tipo_documento_identificado: string | null
          titulo: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contexto?: Json | null
          created_at?: string
          empresa_id: string
          id?: string
          mensagens?: NonNullable<Json>
          status?: string
          tipo_documento_identificado?: string | null
          titulo?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contexto?: Json | null
          created_at?: string
          empresa_id?: string
          id?: string
          mensagens?: NonNullable<Json>
          status?: string
          tipo_documento_identificado?: string | null
          titulo?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      docgen_feedback_implicit: {
        Row: {
          conversation_id: string
          created_at: string
          documento_salvo: boolean | null
          empresa_id: string
          id: string
          padroes_identificados: Json | null
          qualidade_estimada: number | null
          revisoes_necessarias: number | null
          tempo_geracao: number | null
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          documento_salvo?: boolean | null
          empresa_id: string
          id?: string
          padroes_identificados?: Json | null
          qualidade_estimada?: number | null
          revisoes_necessarias?: number | null
          tempo_geracao?: number | null
        }
        Update: {
          conversation_id?: string
          created_at?: string
          documento_salvo?: boolean | null
          empresa_id?: string
          id?: string
          padroes_identificados?: Json | null
          qualidade_estimada?: number | null
          revisoes_necessarias?: number | null
          tempo_geracao?: number | null
        }
        Relationships: []
      }
      docgen_generated_docs: {
        Row: {
          conteudo: NonNullable<Json>
          conversation_id: string
          created_at: string
          created_by: string | null
          documento_id: string | null
          empresa_id: string
          framework_vinculado: string | null
          id: string
          layout_id: string | null
          nome: string
          status: string
          template_id: string | null
          tipo_documento: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conteudo: NonNullable<Json>
          conversation_id: string
          created_at?: string
          created_by?: string | null
          documento_id?: string | null
          empresa_id: string
          framework_vinculado?: string | null
          id?: string
          layout_id?: string | null
          nome: string
          status?: string
          template_id?: string | null
          tipo_documento: string
          updated_at?: string
        }
        Update: {
          conteudo?: NonNullable<Json>
          conversation_id?: string
          created_at?: string
          created_by?: string | null
          documento_id?: string | null
          empresa_id?: string
          framework_vinculado?: string | null
          id?: string
          layout_id?: string | null
          nome?: string
          status?: string
          template_id?: string | null
          tipo_documento?: string
          updated_at?: string
        }
        Relationships: []
      }
      docgen_layouts: {
        Row: {
          classificacao_padrao: string | null
          cores: Json | null
          created_at: string
          created_by: string | null
          descricao: string | null
          empresa_id: string
          fontes: Json | null
          footer_config: NonNullable<Json>
          frequencia_revisao: string | null
          header_config: NonNullable<Json>
          id: string
          is_default: boolean | null
          logo_url: string | null
          nome: string
          responsaveis_padrao: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classificacao_padrao?: string | null
          cores?: Json | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id: string
          fontes?: Json | null
          footer_config?: NonNullable<Json>
          frequencia_revisao?: string | null
          header_config?: NonNullable<Json>
          id?: string
          is_default?: boolean | null
          logo_url?: string | null
          nome: string
          responsaveis_padrao?: Json | null
          updated_at?: string
        }
        Update: {
          classificacao_padrao?: string | null
          cores?: Json | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id?: string
          fontes?: Json | null
          footer_config?: NonNullable<Json>
          frequencia_revisao?: string | null
          header_config?: NonNullable<Json>
          id?: string
          is_default?: boolean | null
          logo_url?: string | null
          nome?: string
          responsaveis_padrao?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      docgen_learning_patterns: {
        Row: {
          contexto_aplicacao: Json | null
          created_at: string
          empresa_id: string
          id: string
          numero_usos: number | null
          pergunta_padrao: string
          taxa_sucesso: number | null
          tipo_documento: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contexto_aplicacao?: Json | null
          created_at?: string
          empresa_id: string
          id?: string
          numero_usos?: number | null
          pergunta_padrao: string
          taxa_sucesso?: number | null
          tipo_documento: string
          updated_at?: string
        }
        Update: {
          contexto_aplicacao?: Json | null
          created_at?: string
          empresa_id?: string
          id?: string
          numero_usos?: number | null
          pergunta_padrao?: string
          taxa_sucesso?: number | null
          tipo_documento?: string
          updated_at?: string
        }
        Relationships: []
      }
      docgen_templates: {
        Row: {
          campos_obrigatorios: Json | null
          conhecimento_especializado: Json | null
          created_at: string
          empresa_id: string
          estrutura: NonNullable<Json>
          frameworks_relacionados: string[] | null
          id: string
          is_system: boolean | null
          nome: string
          perguntas_sequenciais: Json | null
          secoes_obrigatorias: Json | null
          tipo_documento: string
          tooltips: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campos_obrigatorios?: Json | null
          conhecimento_especializado?: Json | null
          created_at?: string
          empresa_id: string
          estrutura: NonNullable<Json>
          frameworks_relacionados?: string[] | null
          id?: string
          is_system?: boolean | null
          nome: string
          perguntas_sequenciais?: Json | null
          secoes_obrigatorias?: Json | null
          tipo_documento: string
          tooltips?: Json | null
          updated_at?: string
        }
        Update: {
          campos_obrigatorios?: Json | null
          conhecimento_especializado?: Json | null
          created_at?: string
          empresa_id?: string
          estrutura?: NonNullable<Json>
          frameworks_relacionados?: string[] | null
          id?: string
          is_system?: boolean | null
          nome?: string
          perguntas_sequenciais?: Json | null
          secoes_obrigatorias?: Json | null
          tipo_documento?: string
          tooltips?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      documentos: {
        Row: {
          aprovado_por: string | null
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          arquivo_url_externa: string | null
          categoria_id: string | null
          classificacao: string | null
          created_at: string
          created_by: string | null
          data_aprovacao: string | null
          data_vencimento: string | null
          descricao: string | null
          empresa_id: string
          id: string
          is_current_version: boolean | null
          nome: string
          requer_aprovacao: boolean | null
          responsavel_id: string | null
          status: string | null
          tags: string[] | null
          tipo: string
          updated_at: string
          versao: number | null
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          arquivo_url_externa?: string | null
          categoria_id?: string | null
          classificacao?: string | null
          created_at?: string
          created_by?: string | null
          data_aprovacao?: string | null
          data_vencimento?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          is_current_version?: boolean | null
          nome: string
          requer_aprovacao?: boolean | null
          responsavel_id?: string | null
          status?: string | null
          tags?: string[] | null
          tipo?: string
          updated_at?: string
          versao?: number | null
        }
        Update: {
          aprovado_por?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          arquivo_url_externa?: string | null
          categoria_id?: string | null
          classificacao?: string | null
          created_at?: string
          created_by?: string | null
          data_aprovacao?: string | null
          data_vencimento?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          is_current_version?: boolean | null
          nome?: string
          requer_aprovacao?: boolean | null
          responsavel_id?: string | null
          status?: string | null
          tags?: string[] | null
          tipo?: string
          updated_at?: string
          versao?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "documentos_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      documentos_aprovacoes: {
        Row: {
          aprovador_id: string
          comentarios: string | null
          created_at: string
          data_aprovacao: string | null
          data_solicitacao: string | null
          documento_id: string
          id: string
          notificacao_enviada: boolean | null
          solicitado_por: string | null
          status: string
          tipo_acao: string | null
        }
        ComputedFields: never
        Insert: {
          aprovador_id: string
          comentarios?: string | null
          created_at?: string
          data_aprovacao?: string | null
          data_solicitacao?: string | null
          documento_id: string
          id?: string
          notificacao_enviada?: boolean | null
          solicitado_por?: string | null
          status?: string
          tipo_acao?: string | null
        }
        Update: {
          aprovador_id?: string
          comentarios?: string | null
          created_at?: string
          data_aprovacao?: string | null
          data_solicitacao?: string | null
          documento_id?: string
          id?: string
          notificacao_enviada?: boolean | null
          solicitado_por?: string | null
          status?: string
          tipo_acao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documentos_aprovacoes_aprovador_id_fkey"
            columns: ["aprovador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "documentos_aprovacoes_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_aprovacoes_solicitado_por_profiles_fkey"
            columns: ["solicitado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      documentos_categorias: {
        Row: {
          cor: string | null
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      documentos_comentarios: {
        Row: {
          comentario: string
          created_at: string
          documento_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario: string
          created_at?: string
          documento_id: string
          id?: string
          user_id: string
        }
        Update: {
          comentario?: string
          created_at?: string
          documento_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      documentos_historico: {
        Row: {
          aprovado_por: string | null
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          created_at: string | null
          created_by: string | null
          data_aprovacao: string | null
          data_vencimento: string | null
          documento_id: string
          id: string
          observacoes: string | null
          status: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string | null
          created_by?: string | null
          data_aprovacao?: string | null
          data_vencimento?: string | null
          documento_id: string
          id?: string
          observacoes?: string | null
          status: string
          versao: number
        }
        Update: {
          aprovado_por?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string | null
          created_by?: string | null
          data_aprovacao?: string | null
          data_vencimento?: string | null
          documento_id?: string
          id?: string
          observacoes?: string | null
          status?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "documentos_historico_aprovado_por_profiles_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "documentos_historico_created_by_profiles_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "documentos_historico_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_vinculacoes: {
        Row: {
          created_at: string
          documento_id: string
          id: string
          modulo: string
          observacoes: string | null
          tipo_vinculacao: string | null
          vinculo_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          documento_id: string
          id?: string
          modulo: string
          observacoes?: string | null
          tipo_vinculacao?: string | null
          vinculo_id: string
        }
        Update: {
          created_at?: string
          documento_id?: string
          id?: string
          modulo?: string
          observacoes?: string | null
          tipo_vinculacao?: string | null
          vinculo_id?: string
        }
        Relationships: []
      }
      due_diligence_assessments: {
        Row: {
          created_at: string
          created_by: string | null
          data_conclusao: string | null
          data_envio: string | null
          data_expiracao: string | null
          data_inicio: string | null
          empresa_id: string
          fornecedor_email: string
          fornecedor_id: string | null
          fornecedor_nome: string
          ia_avaliado_em: string | null
          ia_iniciado_em: string | null
          ia_nivel_risco: string | null
          ia_parecer: Json | null
          ia_status: string | null
          id: string
          link_token: string
          observacoes: string | null
          score_final: number | null
          status: string
          template_id: string
          ultimo_lembrete_enviado: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_envio?: string | null
          data_expiracao?: string | null
          data_inicio?: string | null
          empresa_id: string
          fornecedor_email: string
          fornecedor_id?: string | null
          fornecedor_nome: string
          ia_avaliado_em?: string | null
          ia_iniciado_em?: string | null
          ia_nivel_risco?: string | null
          ia_parecer?: Json | null
          ia_status?: string | null
          id?: string
          link_token: string
          observacoes?: string | null
          score_final?: number | null
          status?: string
          template_id: string
          ultimo_lembrete_enviado?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_envio?: string | null
          data_expiracao?: string | null
          data_inicio?: string | null
          empresa_id?: string
          fornecedor_email?: string
          fornecedor_id?: string | null
          fornecedor_nome?: string
          ia_avaliado_em?: string | null
          ia_iniciado_em?: string | null
          ia_nivel_risco?: string | null
          ia_parecer?: Json | null
          ia_status?: string | null
          id?: string
          link_token?: string
          observacoes?: string | null
          score_final?: number | null
          status?: string
          template_id?: string
          ultimo_lembrete_enviado?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "due_diligence_assessments_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "due_diligence_assessments_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "due_diligence_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      due_diligence_integration_logs: {
        Row: {
          assessment_id: string
          empresa_id: string
          erro_mensagem: string | null
          executed_at: string
          id: string
          integration_id: string
          resultado: Json | null
          status: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          empresa_id: string
          erro_mensagem?: string | null
          executed_at?: string
          id?: string
          integration_id: string
          resultado?: Json | null
          status?: string
        }
        Update: {
          assessment_id?: string
          empresa_id?: string
          erro_mensagem?: string | null
          executed_at?: string
          id?: string
          integration_id?: string
          resultado?: Json | null
          status?: string
        }
        Relationships: []
      }
      due_diligence_integrations: {
        Row: {
          acao: string
          ativo: boolean | null
          condicao: string
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          parametros_acao: Json | null
          tipo_integracao: string
          updated_at: string
          valor_condicao: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          ativo?: boolean | null
          condicao: string
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          parametros_acao?: Json | null
          tipo_integracao: string
          updated_at?: string
          valor_condicao: string
        }
        Update: {
          acao?: string
          ativo?: boolean | null
          condicao?: string
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          parametros_acao?: Json | null
          tipo_integracao?: string
          updated_at?: string
          valor_condicao?: string
        }
        Relationships: []
      }
      due_diligence_questions: {
        Row: {
          configuracoes: Json | null
          created_at: string
          descricao: string | null
          id: string
          obrigatoria: boolean
          opcoes: Json | null
          ordem: number
          peso: number | null
          secao: string | null
          template_id: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          configuracoes?: Json | null
          created_at?: string
          descricao?: string | null
          id?: string
          obrigatoria?: boolean
          opcoes?: Json | null
          ordem?: number
          peso?: number | null
          secao?: string | null
          template_id: string
          tipo: string
          titulo: string
        }
        Update: {
          configuracoes?: Json | null
          created_at?: string
          descricao?: string | null
          id?: string
          obrigatoria?: boolean
          opcoes?: Json | null
          ordem?: number
          peso?: number | null
          secao?: string | null
          template_id?: string
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "due_diligence_questions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "due_diligence_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      due_diligence_responses: {
        Row: {
          arquivo_url: string | null
          assessment_id: string
          created_at: string
          evidencia: string | null
          id: string
          justificativa: string | null
          pontuacao: number | null
          question_id: string
          resposta: string | null
          resposta_arquivo_nome: string | null
          resposta_arquivo_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_url?: string | null
          assessment_id: string
          created_at?: string
          evidencia?: string | null
          id?: string
          justificativa?: string | null
          pontuacao?: number | null
          question_id: string
          resposta?: string | null
          resposta_arquivo_nome?: string | null
          resposta_arquivo_url?: string | null
          updated_at?: string
        }
        Update: {
          arquivo_url?: string | null
          assessment_id?: string
          created_at?: string
          evidencia?: string | null
          id?: string
          justificativa?: string | null
          pontuacao?: number | null
          question_id?: string
          resposta?: string | null
          resposta_arquivo_nome?: string | null
          resposta_arquivo_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "due_diligence_responses_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "due_diligence_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "due_diligence_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "due_diligence_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      due_diligence_scores: {
        Row: {
          assessment_id: string
          classificacao: string | null
          created_at: string
          id: string
          observacoes_ia: string | null
          score_breakdown: NonNullable<Json>
          score_total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          classificacao?: string | null
          created_at?: string
          id?: string
          observacoes_ia?: string | null
          score_breakdown?: NonNullable<Json>
          score_total?: number
          updated_at?: string
        }
        Update: {
          assessment_id?: string
          classificacao?: string | null
          created_at?: string
          id?: string
          observacoes_ia?: string | null
          score_breakdown?: NonNullable<Json>
          score_total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "due_diligence_scores_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: true
            referencedRelation: "due_diligence_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      due_diligence_templates: {
        Row: {
          ativo: boolean
          categoria: string
          created_at: string
          created_by: string | null
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          padrao: boolean | null
          updated_at: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          padrao?: boolean | null
          updated_at?: string
          versao?: number
        }
        Update: {
          ativo?: boolean
          categoria?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          padrao?: boolean | null
          updated_at?: string
          versao?: number
        }
        Relationships: []
      }
      email_acao_tokens: {
        Row: {
          acao_usada: string | null
          created_at: string
          empresa_id: string
          expires_at: string
          plano_id: string
          token: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao_usada?: string | null
          created_at?: string
          empresa_id: string
          expires_at?: string
          plano_id: string
          token?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          acao_usada?: string | null
          created_at?: string
          empresa_id?: string
          expires_at?: string
          plano_id?: string
          token?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_campanha_logs: {
        Row: {
          accepted_at: string | null
          bounced_at: string | null
          campanha_id: string
          complained_at: string | null
          created_at: string
          delivered_at: string | null
          email: string
          erro: string | null
          id: string
          idempotency_key: string | null
          provider_id: string | null
          recipient_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          bounced_at?: string | null
          campanha_id: string
          complained_at?: string | null
          created_at?: string
          delivered_at?: string | null
          email: string
          erro?: string | null
          id?: string
          idempotency_key?: string | null
          provider_id?: string | null
          recipient_id?: string | null
          status: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          bounced_at?: string | null
          campanha_id?: string
          complained_at?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string
          erro?: string | null
          id?: string
          idempotency_key?: string | null
          provider_id?: string | null
          recipient_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_campanha_logs_campanha_id_fkey"
            columns: ["campanha_id"]
            isOneToOne: false
            referencedRelation: "email_campanhas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campanha_logs_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      email_campanhas: {
        Row: {
          assunto: string
          conteudo_html: string
          created_at: string
          criado_por: string
          enviado_em: string | null
          erro: string | null
          id: string
          imagem_url: string | null
          status: string
          total_destinatarios: number
          total_entregues: number
          total_enviados: number
          total_falhados: number
          total_reclamacoes: number
          total_rejeitados: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assunto: string
          conteudo_html?: string
          created_at?: string
          criado_por: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          imagem_url?: string | null
          status?: string
          total_destinatarios?: number
          total_entregues?: number
          total_enviados?: number
          total_falhados?: number
          total_reclamacoes?: number
          total_rejeitados?: number
          updated_at?: string
        }
        Update: {
          assunto?: string
          conteudo_html?: string
          created_at?: string
          criado_por?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          imagem_url?: string | null
          status?: string
          total_destinatarios?: number
          total_entregues?: number
          total_enviados?: number
          total_falhados?: number
          total_reclamacoes?: number
          total_rejeitados?: number
          updated_at?: string
        }
        Relationships: []
      }
      empresa_ai_context_cache: {
        Row: {
          empresa_id: string
          expires_at: string
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          empresa_id: string
          expires_at?: string
          summary: string
          updated_at?: string
        }
        Update: {
          empresa_id?: string
          expires_at?: string
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "empresa_ai_context_cache_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: true
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresa_reminder_settings: {
        Row: {
          created_at: string
          due_diligence_expiracao_ativo: boolean
          due_diligence_expiracao_dias: number
          empresa_id: string
          id: string
          max_reminders: number
          reminder_intervals: number[]
          reminders_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_diligence_expiracao_ativo?: boolean
          due_diligence_expiracao_dias?: number
          empresa_id: string
          id?: string
          max_reminders?: number
          reminder_intervals?: number[]
          reminders_enabled?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          due_diligence_expiracao_ativo?: boolean
          due_diligence_expiracao_dias?: number
          empresa_id?: string
          id?: string
          max_reminders?: number
          reminder_intervals?: number[]
          reminders_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      empresas: {
        Row: {
          agente_tratamento_pequeno_porte: boolean
          ativo: boolean
          cnpj: string | null
          contato: string | null
          created_at: string
          creditos_consumidos: number | null
          data_alvo_certificacao: string | null
          data_fim_assinatura: string | null
          data_inicio_assinatura: string | null
          data_inicio_ciclo: string | null
          data_inicio_trial: string | null
          id: string
          jurisdicao: string | null
          logo_url: string | null
          moeda: string
          nome: string
          objetivo_compliance: string | null
          plano_id: string | null
          plano_restringe_modulos: boolean
          porte_empresa: string | null
          setor_atuacao: string | null
          slug: string | null
          status_licenca: string | null
          updated_at: string
          consultoria_id: string | null
          espaco_arquivado_em: string | null
          limite_espacos_cliente: number
        }
        ComputedFields: never
        Insert: {
          agente_tratamento_pequeno_porte?: boolean
          ativo?: boolean
          cnpj?: string | null
          contato?: string | null
          created_at?: string
          creditos_consumidos?: number | null
          data_alvo_certificacao?: string | null
          data_fim_assinatura?: string | null
          data_inicio_assinatura?: string | null
          data_inicio_ciclo?: string | null
          data_inicio_trial?: string | null
          id?: string
          jurisdicao?: string | null
          logo_url?: string | null
          moeda?: string
          nome: string
          objetivo_compliance?: string | null
          plano_id?: string | null
          plano_restringe_modulos?: boolean
          porte_empresa?: string | null
          setor_atuacao?: string | null
          slug?: string | null
          status_licenca?: string | null
          updated_at?: string
          consultoria_id?: string | null
          espaco_arquivado_em?: string | null
          limite_espacos_cliente?: number
        }
        Update: {
          agente_tratamento_pequeno_porte?: boolean
          ativo?: boolean
          cnpj?: string | null
          contato?: string | null
          created_at?: string
          creditos_consumidos?: number | null
          data_alvo_certificacao?: string | null
          data_fim_assinatura?: string | null
          data_inicio_assinatura?: string | null
          data_inicio_ciclo?: string | null
          data_inicio_trial?: string | null
          id?: string
          jurisdicao?: string | null
          logo_url?: string | null
          moeda?: string
          nome?: string
          objetivo_compliance?: string | null
          plano_id?: string | null
          plano_restringe_modulos?: boolean
          porte_empresa?: string | null
          setor_atuacao?: string | null
          slug?: string | null
          status_licenca?: string | null
          updated_at?: string
          consultoria_id?: string | null
          espaco_arquivado_em?: string | null
          limite_espacos_cliente?: number
        }
        Relationships: [
          {
            foreignKeyName: "empresas_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_analysis_jobs: {
        Row: {
          attempt: number
          attempt_window_started_at: string
          attempts_in_window: number
          cache_key: string
          checkpoint: Json | null
          created_at: string
          empresa_id: string
          error_code: string | null
          id: string
          lease_until: string
          reader_version: string
          requested_by: string
          requirement_id: string
          result: Json | null
          source_hash: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt?: number
          attempt_window_started_at?: string
          attempts_in_window?: number
          cache_key: string
          checkpoint?: Json | null
          created_at?: string
          empresa_id: string
          error_code?: string | null
          id?: string
          lease_until?: string
          reader_version: string
          requested_by: string
          requirement_id: string
          result?: Json | null
          source_hash: string
          status: string
          updated_at?: string
        }
        Update: {
          attempt?: number
          attempt_window_started_at?: string
          attempts_in_window?: number
          cache_key?: string
          checkpoint?: Json | null
          created_at?: string
          empresa_id?: string
          error_code?: string | null
          id?: string
          lease_until?: string
          reader_version?: string
          requested_by?: string
          requirement_id?: string
          result?: Json | null
          source_hash?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_analysis_jobs_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_analysis_jobs_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_library: {
        Row: {
          arquivo_hash: string | null
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          bucket: string
          created_at: string
          created_by: string | null
          descricao: string | null
          documento_id: string | null
          empresa_id: string
          id: string
          link_externo: string | null
          nome: string
          origem_evaluation_id: string | null
          periodicidade_meses: number | null
          tags: string[] | null
          updated_at: string
          valido_ate: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_hash?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          bucket?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          documento_id?: string | null
          empresa_id: string
          id?: string
          link_externo?: string | null
          nome: string
          origem_evaluation_id?: string | null
          periodicidade_meses?: number | null
          tags?: string[] | null
          updated_at?: string
          valido_ate?: string | null
        }
        Update: {
          arquivo_hash?: string | null
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          bucket?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          documento_id?: string | null
          empresa_id?: string
          id?: string
          link_externo?: string | null
          nome?: string
          origem_evaluation_id?: string | null
          periodicidade_meses?: number | null
          tags?: string[] | null
          updated_at?: string
          valido_ate?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_library_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_library_origem_evaluation_id_fkey"
            columns: ["origem_evaluation_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_evaluations"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_library_links: {
        Row: {
          aceito_em: string | null
          aceito_por: string | null
          created_at: string
          created_by: string | null
          empresa_id: string
          evaluation_id: string | null
          evidence_id: string
          framework_id: string | null
          ia_justificativa: string | null
          ia_score: number | null
          id: string
          modulo: string | null
          registro_id: string | null
          requirement_id: string | null
          updated_at: string
          vinculo_tipo: string
        }
        ComputedFields: never
        Insert: {
          aceito_em?: string | null
          aceito_por?: string | null
          created_at?: string
          created_by?: string | null
          empresa_id: string
          evaluation_id?: string | null
          evidence_id: string
          framework_id?: string | null
          ia_justificativa?: string | null
          ia_score?: number | null
          id?: string
          modulo?: string | null
          registro_id?: string | null
          requirement_id?: string | null
          updated_at?: string
          vinculo_tipo?: string
        }
        Update: {
          aceito_em?: string | null
          aceito_por?: string | null
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          evaluation_id?: string | null
          evidence_id?: string
          framework_id?: string | null
          ia_justificativa?: string | null
          ia_score?: number | null
          id?: string
          modulo?: string | null
          registro_id?: string | null
          requirement_id?: string | null
          updated_at?: string
          vinculo_tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_library_links_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_evaluations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_library_links_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_library"
            referencedColumns: ["id"]
          },
        ]
      }
      fornecedores: {
        Row: {
          avaliacao_risco: string | null
          categoria: string | null
          cnpj: string | null
          contato_responsavel: string | null
          created_at: string
          dados_receita: Json | null
          data_cadastro: string | null
          email: string | null
          empresa_id: string
          endereco: string | null
          id: string
          nome: string
          observacoes: string | null
          receita_consultada_em: string | null
          receita_situacao: string | null
          status: string
          telefone: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avaliacao_risco?: string | null
          categoria?: string | null
          cnpj?: string | null
          contato_responsavel?: string | null
          created_at?: string
          dados_receita?: Json | null
          data_cadastro?: string | null
          email?: string | null
          empresa_id: string
          endereco?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          receita_consultada_em?: string | null
          receita_situacao?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          updated_at?: string
        }
        Update: {
          avaliacao_risco?: string | null
          categoria?: string | null
          cnpj?: string | null
          contato_responsavel?: string | null
          created_at?: string
          dados_receita?: Json | null
          data_cadastro?: string | null
          email?: string | null
          empresa_id?: string
          endereco?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          receita_consultada_em?: string | null
          receita_situacao?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      gap_analysis_adherence_assessments: {
        Row: {
          analise_detalhada: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          documento_id: string | null
          documento_nome: string | null
          documento_tipo: string | null
          empresa_id: string
          framework_id: string
          framework_nome: string | null
          framework_versao: string | null
          gaps_identificados: Json | null
          id: string
          metadados_analise: Json | null
          nome_analise: string
          percentual_conformidade: number | null
          pontos_fortes: Json | null
          pontos_melhoria: Json | null
          recomendacoes: Json | null
          resultado_geral: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analise_detalhada?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          documento_id?: string | null
          documento_nome?: string | null
          documento_tipo?: string | null
          empresa_id: string
          framework_id: string
          framework_nome?: string | null
          framework_versao?: string | null
          gaps_identificados?: Json | null
          id?: string
          metadados_analise?: Json | null
          nome_analise: string
          percentual_conformidade?: number | null
          pontos_fortes?: Json | null
          pontos_melhoria?: Json | null
          recomendacoes?: Json | null
          resultado_geral?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          analise_detalhada?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          documento_id?: string | null
          documento_nome?: string | null
          documento_tipo?: string | null
          empresa_id?: string
          framework_id?: string
          framework_nome?: string | null
          framework_versao?: string | null
          gaps_identificados?: Json | null
          id?: string
          metadados_analise?: Json | null
          nome_analise?: string
          percentual_conformidade?: number | null
          pontos_fortes?: Json | null
          pontos_melhoria?: Json | null
          recomendacoes?: Json | null
          resultado_geral?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_adherence_assessments_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_adherence_assessments_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_adherence_assessments_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_adherence_details: {
        Row: {
          assessment_id: string
          created_at: string
          evidencias_encontradas: string | null
          gaps_especificos: string | null
          id: string
          justificativa_relevancia: string | null
          observacoes_ia: string | null
          requirement_id: string
          requisito_codigo: string | null
          requisito_titulo: string | null
          score_conformidade: number | null
          status_aderencia: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          evidencias_encontradas?: string | null
          gaps_especificos?: string | null
          id?: string
          justificativa_relevancia?: string | null
          observacoes_ia?: string | null
          requirement_id: string
          requisito_codigo?: string | null
          requisito_titulo?: string | null
          score_conformidade?: number | null
          status_aderencia: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          evidencias_encontradas?: string | null
          gaps_especificos?: string | null
          id?: string
          justificativa_relevancia?: string | null
          observacoes_ia?: string | null
          requirement_id?: string
          requisito_codigo?: string | null
          requisito_titulo?: string | null
          score_conformidade?: number | null
          status_aderencia?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_adherence_details_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_adherence_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_adherence_details_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_assessments: {
        Row: {
          created_at: string
          created_by: string | null
          data_conclusao: string | null
          data_inicio: string | null
          data_prevista_conclusao: string | null
          descricao: string | null
          empresa_id: string
          framework_id: string
          id: string
          nome: string
          percentual_conclusao: number | null
          responsavel_geral: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          data_prevista_conclusao?: string | null
          descricao?: string | null
          empresa_id: string
          framework_id: string
          id?: string
          nome: string
          percentual_conclusao?: number | null
          responsavel_geral?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          data_prevista_conclusao?: string | null
          descricao?: string | null
          empresa_id?: string
          framework_id?: string
          id?: string
          nome?: string
          percentual_conclusao?: number | null
          responsavel_geral?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_assessments_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_assignments: {
        Row: {
          assessment_id: string
          assigned_by: string
          assigned_to: string
          created_at: string
          data_conclusao: string | null
          id: string
          instrucoes: string | null
          notificado_em: string | null
          observacoes_conclusao: string | null
          prazo: string | null
          requirement_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          assigned_by: string
          assigned_to: string
          created_at?: string
          data_conclusao?: string | null
          id?: string
          instrucoes?: string | null
          notificado_em?: string | null
          observacoes_conclusao?: string | null
          prazo?: string | null
          requirement_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          assessment_id?: string
          assigned_by?: string
          assigned_to?: string
          created_at?: string
          data_conclusao?: string | null
          id?: string
          instrucoes?: string | null
          notificado_em?: string | null
          observacoes_conclusao?: string | null
          prazo?: string | null
          requirement_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_assignments_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_assignments_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_audit_log: {
        Row: {
          campo_alterado: string
          created_at: string
          empresa_id: string
          evaluation_id: string
          framework_id: string
          id: string
          requirement_id: string
          user_id: string | null
          valor_anterior: string | null
          valor_novo: string | null
        }
        ComputedFields: never
        Insert: {
          campo_alterado: string
          created_at?: string
          empresa_id: string
          evaluation_id: string
          framework_id: string
          id?: string
          requirement_id: string
          user_id?: string | null
          valor_anterior?: string | null
          valor_novo?: string | null
        }
        Update: {
          campo_alterado?: string
          created_at?: string
          empresa_id?: string
          evaluation_id?: string
          framework_id?: string
          id?: string
          requirement_id?: string
          user_id?: string | null
          valor_anterior?: string | null
          valor_novo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_audit_log_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_evaluations: {
        Row: {
          action_preview: string | null
          assessment_id: string | null
          conformity_status: string | null
          created_at: string
          created_by: string | null
          data_avaliacao: string | null
          diagnostic_answers: Json | null
          empresa_id: string
          evidence_files: Json | null
          evidence_implemented: string | null
          evidence_status: string | null
          framework_id: string | null
          id: string
          observacoes: string | null
          plano_acao: string | null
          plano_acao_id: string | null
          pontuacao: number | null
          prazo_implementacao: string | null
          requirement_id: string
          responsavel_avaliacao: string | null
          responsible_area: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_preview?: string | null
          assessment_id?: string | null
          conformity_status?: string | null
          created_at?: string
          created_by?: string | null
          data_avaliacao?: string | null
          diagnostic_answers?: Json | null
          empresa_id?: string
          evidence_files?: Json | null
          evidence_implemented?: string | null
          evidence_status?: string | null
          framework_id?: string | null
          id?: string
          observacoes?: string | null
          plano_acao?: string | null
          plano_acao_id?: string | null
          pontuacao?: number | null
          prazo_implementacao?: string | null
          requirement_id: string
          responsavel_avaliacao?: string | null
          responsible_area?: string | null
          updated_at?: string
        }
        Update: {
          action_preview?: string | null
          assessment_id?: string | null
          conformity_status?: string | null
          created_at?: string
          created_by?: string | null
          data_avaliacao?: string | null
          diagnostic_answers?: Json | null
          empresa_id?: string
          evidence_files?: Json | null
          evidence_implemented?: string | null
          evidence_status?: string | null
          framework_id?: string | null
          id?: string
          observacoes?: string | null
          plano_acao?: string | null
          plano_acao_id?: string | null
          pontuacao?: number | null
          prazo_implementacao?: string | null
          requirement_id?: string
          responsavel_avaliacao?: string | null
          responsible_area?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_evaluations_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_evaluations_plano_acao_id_fkey"
            columns: ["plano_acao_id"]
            isOneToOne: false
            referencedRelation: "planos_acao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_evaluations_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_evidences: {
        Row: {
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          evaluation_id: string
          id: string
          link_externo: string | null
          nome: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          evaluation_id: string
          id?: string
          link_externo?: string | null
          nome: string
          tipo?: string
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          evaluation_id?: string
          id?: string
          link_externo?: string | null
          nome?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_evidences_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_evaluations"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_framework_owners: {
        Row: {
          atribuido_por: string | null
          created_at: string
          empresa_id: string
          framework_id: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atribuido_por?: string | null
          created_at?: string
          empresa_id: string
          framework_id: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          atribuido_por?: string | null
          created_at?: string
          empresa_id?: string
          framework_id?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_framework_owners_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_framework_owners_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_frameworks: {
        Row: {
          assessment_scope: string
          created_at: string
          created_by: string | null
          descricao: string | null
          descricao_en: string | null
          empresa_id: string | null
          id: string
          is_template: boolean | null
          nome: string
          nome_en: string | null
          rollout_status: string
          tipo: string
          tipo_framework: string | null
          updated_at: string
          versao: string | null
        }
        ComputedFields: never
        Insert: {
          assessment_scope?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          descricao_en?: string | null
          empresa_id?: string | null
          id?: string
          is_template?: boolean | null
          nome: string
          nome_en?: string | null
          rollout_status?: string
          tipo?: string
          tipo_framework?: string | null
          updated_at?: string
          versao?: string | null
        }
        Update: {
          assessment_scope?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          descricao_en?: string | null
          empresa_id?: string | null
          id?: string
          is_template?: boolean | null
          nome?: string
          nome_en?: string | null
          rollout_status?: string
          tipo?: string
          tipo_framework?: string | null
          updated_at?: string
          versao?: string | null
        }
        Relationships: []
      }
      gap_analysis_marcos: {
        Row: {
          concluido_em: string | null
          created_at: string
          created_by: string | null
          data_alvo: string
          empresa_id: string
          framework_id: string
          id: string
          rotulo: string
          score_alvo: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          created_at?: string
          created_by?: string | null
          data_alvo: string
          empresa_id: string
          framework_id: string
          id?: string
          rotulo: string
          score_alvo: number
          updated_at?: string
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          created_by?: string | null
          data_alvo?: string
          empresa_id?: string
          framework_id?: string
          id?: string
          rotulo?: string
          score_alvo?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_marcos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_marcos_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_requirement_crosswalk: {
        Row: {
          created_at: string
          id: string
          observacao: string | null
          relacao: string
          requisito_a: string
          requisito_b: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          observacao?: string | null
          relacao?: string
          requisito_a: string
          requisito_b: string
        }
        Update: {
          created_at?: string
          id?: string
          observacao?: string | null
          relacao?: string
          requisito_a?: string
          requisito_b?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_requirement_crosswalk_requisito_a_fkey"
            columns: ["requisito_a"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_requirement_crosswalk_requisito_b_fkey"
            columns: ["requisito_b"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_requirements: {
        Row: {
          area_responsavel: string | null
          categoria: string | null
          categoria_en: string | null
          codigo: string | null
          created_at: string
          descricao: string | null
          descricao_en: string | null
          exemplos_evidencias: string | null
          exemplos_evidencias_en: string | null
          framework_id: string
          id: string
          obrigatorio: boolean | null
          ordem: number | null
          orientacao_implementacao: string | null
          orientacao_implementacao_en: string | null
          perguntas_diagnostico: string | null
          perguntas_diagnostico_en: string | null
          peso: number | null
          titulo: string
          titulo_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_responsavel?: string | null
          categoria?: string | null
          categoria_en?: string | null
          codigo?: string | null
          created_at?: string
          descricao?: string | null
          descricao_en?: string | null
          exemplos_evidencias?: string | null
          exemplos_evidencias_en?: string | null
          framework_id: string
          id?: string
          obrigatorio?: boolean | null
          ordem?: number | null
          orientacao_implementacao?: string | null
          orientacao_implementacao_en?: string | null
          perguntas_diagnostico?: string | null
          perguntas_diagnostico_en?: string | null
          peso?: number | null
          titulo: string
          titulo_en?: string | null
          updated_at?: string
        }
        Update: {
          area_responsavel?: string | null
          categoria?: string | null
          categoria_en?: string | null
          codigo?: string | null
          created_at?: string
          descricao?: string | null
          descricao_en?: string | null
          exemplos_evidencias?: string | null
          exemplos_evidencias_en?: string | null
          framework_id?: string
          id?: string
          obrigatorio?: boolean | null
          ordem?: number | null
          orientacao_implementacao?: string | null
          orientacao_implementacao_en?: string | null
          perguntas_diagnostico?: string | null
          perguntas_diagnostico_en?: string | null
          peso?: number | null
          titulo?: string
          titulo_en?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_requirements_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_score_history: {
        Row: {
          created_at: string | null
          empresa_id: string
          evaluated_requirements: number
          framework_id: string
          id: string
          recorded_at: string | null
          score: number
          total_requirements: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          empresa_id: string
          evaluated_requirements: number
          framework_id: string
          id?: string
          recorded_at?: string | null
          score: number
          total_requirements: number
        }
        Update: {
          created_at?: string | null
          empresa_id?: string
          evaluated_requirements?: number
          framework_id?: string
          id?: string
          recorded_at?: string | null
          score?: number
          total_requirements?: number
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_score_history_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_score_history_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_analysis_soa: {
        Row: {
          aplicavel: boolean
          created_at: string
          empresa_id: string
          framework_id: string
          id: string
          justificativa: string | null
          requirement_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aplicavel?: boolean
          created_at?: string
          empresa_id: string
          framework_id: string
          id?: string
          justificativa?: string | null
          requirement_id: string
          updated_at?: string
        }
        Update: {
          aplicavel?: boolean
          created_at?: string
          empresa_id?: string
          framework_id?: string
          id?: string
          justificativa?: string | null
          requirement_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_analysis_soa_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_soa_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_analysis_soa_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_evaluation_risks: {
        Row: {
          created_at: string | null
          evaluation_id: string
          id: string
          risco_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          evaluation_id: string
          id?: string
          risco_id: string
        }
        Update: {
          created_at?: string | null
          evaluation_id?: string
          id?: string
          risco_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_evaluation_risks_evaluation_id_fkey"
            columns: ["evaluation_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_evaluations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_evaluation_risks_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      gap_evidencia_itens: {
        Row: {
          created_at: string
          empresa_id: string
          ia_assinatura: string | null
          ia_em: string | null
          ia_fonte: string | null
          ia_motivo: string | null
          ia_status: string | null
          ia_trecho: string | null
          id: string
          item_index: number
          item_texto: string
          marcado: boolean
          marcado_por: string | null
          nota: string | null
          prova_nome: string | null
          requirement_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          ia_assinatura?: string | null
          ia_em?: string | null
          ia_fonte?: string | null
          ia_motivo?: string | null
          ia_status?: string | null
          ia_trecho?: string | null
          id?: string
          item_index: number
          item_texto: string
          marcado?: boolean
          marcado_por?: string | null
          nota?: string | null
          prova_nome?: string | null
          requirement_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          ia_assinatura?: string | null
          ia_em?: string | null
          ia_fonte?: string | null
          ia_motivo?: string | null
          ia_status?: string | null
          ia_trecho?: string | null
          id?: string
          item_index?: number
          item_texto?: string
          marcado?: boolean
          marcado_por?: string | null
          nota?: string | null
          prova_nome?: string | null
          requirement_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gap_evidencia_itens_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gap_evidencia_itens_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_uso_modelos: {
        Row: {
          created_at: string
          duracao_ms: number | null
          empresa_id: string | null
          funcionalidade: string
          id: string
          modelo: string
          reserva: boolean
          status_http: number | null
          sucesso: boolean
          tokens_entrada: number | null
          tokens_saida: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duracao_ms?: number | null
          empresa_id?: string | null
          funcionalidade?: string
          id?: string
          modelo: string
          reserva?: boolean
          status_http?: number | null
          sucesso?: boolean
          tokens_entrada?: number | null
          tokens_saida?: number | null
        }
        Update: {
          created_at?: string
          duracao_ms?: number | null
          empresa_id?: string | null
          funcionalidade?: string
          id?: string
          modelo?: string
          reserva?: boolean
          status_http?: number | null
          sucesso?: boolean
          tokens_entrada?: number | null
          tokens_saida?: number | null
        }
        Relationships: []
      }
      implementacao_programas: {
        Row: {
          created_at: string
          created_by: string | null
          data_alvo: string | null
          descricao: string | null
          empresa_id: string
          framework_id: string | null
          id: string
          nome: string
          orcamento_total: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_alvo?: string | null
          descricao?: string | null
          empresa_id: string
          framework_id?: string | null
          id?: string
          nome: string
          orcamento_total?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_alvo?: string | null
          descricao?: string | null
          empresa_id?: string
          framework_id?: string | null
          id?: string
          nome?: string
          orcamento_total?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "implementacao_programas_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      incidentes: {
        Row: {
          ativos_afetados: string[] | null
          categoria: string | null
          created_at: string
          created_by: string | null
          criticidade: string
          dados_afetados: string | null
          data_deteccao: string
          data_ocorrencia: string | null
          data_resolucao: string | null
          descricao: string | null
          empresa_id: string
          id: string
          impacto_estimado: string | null
          origem_deteccao: string | null
          responsavel_deteccao: string | null
          responsavel_tratamento: string | null
          riscos_relacionados: string[] | null
          sistemas_afetados: string[] | null
          status: string
          tipo_incidente: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativos_afetados?: string[] | null
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          criticidade?: string
          dados_afetados?: string | null
          data_deteccao?: string
          data_ocorrencia?: string | null
          data_resolucao?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          impacto_estimado?: string | null
          origem_deteccao?: string | null
          responsavel_deteccao?: string | null
          responsavel_tratamento?: string | null
          riscos_relacionados?: string[] | null
          sistemas_afetados?: string[] | null
          status?: string
          tipo_incidente?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          ativos_afetados?: string[] | null
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          criticidade?: string
          dados_afetados?: string | null
          data_deteccao?: string
          data_ocorrencia?: string | null
          data_resolucao?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          impacto_estimado?: string | null
          origem_deteccao?: string | null
          responsavel_deteccao?: string | null
          responsavel_tratamento?: string | null
          riscos_relacionados?: string[] | null
          sistemas_afetados?: string[] | null
          status?: string
          tipo_incidente?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      incidentes_comunicacoes: {
        Row: {
          created_at: string
          created_by: string | null
          data_comunicacao: string
          destinatario: string
          id: string
          incidente_id: string
          meio_comunicacao: string
          observacoes: string | null
          template_usado: string | null
          tipo_comunicacao: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_comunicacao?: string
          destinatario: string
          id?: string
          incidente_id: string
          meio_comunicacao?: string
          observacoes?: string | null
          template_usado?: string | null
          tipo_comunicacao: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_comunicacao?: string
          destinatario?: string
          id?: string
          incidente_id?: string
          meio_comunicacao?: string
          observacoes?: string | null
          template_usado?: string | null
          tipo_comunicacao?: string
        }
        Relationships: []
      }
      incidentes_evidencias: {
        Row: {
          arquivo_nome: string | null
          arquivo_tamanho: number | null
          arquivo_tipo: string | null
          arquivo_url: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          incidente_id: string
          nome: string
          tipo_evidencia: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          incidente_id: string
          nome: string
          tipo_evidencia?: string
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_tamanho?: number | null
          arquivo_tipo?: string | null
          arquivo_url?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          incidente_id?: string
          nome?: string
          tipo_evidencia?: string
        }
        Relationships: []
      }
      incidentes_tratamentos: {
        Row: {
          created_at: string
          created_by: string | null
          data_conclusao: string | null
          data_prazo: string | null
          descricao: string
          id: string
          incidente_id: string
          observacoes: string | null
          responsavel_id: string | null
          status: string
          tipo_acao: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_prazo?: string | null
          descricao: string
          id?: string
          incidente_id: string
          observacoes?: string | null
          responsavel_id?: string | null
          status?: string
          tipo_acao?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_prazo?: string | null
          descricao?: string
          id?: string
          incidente_id?: string
          observacoes?: string | null
          responsavel_id?: string | null
          status?: string
          tipo_acao?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      integracao_riscos_sugeridos: {
        Row: {
          alcance: NonNullable<Json>
          chave: string
          connection_id: string | null
          corrigida_em: string | null
          created_at: string
          decidido_em: string | null
          decidido_por: string | null
          empresa_id: string
          estado: string
          evidencia: NonNullable<Json>
          fonte: string | null
          id: string
          impacto: number
          motivo_descarte: string | null
          primeira_deteccao: string
          probabilidade: number
          provider: string
          recorrencias: number
          regra_id: string
          relevancia: number
          risco_id: string | null
          severidade_tecnica: string | null
          suprimido_ate: string | null
          ultima_deteccao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alcance?: NonNullable<Json>
          chave?: string
          connection_id?: string | null
          corrigida_em?: string | null
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          empresa_id: string
          estado?: string
          evidencia?: NonNullable<Json>
          fonte?: string | null
          id?: string
          impacto: number
          motivo_descarte?: string | null
          primeira_deteccao?: string
          probabilidade: number
          provider: string
          recorrencias?: number
          regra_id: string
          relevancia?: number
          risco_id?: string | null
          severidade_tecnica?: string | null
          suprimido_ate?: string | null
          ultima_deteccao?: string
          updated_at?: string
        }
        Update: {
          alcance?: NonNullable<Json>
          chave?: string
          connection_id?: string | null
          corrigida_em?: string | null
          created_at?: string
          decidido_em?: string | null
          decidido_por?: string | null
          empresa_id?: string
          estado?: string
          evidencia?: NonNullable<Json>
          fonte?: string | null
          id?: string
          impacto?: number
          motivo_descarte?: string | null
          primeira_deteccao?: string
          probabilidade?: number
          provider?: string
          recorrencias?: number
          regra_id?: string
          relevancia?: number
          risco_id?: string | null
          severidade_tecnica?: string | null
          suprimido_ate?: string | null
          ultima_deteccao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integracao_riscos_sugeridos_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "integration_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integracao_riscos_sugeridos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integracao_riscos_sugeridos_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      integracoes_config: {
        Row: {
          configuracoes: Json | null
          created_at: string
          created_by: string | null
          credenciais_encrypted: string | null
          empresa_id: string
          erro_ultima_sincronizacao: string | null
          id: string
          nome_exibicao: string
          status: string
          tipo_integracao: string
          ultima_sincronizacao: string | null
          updated_at: string
          webhook_url: string | null
        }
        ComputedFields: never
        Insert: {
          configuracoes?: Json | null
          created_at?: string
          created_by?: string | null
          credenciais_encrypted?: string | null
          empresa_id: string
          erro_ultima_sincronizacao?: string | null
          id?: string
          nome_exibicao: string
          status?: string
          tipo_integracao: string
          ultima_sincronizacao?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          configuracoes?: Json | null
          created_at?: string
          created_by?: string | null
          credenciais_encrypted?: string | null
          empresa_id?: string
          erro_ultima_sincronizacao?: string | null
          id?: string
          nome_exibicao?: string
          status?: string
          tipo_integracao?: string
          ultima_sincronizacao?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "integracoes_config_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      integracoes_webhook_logs: {
        Row: {
          created_at: string
          empresa_id: string
          evento: string
          id: string
          integracao_id: string | null
          payload: Json | null
          resposta: string | null
          status_code: number | null
          sucesso: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          evento: string
          id?: string
          integracao_id?: string | null
          payload?: Json | null
          resposta?: string | null
          status_code?: number | null
          sucesso?: boolean | null
        }
        Update: {
          created_at?: string
          empresa_id?: string
          evento?: string
          id?: string
          integracao_id?: string | null
          payload?: Json | null
          resposta?: string | null
          status_code?: number | null
          sucesso?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "integracoes_webhook_logs_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integracoes_webhook_logs_integracao_id_fkey"
            columns: ["integracao_id"]
            isOneToOne: false
            referencedRelation: "integracoes_config"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_connections: {
        Row: {
          created_at: string
          created_by: string
          credentials: string | null
          empresa_id: string
          error_code: string | null
          frequency: string
          id: string
          last_success_at: string | null
          name: string
          next_run_at: string | null
          provider: string
          scope_ids: string[]
          settings: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          credentials?: string | null
          empresa_id: string
          error_code?: string | null
          frequency?: string
          id?: string
          last_success_at?: string | null
          name: string
          next_run_at?: string | null
          provider: string
          scope_ids?: string[]
          settings?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          credentials?: string | null
          empresa_id?: string
          error_code?: string | null
          frequency?: string
          id?: string
          last_success_at?: string | null
          name?: string
          next_run_at?: string | null
          provider?: string
          scope_ids?: string[]
          settings?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_connections_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_delegated_credentials: {
        Row: {
          admin_email: string
          client_email: string
          connection_id: string
          created_at: string
          created_by: string | null
          credentials: string
          customer_id: string
          empresa_id: string
          error_code: string | null
          id: string
          key_id_suffix: string | null
          last_used_at: string | null
          project_id: string
          purpose: string
          status: string
          updated_at: string
          validated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_email: string
          client_email: string
          connection_id: string
          created_at?: string
          created_by?: string | null
          credentials: string
          customer_id: string
          empresa_id: string
          error_code?: string | null
          id?: string
          key_id_suffix?: string | null
          last_used_at?: string | null
          project_id: string
          purpose?: string
          status?: string
          updated_at?: string
          validated_at?: string | null
        }
        Update: {
          admin_email?: string
          client_email?: string
          connection_id?: string
          created_at?: string
          created_by?: string | null
          credentials?: string
          customer_id?: string
          empresa_id?: string
          error_code?: string | null
          id?: string
          key_id_suffix?: string | null
          last_used_at?: string | null
          project_id?: string
          purpose?: string
          status?: string
          updated_at?: string
          validated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "integration_delegated_credentials_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "integration_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integration_delegated_credentials_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_oauth_states: {
        Row: {
          connection_id: string
          expires_at: string
          return_origin: string | null
          session_id: string
          state_hash: string
          user_id: string
          verifier: string
        }
        ComputedFields: never
        Insert: {
          connection_id: string
          expires_at?: string
          return_origin?: string | null
          session_id: string
          state_hash: string
          user_id: string
          verifier: string
        }
        Update: {
          connection_id?: string
          expires_at?: string
          return_origin?: string | null
          session_id?: string
          state_hash?: string
          user_id?: string
          verifier?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_oauth_states_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "integration_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_observations: {
        Row: {
          checks: NonNullable<Json>
          created_at: string
          empresa_id: string
          id: string
          resource_id: string
          rule_version: string
          run_id: string
          signals: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          checks: NonNullable<Json>
          created_at?: string
          empresa_id: string
          id?: string
          resource_id: string
          rule_version?: string
          run_id: string
          signals: NonNullable<Json>
        }
        Update: {
          checks?: NonNullable<Json>
          created_at?: string
          empresa_id?: string
          id?: string
          resource_id?: string
          rule_version?: string
          run_id?: string
          signals?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "integration_observations_resource_id_empresa_id_fkey"
            columns: ["resource_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "integration_resources"
            referencedColumns: ["id", "empresa_id"]
          },
          {
            foreignKeyName: "integration_observations_run_id_empresa_id_fkey"
            columns: ["run_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "integration_runs"
            referencedColumns: ["id", "empresa_id"]
          },
        ]
      }
      integration_resources: {
        Row: {
          collected_at: string
          connection_id: string
          empresa_id: string
          external_id: string
          id: string
          kind: string
          last_run_id: string
          name: string
          signals: NonNullable<Json>
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          collected_at: string
          connection_id: string
          empresa_id: string
          external_id: string
          id?: string
          kind: string
          last_run_id: string
          name: string
          signals?: NonNullable<Json>
          source_url?: string | null
        }
        Update: {
          collected_at?: string
          connection_id?: string
          empresa_id?: string
          external_id?: string
          id?: string
          kind?: string
          last_run_id?: string
          name?: string
          signals?: NonNullable<Json>
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "integration_resources_connection_id_empresa_id_fkey"
            columns: ["connection_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "integration_connections"
            referencedColumns: ["id", "empresa_id"]
          },
          {
            foreignKeyName: "integration_resources_last_run_id_empresa_id_fkey"
            columns: ["last_run_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "integration_runs"
            referencedColumns: ["id", "empresa_id"]
          },
        ]
      }
      integration_runs: {
        Row: {
          attempt: number
          available_at: string
          connection_id: string
          created_at: string
          empresa_id: string
          error_code: string | null
          evidence_id: string | null
          finished_at: string | null
          id: string
          lease_until: string | null
          progress_done: number | null
          progress_total: number | null
          resource_count: number
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempt?: number
          available_at?: string
          connection_id: string
          created_at?: string
          empresa_id: string
          error_code?: string | null
          evidence_id?: string | null
          finished_at?: string | null
          id?: string
          lease_until?: string | null
          progress_done?: number | null
          progress_total?: number | null
          resource_count?: number
          started_at?: string | null
          status?: string
        }
        Update: {
          attempt?: number
          available_at?: string
          connection_id?: string
          created_at?: string
          empresa_id?: string
          error_code?: string | null
          evidence_id?: string | null
          finished_at?: string | null
          id?: string
          lease_until?: string | null
          progress_done?: number | null
          progress_total?: number | null
          resource_count?: number
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "integration_runs_connection_id_empresa_id_fkey"
            columns: ["connection_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "integration_connections"
            referencedColumns: ["id", "empresa_id"]
          },
          {
            foreignKeyName: "integration_runs_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_library"
            referencedColumns: ["id"]
          },
        ]
      }
      mesh_grupos: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          instalador_url: string | null
          mesh_id: string
          ultima_sincronizacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          instalador_url?: string | null
          mesh_id: string
          ultima_sincronizacao?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          instalador_url?: string | null
          mesh_id?: string
          ultima_sincronizacao?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mesh_grupos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: true
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_codes: {
        Row: {
          attempts: number
          auth_session_id: string | null
          code_hash: string
          created_at: string
          delivered_at: string | null
          empresa_id: string
          expires_at: string
          id: string
          used: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          auth_session_id?: string | null
          code_hash: string
          created_at?: string
          delivered_at?: string | null
          empresa_id: string
          expires_at?: string
          id?: string
          used?: boolean
          user_id: string
        }
        Update: {
          attempts?: number
          auth_session_id?: string | null
          code_hash?: string
          created_at?: string
          delivered_at?: string | null
          empresa_id?: string
          expires_at?: string
          id?: string
          used?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mfa_codes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_sessions: {
        Row: {
          auth_session_id: string | null
          created_at: string
          empresa_id: string
          expires_at: string
          id: string
          ip_hint: string | null
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          auth_session_id?: string | null
          created_at?: string
          empresa_id: string
          expires_at?: string
          id?: string
          ip_hint?: string | null
          user_id: string
          verified_at?: string
        }
        Update: {
          auth_session_id?: string | null
          created_at?: string
          empresa_id?: string
          expires_at?: string
          id?: string
          ip_hint?: string | null
          user_id?: string
          verified_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mfa_sessions_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      notificacoes_lidas: {
        Row: {
          chave: string
          lida_em: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          lida_em?: string
          user_id: string
        }
        Update: {
          chave?: string
          lida_em?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link_to: string | null
          message: string | null
          metadata: Json | null
          read: boolean | null
          title: string
          type: string | null
          updated_at: string
          user_id: string
          empresa_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          link_to?: string | null
          message?: string | null
          metadata?: Json | null
          read?: boolean | null
          title: string
          type?: string | null
          updated_at?: string
          user_id: string
          empresa_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          link_to?: string | null
          message?: string | null
          metadata?: Json | null
          read?: boolean | null
          title?: string
          type?: string | null
          updated_at?: string
          user_id?: string
          empresa_id?: string | null
        }
        Relationships: []
      }
      onboarding_progress: {
        Row: {
          completed: boolean
          created_at: string
          current_step: number
          dismissed: boolean
          empresa_id: string
          id: string
          steps_completed: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          current_step?: number
          dismissed?: boolean
          empresa_id: string
          id?: string
          steps_completed?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          current_step?: number
          dismissed?: boolean
          empresa_id?: string
          id?: string
          steps_completed?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_progress_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      password_reset_limits: {
        Row: {
          created_at: string
          fingerprint_hash: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint_hash: string
          id?: never
        }
        Update: {
          created_at?: string
          fingerprint_hash?: string
          id?: never
        }
        Relationships: []
      }
      permission_profile_modules: {
        Row: {
          can_access: boolean
          can_create: boolean
          can_delete: boolean
          can_read: boolean
          can_update: boolean
          id: string
          module_id: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          can_access?: boolean
          can_create?: boolean
          can_delete?: boolean
          can_read?: boolean
          can_update?: boolean
          id?: string
          module_id: string
          profile_id: string
        }
        Update: {
          can_access?: boolean
          can_create?: boolean
          can_delete?: boolean
          can_read?: boolean
          can_update?: boolean
          id?: string
          module_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permission_profile_modules_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "system_modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permission_profile_modules_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "permission_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      permission_profiles: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          empresa_id: string
          id: string
          is_default: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          empresa_id: string
          id?: string
          is_default?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          empresa_id?: string
          id?: string
          is_default?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "permission_profiles_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      planos: {
        Row: {
          ativo: boolean | null
          codigo: string
          cor_primaria: string | null
          created_at: string | null
          creditos_franquia: number
          descricao: string | null
          icone: string | null
          id: string
          is_destaque: boolean
          limite_usuarios: number | null
          modulos_habilitados: NonNullable<Json>
          moeda: string
          nome: string
          ordem: number
          preco_anual: number
          preco_mensal: number
          preco_setup: number | null
          publico_alvo: string | null
          recursos_destacados: NonNullable<Json>
          setup_observacao: string | null
          updated_at: string
          permite_espacos_cliente: boolean
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          codigo: string
          cor_primaria?: string | null
          created_at?: string | null
          creditos_franquia: number
          descricao?: string | null
          icone?: string | null
          id?: string
          is_destaque?: boolean
          limite_usuarios?: number | null
          modulos_habilitados?: NonNullable<Json>
          moeda?: string
          nome: string
          ordem?: number
          preco_anual?: number
          preco_mensal?: number
          preco_setup?: number | null
          publico_alvo?: string | null
          recursos_destacados?: NonNullable<Json>
          setup_observacao?: string | null
          updated_at?: string
          permite_espacos_cliente?: boolean
        }
        Update: {
          ativo?: boolean | null
          codigo?: string
          cor_primaria?: string | null
          created_at?: string | null
          creditos_franquia?: number
          descricao?: string | null
          icone?: string | null
          id?: string
          is_destaque?: boolean
          limite_usuarios?: number | null
          modulos_habilitados?: NonNullable<Json>
          moeda?: string
          nome?: string
          ordem?: number
          preco_anual?: number
          preco_mensal?: number
          preco_setup?: number | null
          publico_alvo?: string | null
          recursos_destacados?: NonNullable<Json>
          setup_observacao?: string | null
          updated_at?: string
          permite_espacos_cliente?: boolean
        }
        Relationships: []
      }
      planos_acao: {
        Row: {
          created_at: string
          created_by: string | null
          data_conclusao: string | null
          descricao: string | null
          empresa_id: string
          id: string
          modulo_origem: string | null
          observacoes: string | null
          prazo: string | null
          prioridade: string
          registro_origem_id: string | null
          registro_origem_titulo: string | null
          responsavel_id: string | null
          status: string
          tags: string[] | null
          titulo: string
          tratamento_risco_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          modulo_origem?: string | null
          observacoes?: string | null
          prazo?: string | null
          prioridade?: string
          registro_origem_id?: string | null
          registro_origem_titulo?: string | null
          responsavel_id?: string | null
          status?: string
          tags?: string[] | null
          titulo: string
          tratamento_risco_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          modulo_origem?: string | null
          observacoes?: string | null
          prazo?: string | null
          prioridade?: string
          registro_origem_id?: string | null
          registro_origem_titulo?: string | null
          responsavel_id?: string | null
          status?: string
          tags?: string[] | null
          titulo?: string
          tratamento_risco_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "planos_acao_created_by_profiles_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "planos_acao_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planos_acao_responsavel_profiles_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "planos_acao_tratamento_risco_id_fkey"
            columns: ["tratamento_risco_id"]
            isOneToOne: false
            referencedRelation: "riscos_tratamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_acao_comentarios: {
        Row: {
          comentario: string
          created_at: string
          id: string
          plano_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario: string
          created_at?: string
          id?: string
          plano_id: string
          user_id: string
        }
        Update: {
          comentario?: string
          created_at?: string
          id?: string
          plano_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "planos_acao_comentarios_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_acao"
            referencedColumns: ["id"]
          },
        ]
      }
      privacidade_auditoria: {
        Row: {
          acao: string
          antes: Json | null
          autor_id: string | null
          created_at: string
          depois: Json | null
          empresa_id: string
          entidade: string
          entidade_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          autor_id?: string | null
          created_at?: string
          depois?: Json | null
          empresa_id: string
          entidade: string
          entidade_id?: string | null
          id?: never
        }
        Update: {
          acao?: string
          antes?: Json | null
          autor_id?: string | null
          created_at?: string
          depois?: Json | null
          empresa_id?: string
          entidade?: string
          entidade_id?: string | null
          id?: never
        }
        Relationships: []
      }
      privacidade_avaliacoes: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          conclusao: string | null
          created_at: string
          created_by: string | null
          criterios: NonNullable<Json>
          descricao: string | null
          empresa_id: string
          id: string
          medidas: string | null
          necessidade: string | null
          nivel_risco: string
          plano_acao_id: string | null
          projeto_id: string | null
          proporcionalidade: string | null
          proxima_revisao: string | null
          responsavel_id: string | null
          risco_id: string | null
          riscos: string | null
          ropa_id: string | null
          status: string
          terceiro_id: string | null
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          conclusao?: string | null
          created_at?: string
          created_by?: string | null
          criterios?: NonNullable<Json>
          descricao?: string | null
          empresa_id: string
          id?: string
          medidas?: string | null
          necessidade?: string | null
          nivel_risco?: string
          plano_acao_id?: string | null
          projeto_id?: string | null
          proporcionalidade?: string | null
          proxima_revisao?: string | null
          responsavel_id?: string | null
          risco_id?: string | null
          riscos?: string | null
          ropa_id?: string | null
          status?: string
          terceiro_id?: string | null
          tipo: string
          titulo: string
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          conclusao?: string | null
          created_at?: string
          created_by?: string | null
          criterios?: NonNullable<Json>
          descricao?: string | null
          empresa_id?: string
          id?: string
          medidas?: string | null
          necessidade?: string | null
          nivel_risco?: string
          plano_acao_id?: string | null
          projeto_id?: string | null
          proporcionalidade?: string | null
          proxima_revisao?: string | null
          responsavel_id?: string | null
          risco_id?: string | null
          riscos?: string | null
          ropa_id?: string | null
          status?: string
          terceiro_id?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacidade_avaliacoes_plano_acao_id_fkey"
            columns: ["plano_acao_id"]
            isOneToOne: false
            referencedRelation: "planos_acao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacidade_avaliacoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacidade_avaliacoes_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacidade_avaliacoes_ropa_id_fkey"
            columns: ["ropa_id"]
            isOneToOne: false
            referencedRelation: "ropa_registros"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacidade_avaliacoes_terceiro_id_fkey"
            columns: ["terceiro_id"]
            isOneToOne: false
            referencedRelation: "privacidade_terceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      privacidade_consentimentos: {
        Row: {
          canal: string
          coletado_em: string
          created_at: string
          created_by: string | null
          empresa_id: string
          evidencia: string | null
          finalidade: string
          id: string
          revogado_em: string | null
          ropa_id: string | null
          status: string
          titular_referencia: string
          updated_at: string
          versao_aviso: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          coletado_em?: string
          created_at?: string
          created_by?: string | null
          empresa_id: string
          evidencia?: string | null
          finalidade: string
          id?: string
          revogado_em?: string | null
          ropa_id?: string | null
          status?: string
          titular_referencia: string
          updated_at?: string
          versao_aviso: string
        }
        Update: {
          canal?: string
          coletado_em?: string
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          evidencia?: string | null
          finalidade?: string
          id?: string
          revogado_em?: string | null
          ropa_id?: string | null
          status?: string
          titular_referencia?: string
          updated_at?: string
          versao_aviso?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacidade_consentimentos_ropa_id_fkey"
            columns: ["ropa_id"]
            isOneToOne: false
            referencedRelation: "ropa_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      privacidade_incidente_detalhes: {
        Row: {
          autoridade_notificada_em: string | null
          categorias_dados: string[]
          conhecimento_em: string | null
          conteudo_comunicacao: string | null
          created_at: string
          created_by: string | null
          decisao_notificar: string
          detectado_em: string | null
          empresa_id: string
          evidencia: string | null
          id: string
          incidente_id: string
          justificativa_decisao: string | null
          medidas_mitigacao: string | null
          motivo_atraso: string | null
          natureza_incidente: string | null
          prazo_autoridade: string | null
          prazo_regra: string | null
          reter_ate: string | null
          risco_titulares: string | null
          ropa_ids: string[]
          titulares_estimados: number | null
          titulares_notificados_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          autoridade_notificada_em?: string | null
          categorias_dados?: string[]
          conhecimento_em?: string | null
          conteudo_comunicacao?: string | null
          created_at?: string
          created_by?: string | null
          decisao_notificar?: string
          detectado_em?: string | null
          empresa_id: string
          evidencia?: string | null
          id?: string
          incidente_id: string
          justificativa_decisao?: string | null
          medidas_mitigacao?: string | null
          motivo_atraso?: string | null
          natureza_incidente?: string | null
          prazo_autoridade?: string | null
          prazo_regra?: string | null
          reter_ate?: string | null
          risco_titulares?: string | null
          ropa_ids?: string[]
          titulares_estimados?: number | null
          titulares_notificados_em?: string | null
          updated_at?: string
        }
        Update: {
          autoridade_notificada_em?: string | null
          categorias_dados?: string[]
          conhecimento_em?: string | null
          conteudo_comunicacao?: string | null
          created_at?: string
          created_by?: string | null
          decisao_notificar?: string
          detectado_em?: string | null
          empresa_id?: string
          evidencia?: string | null
          id?: string
          incidente_id?: string
          justificativa_decisao?: string | null
          medidas_mitigacao?: string | null
          motivo_atraso?: string | null
          natureza_incidente?: string | null
          prazo_autoridade?: string | null
          prazo_regra?: string | null
          reter_ate?: string | null
          risco_titulares?: string | null
          ropa_ids?: string[]
          titulares_estimados?: number | null
          titulares_notificados_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacidade_incidente_detalhes_incidente_id_fkey"
            columns: ["incidente_id"]
            isOneToOne: true
            referencedRelation: "incidentes"
            referencedColumns: ["id"]
          },
        ]
      }
      privacidade_portais: {
        Row: {
          ativo: boolean
          contato_dpo: string | null
          created_at: string
          created_by: string | null
          empresa_id: string
          id: string
          introducao: string | null
          slug: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          contato_dpo?: string | null
          created_at?: string
          created_by?: string | null
          empresa_id: string
          id?: string
          introducao?: string | null
          slug: string
          titulo?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          contato_dpo?: string | null
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          id?: string
          introducao?: string | null
          slug?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      privacidade_retencoes: {
        Row: {
          acao_destino: string
          created_at: string
          created_by: string | null
          dado_id: string | null
          empresa_id: string
          fundamento: string
          gatilho: string
          id: string
          legal_hold: boolean
          nome: string
          prazo_quantidade: number | null
          prazo_unidade: string | null
          proxima_execucao: string | null
          responsavel_id: string | null
          ropa_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acao_destino?: string
          created_at?: string
          created_by?: string | null
          dado_id?: string | null
          empresa_id: string
          fundamento: string
          gatilho: string
          id?: string
          legal_hold?: boolean
          nome: string
          prazo_quantidade?: number | null
          prazo_unidade?: string | null
          proxima_execucao?: string | null
          responsavel_id?: string | null
          ropa_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          acao_destino?: string
          created_at?: string
          created_by?: string | null
          dado_id?: string | null
          empresa_id?: string
          fundamento?: string
          gatilho?: string
          id?: string
          legal_hold?: boolean
          nome?: string
          prazo_quantidade?: number | null
          prazo_unidade?: string | null
          proxima_execucao?: string | null
          responsavel_id?: string | null
          ropa_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacidade_retencoes_dado_id_fkey"
            columns: ["dado_id"]
            isOneToOne: false
            referencedRelation: "dados_pessoais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacidade_retencoes_ropa_id_fkey"
            columns: ["ropa_id"]
            isOneToOne: false
            referencedRelation: "ropa_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      privacidade_terceiros: {
        Row: {
          contrato_id: string | null
          created_at: string
          created_by: string | null
          dados_categorias: string[]
          empresa_id: string
          finalidade: string | null
          id: string
          mecanismo_transferencia: string | null
          nome: string
          observacoes: string | null
          pais: string | null
          papel: string
          proxima_revisao: string | null
          ropa_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contrato_id?: string | null
          created_at?: string
          created_by?: string | null
          dados_categorias?: string[]
          empresa_id: string
          finalidade?: string | null
          id?: string
          mecanismo_transferencia?: string | null
          nome: string
          observacoes?: string | null
          pais?: string | null
          papel?: string
          proxima_revisao?: string | null
          ropa_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          contrato_id?: string | null
          created_at?: string
          created_by?: string | null
          dados_categorias?: string[]
          empresa_id?: string
          finalidade?: string | null
          id?: string
          mecanismo_transferencia?: string | null
          nome?: string
          observacoes?: string | null
          pais?: string | null
          papel?: string
          proxima_revisao?: string | null
          ropa_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "privacidade_terceiros_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacidade_terceiros_ropa_id_fkey"
            columns: ["ropa_id"]
            isOneToOne: false
            referencedRelation: "ropa_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      product_versions: {
        Row: {
          created_at: string
          created_by: string | null
          empresa_id: string
          id: string
          lifecycle_status: string
          product_id: string
          release_date: string | null
          support_ends_on: string | null
          support_rationale: string
          support_starts_on: string | null
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          empresa_id: string
          id?: string
          lifecycle_status?: string
          product_id: string
          release_date?: string | null
          support_ends_on?: string | null
          support_rationale?: string
          support_starts_on?: string | null
          updated_at?: string
          version: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          id?: string
          lifecycle_status?: string
          product_id?: string
          release_date?: string | null
          support_ends_on?: string | null
          support_rationale?: string
          support_starts_on?: string | null
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_versions_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_versions_product_id_empresa_id_fkey"
            columns: ["product_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id", "empresa_id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          created_by: string | null
          deployment_model: string
          description: string
          development_team: string
          empresa_id: string
          eu_availability: string
          id: string
          markets: NonNullable<Json>
          name: string
          product_owner_id: string | null
          product_type: string
          repositories: NonNullable<Json>
          security_owner_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deployment_model?: string
          description?: string
          development_team?: string
          empresa_id: string
          eu_availability?: string
          id?: string
          markets?: NonNullable<Json>
          name: string
          product_owner_id?: string | null
          product_type: string
          repositories?: NonNullable<Json>
          security_owner_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deployment_model?: string
          description?: string
          development_team?: string
          empresa_id?: string
          eu_availability?: string
          id?: string
          markets?: NonNullable<Json>
          name?: string
          product_owner_id?: string | null
          product_type?: string
          repositories?: NonNullable<Json>
          security_owner_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_product_owner_id_fkey"
            columns: ["product_owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_security_owner_id_fkey"
            columns: ["security_owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ativo: boolean
          created_at: string
          email: string
          email_unsubscribe_token: string
          empresa_id: string | null
          foto_url: string | null
          id: string
          invitation_error: string | null
          invitation_link: string | null
          invitation_sent_at: string | null
          nome: string
          notificar_na_aplicacao: boolean
          notificar_por_email: boolean
          permission_profile_id: string | null
          preferred_locale: string
          receber_comunicados: boolean
          resumo_semanal: boolean
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          user_id: string
          acessos_origem: Json | null
          empresa_origem_id: string | null
          permission_profile_origem_id: string | null
          role_origem: Database["public"]["Enums"]["user_role"] | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          email: string
          email_unsubscribe_token?: string
          empresa_id?: string | null
          foto_url?: string | null
          id?: string
          invitation_error?: string | null
          invitation_link?: string | null
          invitation_sent_at?: string | null
          nome: string
          notificar_na_aplicacao?: boolean
          notificar_por_email?: boolean
          permission_profile_id?: string | null
          preferred_locale: string
          receber_comunicados?: boolean
          resumo_semanal?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id: string
          acessos_origem?: Json | null
          empresa_origem_id?: string | null
          permission_profile_origem_id?: string | null
          role_origem?: Database["public"]["Enums"]["user_role"] | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          email?: string
          email_unsubscribe_token?: string
          empresa_id?: string | null
          foto_url?: string | null
          id?: string
          invitation_error?: string | null
          invitation_link?: string | null
          invitation_sent_at?: string | null
          nome?: string
          notificar_na_aplicacao?: boolean
          notificar_por_email?: boolean
          permission_profile_id?: string | null
          preferred_locale?: string
          receber_comunicados?: boolean
          resumo_semanal?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id?: string
          acessos_origem?: Json | null
          empresa_origem_id?: string | null
          permission_profile_origem_id?: string | null
          role_origem?: Database["public"]["Enums"]["user_role"] | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_permission_profile_id_fkey"
            columns: ["permission_profile_id"]
            isOneToOne: false
            referencedRelation: "permission_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      programa_fases: {
        Row: {
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          orcamento: number | null
          ordem: number
          programa_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          orcamento?: number | null
          ordem?: number
          programa_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          orcamento?: number | null
          ordem?: number
          programa_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programa_fases_programa_id_fkey"
            columns: ["programa_id"]
            isOneToOne: false
            referencedRelation: "implementacao_programas"
            referencedColumns: ["id"]
          },
        ]
      }
      programa_ferramentas: {
        Row: {
          categoria: string | null
          created_at: string
          created_by: string | null
          custo: number | null
          empresa_id: string
          fase_id: string | null
          fornecedor: string | null
          id: string
          nome: string
          observacoes: string | null
          programa_id: string
          recorrencia: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          custo?: number | null
          empresa_id: string
          fase_id?: string | null
          fornecedor?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          programa_id: string
          recorrencia?: string
          status?: string
          updated_at?: string
        }
        Update: {
          categoria?: string | null
          created_at?: string
          created_by?: string | null
          custo?: number | null
          empresa_id?: string
          fase_id?: string | null
          fornecedor?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          programa_id?: string
          recorrencia?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programa_ferramentas_fase_id_fkey"
            columns: ["fase_id"]
            isOneToOne: false
            referencedRelation: "programa_fases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programa_ferramentas_programa_id_fkey"
            columns: ["programa_id"]
            isOneToOne: false
            referencedRelation: "implementacao_programas"
            referencedColumns: ["id"]
          },
        ]
      }
      programa_itens: {
        Row: {
          controle_id: string | null
          created_at: string
          created_by: string | null
          custo_estimado: number | null
          descricao: string | null
          empresa_id: string
          esforco: string | null
          fase_id: string | null
          ferramenta_sugerida: string | null
          id: string
          impacto: string | null
          ordem: number
          plano_acao_id: string | null
          prazo: string | null
          programa_id: string
          requirement_id: string | null
          responsavel_id: string | null
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          controle_id?: string | null
          created_at?: string
          created_by?: string | null
          custo_estimado?: number | null
          descricao?: string | null
          empresa_id: string
          esforco?: string | null
          fase_id?: string | null
          ferramenta_sugerida?: string | null
          id?: string
          impacto?: string | null
          ordem?: number
          plano_acao_id?: string | null
          prazo?: string | null
          programa_id: string
          requirement_id?: string | null
          responsavel_id?: string | null
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          controle_id?: string | null
          created_at?: string
          created_by?: string | null
          custo_estimado?: number | null
          descricao?: string | null
          empresa_id?: string
          esforco?: string | null
          fase_id?: string | null
          ferramenta_sugerida?: string | null
          id?: string
          impacto?: string | null
          ordem?: number
          plano_acao_id?: string | null
          prazo?: string | null
          programa_id?: string
          requirement_id?: string | null
          responsavel_id?: string | null
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programa_itens_fase_id_fkey"
            columns: ["fase_id"]
            isOneToOne: false
            referencedRelation: "programa_fases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programa_itens_programa_id_fkey"
            columns: ["programa_id"]
            isOneToOne: false
            referencedRelation: "implementacao_programas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_automacao_execucoes: {
        Row: {
          acoes: NonNullable<Json>
          automacao_id: string
          created_at: string
          empresa_id: string
          erro: string | null
          id: string
          projeto_id: string
          resultado: string
          tarefa_id: string | null
          tarefa_titulo: string | null
        }
        ComputedFields: never
        Insert: {
          acoes?: NonNullable<Json>
          automacao_id: string
          created_at?: string
          empresa_id: string
          erro?: string | null
          id?: string
          projeto_id: string
          resultado?: string
          tarefa_id?: string | null
          tarefa_titulo?: string | null
        }
        Update: {
          acoes?: NonNullable<Json>
          automacao_id?: string
          created_at?: string
          empresa_id?: string
          erro?: string | null
          id?: string
          projeto_id?: string
          resultado?: string
          tarefa_id?: string | null
          tarefa_titulo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_automacao_execucoes_automacao_id_fkey"
            columns: ["automacao_id"]
            isOneToOne: false
            referencedRelation: "projeto_automacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_automacoes: {
        Row: {
          acoes: NonNullable<Json>
          ativa: boolean
          condicoes: NonNullable<Json>
          created_at: string
          criado_por: string | null
          descricao: string | null
          empresa_id: string
          execucoes_count: number
          gatilho: string
          id: string
          nome: string
          projeto_id: string
          ultima_execucao_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acoes?: NonNullable<Json>
          ativa?: boolean
          condicoes?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          empresa_id: string
          execucoes_count?: number
          gatilho: string
          id?: string
          nome: string
          projeto_id: string
          ultima_execucao_em?: string | null
          updated_at?: string
        }
        Update: {
          acoes?: NonNullable<Json>
          ativa?: boolean
          condicoes?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          descricao?: string | null
          empresa_id?: string
          execucoes_count?: number
          gatilho?: string
          id?: string
          nome?: string
          projeto_id?: string
          ultima_execucao_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_automacoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_automacoes_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_colunas: {
        Row: {
          cor: string | null
          created_at: string
          id: string
          is_concluido: boolean
          nome: string
          ordem: number
          projeto_id: string
          wip_limit: number | null
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          created_at?: string
          id?: string
          is_concluido?: boolean
          nome: string
          ordem?: number
          projeto_id: string
          wip_limit?: number | null
        }
        Update: {
          cor?: string | null
          created_at?: string
          id?: string
          is_concluido?: boolean
          nome?: string
          ordem?: number
          projeto_id?: string
          wip_limit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_colunas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_comentario_reacoes: {
        Row: {
          comentario_id: string
          created_at: string
          emoji: string
          empresa_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario_id: string
          created_at?: string
          emoji: string
          empresa_id: string
          id?: string
          user_id: string
        }
        Update: {
          comentario_id?: string
          created_at?: string
          emoji?: string
          empresa_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_comentario_reacoes_comentario_id_fkey"
            columns: ["comentario_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefa_comentarios"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_membros: {
        Row: {
          added_by: string | null
          created_at: string
          id: string
          papel: Database["public"]["Enums"]["projeto_membro_papel"]
          projeto_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          id?: string
          papel?: Database["public"]["Enums"]["projeto_membro_papel"]
          projeto_id: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          id?: string
          papel?: Database["public"]["Enums"]["projeto_membro_papel"]
          projeto_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_membros_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_sprints: {
        Row: {
          ativa: boolean
          concluida: boolean
          created_at: string
          data_fim: string
          data_inicio: string
          empresa_id: string
          id: string
          nome: string
          objetivo: string | null
          projeto_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          concluida?: boolean
          created_at?: string
          data_fim: string
          data_inicio: string
          empresa_id: string
          id?: string
          nome: string
          objetivo?: string | null
          projeto_id: string
          updated_at?: string
        }
        Update: {
          ativa?: boolean
          concluida?: boolean
          created_at?: string
          data_fim?: string
          data_inicio?: string
          empresa_id?: string
          id?: string
          nome?: string
          objetivo?: string | null
          projeto_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_sprints_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_anexo_evidencias: {
        Row: {
          anexo_id: string
          controle_id: string | null
          created_at: string
          criado_por: string | null
          empresa_id: string
          id: string
          requirement_id: string | null
        }
        ComputedFields: never
        Insert: {
          anexo_id: string
          controle_id?: string | null
          created_at?: string
          criado_por?: string | null
          empresa_id: string
          id?: string
          requirement_id?: string | null
        }
        Update: {
          anexo_id?: string
          controle_id?: string | null
          created_at?: string
          criado_por?: string | null
          empresa_id?: string
          id?: string
          requirement_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_anexo_evidencias_anexo_id_fkey"
            columns: ["anexo_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefa_anexos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefa_anexo_evidencias_controle_id_fkey"
            columns: ["controle_id"]
            isOneToOne: false
            referencedRelation: "controles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefa_anexo_evidencias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefa_anexo_evidencias_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_anexos: {
        Row: {
          created_at: string
          documento_id: string | null
          id: string
          nome: string
          storage_path: string | null
          tamanho_bytes: number | null
          tarefa_id: string
          tipo: string | null
          tipo_origem: string
          uploaded_by: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          documento_id?: string | null
          id?: string
          nome: string
          storage_path?: string | null
          tamanho_bytes?: number | null
          tarefa_id: string
          tipo?: string | null
          tipo_origem?: string
          uploaded_by?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string
          documento_id?: string | null
          id?: string
          nome?: string
          storage_path?: string | null
          tamanho_bytes?: number | null
          tarefa_id?: string
          tipo?: string | null
          tipo_origem?: string
          uploaded_by?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_anexos_documento_id_fkey"
            columns: ["documento_id"]
            isOneToOne: false
            referencedRelation: "documentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefa_anexos_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_atividade: {
        Row: {
          campo: string
          created_at: string
          id: string
          tarefa_id: string
          user_id: string | null
          valor_antigo: string | null
          valor_novo: string | null
        }
        ComputedFields: never
        Insert: {
          campo: string
          created_at?: string
          id?: string
          tarefa_id: string
          user_id?: string | null
          valor_antigo?: string | null
          valor_novo?: string | null
        }
        Update: {
          campo?: string
          created_at?: string
          id?: string
          tarefa_id?: string
          user_id?: string | null
          valor_antigo?: string | null
          valor_novo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_atividade_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_checklist: {
        Row: {
          concluido: boolean
          created_at: string
          id: string
          ordem: number
          tarefa_id: string
          texto: string
        }
        ComputedFields: never
        Insert: {
          concluido?: boolean
          created_at?: string
          id?: string
          ordem?: number
          tarefa_id: string
          texto: string
        }
        Update: {
          concluido?: boolean
          created_at?: string
          id?: string
          ordem?: number
          tarefa_id?: string
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_checklist_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_comentarios: {
        Row: {
          conteudo: string
          created_at: string
          id: string
          mencionados: string[] | null
          tarefa_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          created_at?: string
          id?: string
          mencionados?: string[] | null
          tarefa_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          conteudo?: string
          created_at?: string
          id?: string
          mencionados?: string[] | null
          tarefa_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_comentarios_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_dependencias: {
        Row: {
          created_at: string
          depende_de_tarefa_id: string
          id: string
          tarefa_id: string
          tipo: Database["public"]["Enums"]["projeto_dependencia_tipo"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          depende_de_tarefa_id: string
          id?: string
          tarefa_id: string
          tipo?: Database["public"]["Enums"]["projeto_dependencia_tipo"]
        }
        Update: {
          created_at?: string
          depende_de_tarefa_id?: string
          id?: string
          tarefa_id?: string
          tipo?: Database["public"]["Enums"]["projeto_dependencia_tipo"]
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_dependencias_depende_de_tarefa_id_fkey"
            columns: ["depende_de_tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefa_dependencias_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_seguidores: {
        Row: {
          created_at: string
          id: string
          tarefa_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          tarefa_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          tarefa_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_seguidores_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefa_vinculos: {
        Row: {
          created_at: string
          criado_por: string | null
          entidade_id: string
          entidade_tipo: Database["public"]["Enums"]["projeto_vinculo_entidade"]
          id: string
          tarefa_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criado_por?: string | null
          entidade_id: string
          entidade_tipo: Database["public"]["Enums"]["projeto_vinculo_entidade"]
          id?: string
          tarefa_id: string
        }
        Update: {
          created_at?: string
          criado_por?: string | null
          entidade_id?: string
          entidade_tipo?: Database["public"]["Enums"]["projeto_vinculo_entidade"]
          id?: string
          tarefa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefa_vinculos_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tarefas: {
        Row: {
          automacao_prazo_disparada_em: string | null
          baseline_fim: string | null
          baseline_inicio: string | null
          bloqueada: boolean
          coluna_id: string | null
          concluida_em: string | null
          created_at: string
          criador_id: string | null
          data_fim: string | null
          data_inicio: string | null
          descricao: string | null
          estimativa_horas: number | null
          id: string
          lembrete_3d_enviado_em: string | null
          lembrete_dia_enviado_em: string | null
          ordem: number
          origem_id: string | null
          origem_tipo: string | null
          parent_task_id: string | null
          prazo: string | null
          prioridade: Database["public"]["Enums"]["projeto_tarefa_prioridade"]
          progresso_pct: number
          projeto_id: string
          responsavel_id: string | null
          sla_horas: number | null
          sla_status: string
          sla_violado_em: string | null
          sprint_id: string | null
          tags: string[] | null
          tempo_gasto_horas: number | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          automacao_prazo_disparada_em?: string | null
          baseline_fim?: string | null
          baseline_inicio?: string | null
          bloqueada?: boolean
          coluna_id?: string | null
          concluida_em?: string | null
          created_at?: string
          criador_id?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          descricao?: string | null
          estimativa_horas?: number | null
          id?: string
          lembrete_3d_enviado_em?: string | null
          lembrete_dia_enviado_em?: string | null
          ordem?: number
          origem_id?: string | null
          origem_tipo?: string | null
          parent_task_id?: string | null
          prazo?: string | null
          prioridade?: Database["public"]["Enums"]["projeto_tarefa_prioridade"]
          progresso_pct?: number
          projeto_id: string
          responsavel_id?: string | null
          sla_horas?: number | null
          sla_status?: string
          sla_violado_em?: string | null
          sprint_id?: string | null
          tags?: string[] | null
          tempo_gasto_horas?: number | null
          titulo: string
          updated_at?: string
        }
        Update: {
          automacao_prazo_disparada_em?: string | null
          baseline_fim?: string | null
          baseline_inicio?: string | null
          bloqueada?: boolean
          coluna_id?: string | null
          concluida_em?: string | null
          created_at?: string
          criador_id?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          descricao?: string | null
          estimativa_horas?: number | null
          id?: string
          lembrete_3d_enviado_em?: string | null
          lembrete_dia_enviado_em?: string | null
          ordem?: number
          origem_id?: string | null
          origem_tipo?: string | null
          parent_task_id?: string | null
          prazo?: string | null
          prioridade?: Database["public"]["Enums"]["projeto_tarefa_prioridade"]
          progresso_pct?: number
          projeto_id?: string
          responsavel_id?: string | null
          sla_horas?: number | null
          sla_status?: string
          sla_violado_em?: string | null
          sprint_id?: string | null
          tags?: string[] | null
          tempo_gasto_horas?: number | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tarefas_coluna_id_fkey"
            columns: ["coluna_id"]
            isOneToOne: false
            referencedRelation: "projeto_colunas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefas_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefas_projeto_id_fkey"
            columns: ["projeto_id"]
            isOneToOne: false
            referencedRelation: "projetos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projeto_tarefas_sprint_id_fkey"
            columns: ["sprint_id"]
            isOneToOne: false
            referencedRelation: "projeto_sprints"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_templates: {
        Row: {
          categoria: string | null
          created_at: string
          criado_por: string | null
          dados: NonNullable<Json>
          descricao: string | null
          empresa_id: string | null
          id: string
          is_global: boolean
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          created_at?: string
          criado_por?: string | null
          dados?: NonNullable<Json>
          descricao?: string | null
          empresa_id?: string | null
          id?: string
          is_global?: boolean
          nome: string
          updated_at?: string
        }
        Update: {
          categoria?: string | null
          created_at?: string
          criado_por?: string | null
          dados?: NonNullable<Json>
          descricao?: string | null
          empresa_id?: string | null
          id?: string
          is_global?: boolean
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_templates_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      projeto_tempo_entradas: {
        Row: {
          created_at: string
          data: string
          descricao: string | null
          empresa_id: string
          horas: number
          id: string
          tarefa_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string
          descricao?: string | null
          empresa_id: string
          horas: number
          id?: string
          tarefa_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string | null
          empresa_id?: string
          horas?: number
          id?: string
          tarefa_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "projeto_tempo_entradas_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "projeto_tarefas"
            referencedColumns: ["id"]
          },
        ]
      }
      projetos: {
        Row: {
          configuracoes: Json | null
          cor: string | null
          created_at: string
          created_by: string | null
          data_fim_prevista: string | null
          data_inicio: string | null
          descricao: string | null
          empresa_id: string
          exigir_evidencia: boolean
          icone: string | null
          id: string
          nome: string
          owner_id: string
          status: Database["public"]["Enums"]["projeto_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          configuracoes?: Json | null
          cor?: string | null
          created_at?: string
          created_by?: string | null
          data_fim_prevista?: string | null
          data_inicio?: string | null
          descricao?: string | null
          empresa_id: string
          exigir_evidencia?: boolean
          icone?: string | null
          id?: string
          nome: string
          owner_id: string
          status?: Database["public"]["Enums"]["projeto_status"]
          updated_at?: string
        }
        Update: {
          configuracoes?: Json | null
          cor?: string | null
          created_at?: string
          created_by?: string | null
          data_fim_prevista?: string | null
          data_inicio?: string | null
          descricao?: string | null
          empresa_id?: string
          exigir_evidencia?: boolean
          icone?: string | null
          id?: string
          nome?: string
          owner_id?: string
          status?: Database["public"]["Enums"]["projeto_status"]
          updated_at?: string
        }
        Relationships: []
      }
      public_registration_limits: {
        Row: {
          created_at: string
          fingerprint_hash: string
          id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint_hash: string
          id?: never
        }
        Update: {
          created_at?: string
          fingerprint_hash?: string
          id?: never
        }
        Relationships: []
      }
      regulatory_assessment_items: {
        Row: {
          assessment_id: string
          created_at: string
          due_on: string | null
          empresa_id: string
          id: string
          notes: string
          owner_id: string | null
          product_id: string
          requirement_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          revision: number
          snapshot: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          due_on?: string | null
          empresa_id: string
          id?: string
          notes?: string
          owner_id?: string | null
          product_id: string
          requirement_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          snapshot: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          due_on?: string | null
          empresa_id?: string
          id?: string
          notes?: string
          owner_id?: string | null
          product_id?: string
          requirement_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          snapshot?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_assessment_items_assessment_id_empresa_id_produ_fkey"
            columns: ["assessment_id", "empresa_id", "product_id"]
            isOneToOne: false
            referencedRelation: "regulatory_assessments"
            referencedColumns: ["id", "empresa_id", "product_id"]
          },
          {
            foreignKeyName: "regulatory_assessment_items_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_assessment_items_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_assessment_scores: {
        Row: {
          assessment_id: string
          calculated_by: string | null
          created_at: string
          empresa_id: string
          id: string
          product_id: string
          result: NonNullable<Json>
          source_item_id: string | null
          source_revision: number | null
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          calculated_by?: string | null
          created_at?: string
          empresa_id: string
          id?: string
          product_id: string
          result: NonNullable<Json>
          source_item_id?: string | null
          source_revision?: number | null
        }
        Update: {
          assessment_id?: string
          calculated_by?: string | null
          created_at?: string
          empresa_id?: string
          id?: string
          product_id?: string
          result?: NonNullable<Json>
          source_item_id?: string | null
          source_revision?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_assessment_scores_assessment_id_empresa_id_prod_fkey"
            columns: ["assessment_id", "empresa_id", "product_id"]
            isOneToOne: false
            referencedRelation: "regulatory_assessments"
            referencedColumns: ["id", "empresa_id", "product_id"]
          },
          {
            foreignKeyName: "regulatory_assessment_scores_source_item_id_fkey"
            columns: ["source_item_id"]
            isOneToOne: false
            referencedRelation: "regulatory_assessment_items"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_assessments: {
        Row: {
          answers: NonNullable<Json>
          applicability: string
          classification: string
          created_at: string
          created_by: string | null
          decision_rationale: string
          empresa_id: string
          framework_version_id: string
          id: string
          name: string
          preliminary: NonNullable<Json>
          product_id: string
          product_version_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          revision: number
          roles: string[]
          scope_note: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          applicability: string
          classification: string
          created_at?: string
          created_by?: string | null
          decision_rationale: string
          empresa_id: string
          framework_version_id: string
          id?: string
          name: string
          preliminary?: NonNullable<Json>
          product_id: string
          product_version_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          roles: string[]
          scope_note?: string
          status?: string
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          applicability?: string
          classification?: string
          created_at?: string
          created_by?: string | null
          decision_rationale?: string
          empresa_id?: string
          framework_version_id?: string
          id?: string
          name?: string
          preliminary?: NonNullable<Json>
          product_id?: string
          product_version_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          roles?: string[]
          scope_note?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_assessments_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_assessments_framework_version_id_fkey"
            columns: ["framework_version_id"]
            isOneToOne: false
            referencedRelation: "regulatory_framework_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_assessments_product_id_empresa_id_fkey"
            columns: ["product_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id", "empresa_id"]
          },
          {
            foreignKeyName: "regulatory_assessments_product_version_id_product_id_empre_fkey"
            columns: ["product_version_id", "product_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["id", "product_id", "empresa_id"]
          },
        ]
      }
      regulatory_audit_events: {
        Row: {
          action: string
          actor_id: string | null
          changed_fields: string[]
          created_at: string
          empresa_id: string
          entity_id: string
          entity_type: string
          id: string
          new_value: Json | null
          old_value: Json | null
          product_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          changed_fields?: string[]
          created_at?: string
          empresa_id: string
          entity_id: string
          entity_type: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          product_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changed_fields?: string[]
          created_at?: string
          empresa_id?: string
          entity_id?: string
          entity_type?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_audit_events_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_domains: {
        Row: {
          code: string
          framework_version_id: string
          id: string
          name: string
          name_en: string
          position: number
        }
        ComputedFields: never
        Insert: {
          code: string
          framework_version_id: string
          id?: string
          name: string
          name_en: string
          position: number
        }
        Update: {
          code?: string
          framework_version_id?: string
          id?: string
          name?: string
          name_en?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_domains_framework_version_id_fkey"
            columns: ["framework_version_id"]
            isOneToOne: false
            referencedRelation: "regulatory_framework_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_evidence_links: {
        Row: {
          analysis_job_id: string | null
          comment: string
          created_at: string
          empresa_id: string
          evidence_date: string | null
          evidence_id: string
          id: string
          item_id: string
          owner_id: string | null
          product_id: string
          removed_at: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_job_id?: string | null
          comment?: string
          created_at?: string
          empresa_id: string
          evidence_date?: string | null
          evidence_id: string
          id?: string
          item_id: string
          owner_id?: string | null
          product_id: string
          removed_at?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          analysis_job_id?: string | null
          comment?: string
          created_at?: string
          empresa_id?: string
          evidence_date?: string | null
          evidence_id?: string
          id?: string
          item_id?: string
          owner_id?: string | null
          product_id?: string
          removed_at?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_evidence_links_analysis_job_id_fkey"
            columns: ["analysis_job_id"]
            isOneToOne: false
            referencedRelation: "evidence_analysis_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_evidence_links_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_evidence_links_item_id_empresa_id_product_id_fkey"
            columns: ["item_id", "empresa_id", "product_id"]
            isOneToOne: false
            referencedRelation: "regulatory_assessment_items"
            referencedColumns: ["id", "empresa_id", "product_id"]
          },
          {
            foreignKeyName: "regulatory_evidence_links_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_findings: {
        Row: {
          action_plan_id: string | null
          created_at: string
          decision_note: string
          department: string
          description: string
          due_on: string | null
          empresa_id: string
          id: string
          impact: string
          item_id: string
          missing_evidence: string
          owner_id: string | null
          product_id: string
          recommendation: string
          revision: number
          risk: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_plan_id?: string | null
          created_at?: string
          decision_note?: string
          department?: string
          description?: string
          due_on?: string | null
          empresa_id: string
          id?: string
          impact?: string
          item_id: string
          missing_evidence?: string
          owner_id?: string | null
          product_id: string
          recommendation?: string
          revision?: number
          risk: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          action_plan_id?: string | null
          created_at?: string
          decision_note?: string
          department?: string
          description?: string
          due_on?: string | null
          empresa_id?: string
          id?: string
          impact?: string
          item_id?: string
          missing_evidence?: string
          owner_id?: string | null
          product_id?: string
          recommendation?: string
          revision?: number
          risk?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_findings_action_plan_id_fkey"
            columns: ["action_plan_id"]
            isOneToOne: false
            referencedRelation: "planos_acao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_findings_item_id_empresa_id_product_id_fkey"
            columns: ["item_id", "empresa_id", "product_id"]
            isOneToOne: false
            referencedRelation: "regulatory_assessment_items"
            referencedColumns: ["id", "empresa_id", "product_id"]
          },
          {
            foreignKeyName: "regulatory_findings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_framework_versions: {
        Row: {
          coverage_note: string
          created_at: string
          framework_id: string
          general_applies_on: string | null
          id: string
          jurisdiction: string
          legal_instrument: string
          reporting_applies_on: string | null
          scoring_method: string
          source_url: string
          status: string
          verified_on: string
          version: string
        }
        ComputedFields: never
        Insert: {
          coverage_note: string
          created_at?: string
          framework_id: string
          general_applies_on?: string | null
          id?: string
          jurisdiction: string
          legal_instrument: string
          reporting_applies_on?: string | null
          scoring_method?: string
          source_url: string
          status?: string
          verified_on: string
          version: string
        }
        Update: {
          coverage_note?: string
          created_at?: string
          framework_id?: string
          general_applies_on?: string | null
          id?: string
          jurisdiction?: string
          legal_instrument?: string
          reporting_applies_on?: string | null
          scoring_method?: string
          source_url?: string
          status?: string
          verified_on?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_framework_versions_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_reporting_workflows: {
        Row: {
          assessment_id: string
          created_at: string
          detailed_procedure: string
          empresa_id: string
          event_type: string
          final_procedure: string
          id: string
          initial_procedure: string
          last_exercise_on: string | null
          legal_contact: string
          management_contact: string
          notes: string
          product_id: string
          psirt: string
          responsible_team: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          detailed_procedure?: string
          empresa_id: string
          event_type: string
          final_procedure?: string
          id?: string
          initial_procedure?: string
          last_exercise_on?: string | null
          legal_contact?: string
          management_contact?: string
          notes?: string
          product_id: string
          psirt?: string
          responsible_team?: string
          updated_at?: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          detailed_procedure?: string
          empresa_id?: string
          event_type?: string
          final_procedure?: string
          id?: string
          initial_procedure?: string
          last_exercise_on?: string | null
          legal_contact?: string
          management_contact?: string
          notes?: string
          product_id?: string
          psirt?: string
          responsible_team?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_reporting_workflow_assessment_id_empresa_id_pro_fkey"
            columns: ["assessment_id", "empresa_id", "product_id"]
            isOneToOne: false
            referencedRelation: "regulatory_assessments"
            referencedColumns: ["id", "empresa_id", "product_id"]
          },
        ]
      }
      regulatory_requirement_definitions: {
        Row: {
          applicability_rule: NonNullable<Json>
          assessment_question: string
          assessment_question_en: string
          criticality: string
          domain_id: string
          framework_version_id: string
          legal_reference: string
          remediation_guidance: string
          remediation_guidance_en: string
          requirement_id: string
          review_status: string
          risk_level: string
          source_url: string
        }
        ComputedFields: never
        Insert: {
          applicability_rule: NonNullable<Json>
          assessment_question: string
          assessment_question_en: string
          criticality: string
          domain_id: string
          framework_version_id: string
          legal_reference: string
          remediation_guidance: string
          remediation_guidance_en: string
          requirement_id: string
          review_status?: string
          risk_level: string
          source_url: string
        }
        Update: {
          applicability_rule?: NonNullable<Json>
          assessment_question?: string
          assessment_question_en?: string
          criticality?: string
          domain_id?: string
          framework_version_id?: string
          legal_reference?: string
          remediation_guidance?: string
          remediation_guidance_en?: string
          requirement_id?: string
          review_status?: string
          risk_level?: string
          source_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_requirement_defini_domain_id_framework_version__fkey"
            columns: ["domain_id", "framework_version_id"]
            isOneToOne: false
            referencedRelation: "regulatory_domains"
            referencedColumns: ["id", "framework_version_id"]
          },
          {
            foreignKeyName: "regulatory_requirement_definitions_framework_version_id_fkey"
            columns: ["framework_version_id"]
            isOneToOne: false
            referencedRelation: "regulatory_framework_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_requirement_definitions_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: true
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      regulatory_sboms: {
        Row: {
          component_count: number
          created_at: string
          empresa_id: string
          evidence_id: string
          format: string
          generated_at: string | null
          id: string
          product_id: string
          product_version_id: string
          spec_version: string
          status: string
          tool: string
          updated_at: string
          validation_note: string
        }
        ComputedFields: never
        Insert: {
          component_count: number
          created_at?: string
          empresa_id: string
          evidence_id: string
          format: string
          generated_at?: string | null
          id?: string
          product_id: string
          product_version_id: string
          spec_version: string
          status?: string
          tool?: string
          updated_at?: string
          validation_note?: string
        }
        Update: {
          component_count?: number
          created_at?: string
          empresa_id?: string
          evidence_id?: string
          format?: string
          generated_at?: string | null
          id?: string
          product_id?: string
          product_version_id?: string
          spec_version?: string
          status?: string
          tool?: string
          updated_at?: string
          validation_note?: string
        }
        Relationships: [
          {
            foreignKeyName: "regulatory_sboms_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regulatory_sboms_product_version_id_product_id_empresa_id_fkey"
            columns: ["product_version_id", "product_id", "empresa_id"]
            isOneToOne: false
            referencedRelation: "product_versions"
            referencedColumns: ["id", "product_id", "empresa_id"]
          },
        ]
      }
      relatorio_agendamentos: {
        Row: {
          ativo: boolean
          created_at: string
          destinatarios: string[]
          dia_envio: number | null
          empresa_id: string
          frequencia: string
          id: string
          proximo_envio: string | null
          relatorio_id: string
          ultimo_envio: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          destinatarios?: string[]
          dia_envio?: number | null
          empresa_id: string
          frequencia: string
          id?: string
          proximo_envio?: string | null
          relatorio_id: string
          ultimo_envio?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          destinatarios?: string[]
          dia_envio?: number | null
          empresa_id?: string
          frequencia?: string
          id?: string
          proximo_envio?: string | null
          relatorio_id?: string
          ultimo_envio?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "relatorio_agendamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relatorio_agendamentos_relatorio_id_fkey"
            columns: ["relatorio_id"]
            isOneToOne: false
            referencedRelation: "relatorios_customizados"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorios_customizados: {
        Row: {
          configuracao: NonNullable<Json>
          created_at: string
          created_by: string | null
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          status: string
          template_base: string | null
          tipo: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          configuracao?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          status?: string
          template_base?: string | null
          tipo?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          configuracao?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          status?: string
          template_base?: string | null
          tipo?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "relatorios_customizados_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorios_salvos: {
        Row: {
          configuracao: NonNullable<Json>
          created_at: string | null
          created_by: string | null
          empresa_id: string
          id: string
          nome: string
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          configuracao: NonNullable<Json>
          created_at?: string | null
          created_by?: string | null
          empresa_id: string
          id?: string
          nome: string
          tipo: string
          updated_at?: string | null
        }
        Update: {
          configuracao?: NonNullable<Json>
          created_at?: string | null
          created_by?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          tipo?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      removed_user_registrations: {
        Row: {
          empresa_id: string | null
          previous_role: Database["public"]["Enums"]["user_role"]
          removed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          empresa_id?: string | null
          previous_role: Database["public"]["Enums"]["user_role"]
          removed_at?: string
          user_id: string
        }
        Update: {
          empresa_id?: string | null
          previous_role?: Database["public"]["Enums"]["user_role"]
          removed_at?: string
          user_id?: string
        }
        Relationships: []
      }
      riscos: {
        Row: {
          aceite_valido_ate: string | null
          aceito: boolean | null
          aprovador_aceite: string | null
          aprovador_id: string | null
          arquivado_em: string | null
          arquivado_por: string | null
          avaliacao_finalizada_em: string | null
          biblioteca_codigo: string | null
          categoria_id: string | null
          causas: string | null
          codigo: string | null
          comentarios_aceite: string | null
          comentarios_aprovacao: string | null
          consequencias: string | null
          controles_existentes: string | null
          created_at: string
          created_by: string | null
          data_aceite: string | null
          data_aprovacao: string | null
          data_avaliacao: string | null
          data_envio_aprovacao: string | null
          data_identificacao: string
          data_proxima_revisao: string | null
          descricao: string | null
          empresa_id: string
          historico_aceite: NonNullable<Json>
          historico_aprovacao: Json | null
          id: string
          impacto_financeiro: number | null
          impacto_inicial: number | null
          impacto_residual: number | null
          justificativa_aceite: string | null
          matriz_id: string | null
          mitigacao_snapshot: Json | null
          motivo_arquivamento: string | null
          nivel_risco_inicial: string | null
          nivel_risco_residual: string | null
          nome: string
          probabilidade_inicial: number | null
          probabilidade_residual: number | null
          responsavel: string | null
          score_efetivo: number | null
          score_inicial: number | null
          score_residual: number | null
          severidade_efetiva: string | null
          severidade_inicial: string | null
          severidade_residual: string | null
          status: string
          status_aceite: string | null
          status_aprovacao: string | null
          ultima_observacao_avaliacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aceite_valido_ate?: string | null
          aceito?: boolean | null
          aprovador_aceite?: string | null
          aprovador_id?: string | null
          arquivado_em?: string | null
          arquivado_por?: string | null
          avaliacao_finalizada_em?: string | null
          biblioteca_codigo?: string | null
          categoria_id?: string | null
          causas?: string | null
          codigo?: string | null
          comentarios_aceite?: string | null
          comentarios_aprovacao?: string | null
          consequencias?: string | null
          controles_existentes?: string | null
          created_at?: string
          created_by?: string | null
          data_aceite?: string | null
          data_aprovacao?: string | null
          data_avaliacao?: string | null
          data_envio_aprovacao?: string | null
          data_identificacao?: string
          data_proxima_revisao?: string | null
          descricao?: string | null
          empresa_id: string
          historico_aceite?: NonNullable<Json>
          historico_aprovacao?: Json | null
          id?: string
          impacto_financeiro?: number | null
          impacto_inicial?: number | null
          impacto_residual?: number | null
          justificativa_aceite?: string | null
          matriz_id?: string | null
          mitigacao_snapshot?: Json | null
          motivo_arquivamento?: string | null
          nivel_risco_inicial?: string | null
          nivel_risco_residual?: string | null
          nome: string
          probabilidade_inicial?: number | null
          probabilidade_residual?: number | null
          responsavel?: string | null
          score_efetivo?: never
          score_inicial?: number | null
          score_residual?: number | null
          severidade_efetiva?: never
          severidade_inicial?: string | null
          severidade_residual?: string | null
          status?: string
          status_aceite?: string | null
          status_aprovacao?: string | null
          ultima_observacao_avaliacao?: string | null
          updated_at?: string
        }
        Update: {
          aceite_valido_ate?: string | null
          aceito?: boolean | null
          aprovador_aceite?: string | null
          aprovador_id?: string | null
          arquivado_em?: string | null
          arquivado_por?: string | null
          avaliacao_finalizada_em?: string | null
          biblioteca_codigo?: string | null
          categoria_id?: string | null
          causas?: string | null
          codigo?: string | null
          comentarios_aceite?: string | null
          comentarios_aprovacao?: string | null
          consequencias?: string | null
          controles_existentes?: string | null
          created_at?: string
          created_by?: string | null
          data_aceite?: string | null
          data_aprovacao?: string | null
          data_avaliacao?: string | null
          data_envio_aprovacao?: string | null
          data_identificacao?: string
          data_proxima_revisao?: string | null
          descricao?: string | null
          empresa_id?: string
          historico_aceite?: NonNullable<Json>
          historico_aprovacao?: Json | null
          id?: string
          impacto_financeiro?: number | null
          impacto_inicial?: number | null
          impacto_residual?: number | null
          justificativa_aceite?: string | null
          matriz_id?: string | null
          mitigacao_snapshot?: Json | null
          motivo_arquivamento?: string | null
          nivel_risco_inicial?: string | null
          nivel_risco_residual?: string | null
          nome?: string
          probabilidade_inicial?: number | null
          probabilidade_residual?: number | null
          responsavel?: string | null
          score_efetivo?: never
          score_inicial?: number | null
          score_residual?: number | null
          severidade_efetiva?: never
          severidade_inicial?: string | null
          severidade_residual?: string | null
          status?: string
          status_aceite?: string | null
          status_aprovacao?: string | null
          ultima_observacao_avaliacao?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_aprovador_aceite_fkey"
            columns: ["aprovador_aceite"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "riscos_aprovador_id_fkey"
            columns: ["aprovador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "riscos_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "riscos_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_created_by_profiles_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "riscos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_matriz_id_fkey"
            columns: ["matriz_id"]
            isOneToOne: false
            referencedRelation: "riscos_matrizes"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_anexos: {
        Row: {
          created_at: string
          created_by: string | null
          empresa_id: string
          id: string
          nome_arquivo: string
          risco_id: string
          tamanho_arquivo: number | null
          tipo_anexo: string
          tipo_arquivo: string | null
          url_arquivo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          empresa_id: string
          id?: string
          nome_arquivo: string
          risco_id: string
          tamanho_arquivo?: number | null
          tipo_anexo?: string
          tipo_arquivo?: string | null
          url_arquivo: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          id?: string
          nome_arquivo?: string
          risco_id?: string
          tamanho_arquivo?: number | null
          tipo_anexo?: string
          tipo_arquivo?: string | null
          url_arquivo?: string
        }
        Relationships: []
      }
      riscos_aprovacoes_notificacoes: {
        Row: {
          aprovador_id: string | null
          created_at: string | null
          empresa_id: string | null
          id: string
          lida: boolean | null
          risco_id: string | null
          solicitante_id: string | null
          tipo_notificacao: string | null
        }
        ComputedFields: never
        Insert: {
          aprovador_id?: string | null
          created_at?: string | null
          empresa_id?: string | null
          id?: string
          lida?: boolean | null
          risco_id?: string | null
          solicitante_id?: string | null
          tipo_notificacao?: string | null
        }
        Update: {
          aprovador_id?: string | null
          created_at?: string | null
          empresa_id?: string | null
          id?: string
          lida?: boolean | null
          risco_id?: string | null
          solicitante_id?: string | null
          tipo_notificacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "riscos_aprovacoes_notificacoes_aprovador_id_fkey"
            columns: ["aprovador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "riscos_aprovacoes_notificacoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_aprovacoes_notificacoes_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_aprovacoes_notificacoes_solicitante_id_fkey"
            columns: ["solicitante_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      riscos_ativos: {
        Row: {
          ativo_id: string
          created_at: string
          id: string
          observacao: string | null
          risco_id: string
        }
        ComputedFields: never
        Insert: {
          ativo_id: string
          created_at?: string
          id?: string
          observacao?: string | null
          risco_id: string
        }
        Update: {
          ativo_id?: string
          created_at?: string
          id?: string
          observacao?: string | null
          risco_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_ativos_ativo_id_fkey"
            columns: ["ativo_id"]
            isOneToOne: false
            referencedRelation: "ativos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_ativos_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_biblioteca: {
        Row: {
          categoria: string
          causas: string[]
          codigo: string
          consequencias: string[]
          controlos_recomendados: string[]
          created_at: string
          descricao: string
          id: string
          impacto_sugerido: number
          origem: string
          probabilidade_sugerida: number
          tags: string[]
          tipos_ativo: string[]
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          causas?: string[]
          codigo: string
          consequencias?: string[]
          controlos_recomendados?: string[]
          created_at?: string
          descricao: string
          id?: string
          impacto_sugerido?: number
          origem?: string
          probabilidade_sugerida?: number
          tags?: string[]
          tipos_ativo?: string[]
          titulo: string
          updated_at?: string
        }
        Update: {
          categoria?: string
          causas?: string[]
          codigo?: string
          consequencias?: string[]
          controlos_recomendados?: string[]
          created_at?: string
          descricao?: string
          id?: string
          impacto_sugerido?: number
          origem?: string
          probabilidade_sugerida?: number
          tags?: string[]
          tipos_ativo?: string[]
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      riscos_categorias: {
        Row: {
          cor: string | null
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_categorias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_comentarios: {
        Row: {
          comentario: string
          created_at: string
          id: string
          mencoes: string[] | null
          risco_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario: string
          created_at?: string
          id?: string
          mencoes?: string[] | null
          risco_id: string
          user_id: string
        }
        Update: {
          comentario?: string
          created_at?: string
          id?: string
          mencoes?: string[] | null
          risco_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_comentarios_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_historico_avaliacoes: {
        Row: {
          avaliado_por: string | null
          created_at: string
          empresa_id: string
          id: string
          impacto: number
          matriz_id: string | null
          nivel_risco: string
          observacoes: string | null
          probabilidade: number
          risco_id: string
          score: number | null
          severidade: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          avaliado_por?: string | null
          created_at?: string
          empresa_id: string
          id?: string
          impacto: number
          matriz_id?: string | null
          nivel_risco: string
          observacoes?: string | null
          probabilidade: number
          risco_id: string
          score?: number | null
          severidade?: string | null
          tipo?: string
        }
        Update: {
          avaliado_por?: string | null
          created_at?: string
          empresa_id?: string
          id?: string
          impacto?: number
          matriz_id?: string | null
          nivel_risco?: string
          observacoes?: string | null
          probabilidade?: number
          risco_id?: string
          score?: number | null
          severidade?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_historico_avaliacoes_avaliado_por_fkey"
            columns: ["avaliado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "riscos_historico_avaliacoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_historico_avaliacoes_matriz_id_fkey"
            columns: ["matriz_id"]
            isOneToOne: false
            referencedRelation: "riscos_matrizes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_historico_avaliacoes_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_kri_medicoes: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          kri_id: string
          medido_em: string
          medido_por: string | null
          observacao: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          kri_id: string
          medido_em?: string
          medido_por?: string | null
          observacao?: string | null
          valor: number
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          kri_id?: string
          medido_em?: string
          medido_por?: string | null
          observacao?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "riscos_kri_medicoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_kri_medicoes_kri_id_fkey"
            columns: ["kri_id"]
            isOneToOne: false
            referencedRelation: "riscos_kris"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_kris: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          descricao: string | null
          direcao: string
          empresa_id: string
          id: string
          limite: number
          nome: string
          periodicidade: string
          proxima_medicao: string | null
          responsavel_id: string | null
          risco_id: string
          ultima_medicao_em: string | null
          unidade: string | null
          updated_at: string
          valor_atual: number | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          direcao?: string
          empresa_id: string
          id?: string
          limite: number
          nome: string
          periodicidade?: string
          proxima_medicao?: string | null
          responsavel_id?: string | null
          risco_id: string
          ultima_medicao_em?: string | null
          unidade?: string | null
          updated_at?: string
          valor_atual?: number | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          direcao?: string
          empresa_id?: string
          id?: string
          limite?: number
          nome?: string
          periodicidade?: string
          proxima_medicao?: string | null
          responsavel_id?: string | null
          risco_id?: string
          ultima_medicao_em?: string | null
          unidade?: string | null
          updated_at?: string
          valor_atual?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "riscos_kris_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_kris_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_matriz_configuracao: {
        Row: {
          apetite_score: number | null
          created_at: string
          escala_impacto: NonNullable<Json>
          escala_probabilidade: NonNullable<Json>
          id: string
          matriz_id: string
          metodo_calculo: string
          niveis_risco: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apetite_score?: number | null
          created_at?: string
          escala_impacto: NonNullable<Json>
          escala_probabilidade: NonNullable<Json>
          id?: string
          matriz_id: string
          metodo_calculo?: string
          niveis_risco: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          apetite_score?: number | null
          created_at?: string
          escala_impacto?: NonNullable<Json>
          escala_probabilidade?: NonNullable<Json>
          id?: string
          matriz_id?: string
          metodo_calculo?: string
          niveis_risco?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_matriz_configuracao_matriz_id_fkey"
            columns: ["matriz_id"]
            isOneToOne: false
            referencedRelation: "riscos_matrizes"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_matrizes: {
        Row: {
          ativa: boolean
          created_at: string
          descricao: string | null
          empresa_id: string
          id: string
          nome: string
          publicada_em: string | null
          substitui_matriz_id: string | null
          updated_at: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          created_at?: string
          descricao?: string | null
          empresa_id: string
          id?: string
          nome: string
          publicada_em?: string | null
          substitui_matriz_id?: string | null
          updated_at?: string
          versao?: number
        }
        Update: {
          ativa?: boolean
          created_at?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          nome?: string
          publicada_em?: string | null
          substitui_matriz_id?: string | null
          updated_at?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "riscos_matrizes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_matrizes_substitui_matriz_id_fkey"
            columns: ["substitui_matriz_id"]
            isOneToOne: false
            referencedRelation: "riscos_matrizes"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_requisitos: {
        Row: {
          created_at: string
          created_by: string | null
          empresa_id: string
          framework_id: string
          id: string
          requirement_id: string
          risco_id: string
          tipo_vinculacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          empresa_id: string
          framework_id: string
          id?: string
          requirement_id: string
          risco_id: string
          tipo_vinculacao?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          empresa_id?: string
          framework_id?: string
          id?: string
          requirement_id?: string
          risco_id?: string
          tipo_vinculacao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_requisitos_framework_id_fkey"
            columns: ["framework_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_frameworks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_requisitos_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "gap_analysis_requirements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "riscos_requisitos_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      riscos_tratamentos: {
        Row: {
          created_at: string
          custo: number | null
          data_conclusao: string | null
          data_inicio: string | null
          descricao: string
          eficacia: string | null
          id: string
          prazo: string | null
          responsavel: string | null
          risco_id: string
          status: string
          tipo_tratamento: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo?: number | null
          data_conclusao?: string | null
          data_inicio?: string | null
          descricao: string
          eficacia?: string | null
          id?: string
          prazo?: string | null
          responsavel?: string | null
          risco_id: string
          status?: string
          tipo_tratamento: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          custo?: number | null
          data_conclusao?: string | null
          data_inicio?: string | null
          descricao?: string
          eficacia?: string | null
          id?: string
          prazo?: string | null
          responsavel?: string | null
          risco_id?: string
          status?: string
          tipo_tratamento?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "riscos_tratamentos_risco_id_fkey"
            columns: ["risco_id"]
            isOneToOne: false
            referencedRelation: "riscos"
            referencedColumns: ["id"]
          },
        ]
      }
      ropa_bases_legais: {
        Row: {
          abrangencia: string | null
          base_legal: string
          created_at: string
          empresa_id: string
          id: string
          justificativa: string | null
          ordem: number
          ropa_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          abrangencia?: string | null
          base_legal: string
          created_at?: string
          empresa_id: string
          id?: string
          justificativa?: string | null
          ordem?: number
          ropa_id: string
          updated_at?: string
        }
        Update: {
          abrangencia?: string | null
          base_legal?: string
          created_at?: string
          empresa_id?: string
          id?: string
          justificativa?: string | null
          ordem?: number
          ropa_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ropa_bases_legais_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ropa_bases_legais_ropa_id_fkey"
            columns: ["ropa_id"]
            isOneToOne: false
            referencedRelation: "ropa_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      ropa_dados_vinculados: {
        Row: {
          created_at: string
          dados_pessoais_id: string
          finalidade_especifica: string | null
          id: string
          observacoes: string | null
          ropa_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados_pessoais_id: string
          finalidade_especifica?: string | null
          id?: string
          observacoes?: string | null
          ropa_id: string
        }
        Update: {
          created_at?: string
          dados_pessoais_id?: string
          finalidade_especifica?: string | null
          id?: string
          observacoes?: string | null
          ropa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ropa_dados_vinculados_dados_pessoais_id_fkey"
            columns: ["dados_pessoais_id"]
            isOneToOne: false
            referencedRelation: "dados_pessoais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ropa_dados_vinculados_ropa_id_fkey"
            columns: ["ropa_id"]
            isOneToOne: false
            referencedRelation: "ropa_registros"
            referencedColumns: ["id"]
          },
        ]
      }
      ropa_exercicio_anexos: {
        Row: {
          caminho: string
          created_at: string
          empresa_id: string
          exercicio_id: string
          id: string
          mime_type: string | null
          nome_arquivo: string
          tamanho: number | null
          tipo: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          caminho: string
          created_at?: string
          empresa_id: string
          exercicio_id: string
          id?: string
          mime_type?: string | null
          nome_arquivo: string
          tamanho?: number | null
          tipo?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          caminho?: string
          created_at?: string
          empresa_id?: string
          exercicio_id?: string
          id?: string
          mime_type?: string | null
          nome_arquivo?: string
          tamanho?: number | null
          tipo?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ropa_exercicio_anexos_exercicio_id_fkey"
            columns: ["exercicio_id"]
            isOneToOne: false
            referencedRelation: "ropa_exercicios"
            referencedColumns: ["id"]
          },
        ]
      }
      ropa_exercicios: {
        Row: {
          conclusoes: string | null
          created_at: string
          created_by: string | null
          data_realizacao: string
          dpo_id: string | null
          empresa_id: string
          escopo: string | null
          id: string
          metodologia: string | null
          nome: string
          periodo_fim: string | null
          periodo_inicio: string | null
          responsavel_id: string | null
          status: string
          updated_at: string
          versao: string | null
        }
        ComputedFields: never
        Insert: {
          conclusoes?: string | null
          created_at?: string
          created_by?: string | null
          data_realizacao?: string
          dpo_id?: string | null
          empresa_id: string
          escopo?: string | null
          id?: string
          metodologia?: string | null
          nome: string
          periodo_fim?: string | null
          periodo_inicio?: string | null
          responsavel_id?: string | null
          status?: string
          updated_at?: string
          versao?: string | null
        }
        Update: {
          conclusoes?: string | null
          created_at?: string
          created_by?: string | null
          data_realizacao?: string
          dpo_id?: string | null
          empresa_id?: string
          escopo?: string | null
          id?: string
          metodologia?: string | null
          nome?: string
          periodo_fim?: string | null
          periodo_inicio?: string | null
          responsavel_id?: string | null
          status?: string
          updated_at?: string
          versao?: string | null
        }
        Relationships: []
      }
      ropa_registros: {
        Row: {
          adequacao_destino: string | null
          area_responsavel: string | null
          base_legal: string
          categoria_dados: string | null
          categoria_titulares: string
          codigo: string | null
          compartilhamento_dados: string | null
          compartilhamento_externo: string | null
          compartilhamento_interno: string | null
          controlador_conjunto: string | null
          created_at: string
          created_by: string | null
          criterio_descarte: string | null
          dados_tratados: string | null
          data_fim: string | null
          data_inicio: string | null
          decisao_automatizada: boolean
          decisao_automatizada_detalhes: string | null
          descricao_atividade: string | null
          empresa_id: string
          encarregado_dados: string | null
          evidencias_documentos: string | null
          exercicio_id: string | null
          finalidade: string
          fonte_dados: string | null
          id: string
          justificativa_base_legal: string | null
          medidas_seguranca: string | null
          nome_tratamento: string
          observacoes: string | null
          operacoes_realizadas: string | null
          operador_dados: string | null
          origem_dados: string | null
          pais_destino: string | null
          prazo_retencao: string
          responsavel_tratamento: string | null
          risco_impacto: number | null
          risco_nivel: string | null
          risco_probabilidade: number | null
          risco_score: number | null
          risco_severidade: string | null
          status: string
          transferencia_detalhes: string | null
          transferencia_internacional: boolean | null
          updated_at: string
          versao: string
        }
        ComputedFields: never
        Insert: {
          adequacao_destino?: string | null
          area_responsavel?: string | null
          base_legal: string
          categoria_dados?: string | null
          categoria_titulares: string
          codigo?: string | null
          compartilhamento_dados?: string | null
          compartilhamento_externo?: string | null
          compartilhamento_interno?: string | null
          controlador_conjunto?: string | null
          created_at?: string
          created_by?: string | null
          criterio_descarte?: string | null
          dados_tratados?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          decisao_automatizada?: boolean
          decisao_automatizada_detalhes?: string | null
          descricao_atividade?: string | null
          empresa_id: string
          encarregado_dados?: string | null
          evidencias_documentos?: string | null
          exercicio_id?: string | null
          finalidade: string
          fonte_dados?: string | null
          id?: string
          justificativa_base_legal?: string | null
          medidas_seguranca?: string | null
          nome_tratamento: string
          observacoes?: string | null
          operacoes_realizadas?: string | null
          operador_dados?: string | null
          origem_dados?: string | null
          pais_destino?: string | null
          prazo_retencao: string
          responsavel_tratamento?: string | null
          risco_impacto?: number | null
          risco_nivel?: string | null
          risco_probabilidade?: number | null
          risco_score?: number | null
          risco_severidade?: string | null
          status?: string
          transferencia_detalhes?: string | null
          transferencia_internacional?: boolean | null
          updated_at?: string
          versao?: string
        }
        Update: {
          adequacao_destino?: string | null
          area_responsavel?: string | null
          base_legal?: string
          categoria_dados?: string | null
          categoria_titulares?: string
          codigo?: string | null
          compartilhamento_dados?: string | null
          compartilhamento_externo?: string | null
          compartilhamento_interno?: string | null
          controlador_conjunto?: string | null
          created_at?: string
          created_by?: string | null
          criterio_descarte?: string | null
          dados_tratados?: string | null
          data_fim?: string | null
          data_inicio?: string | null
          decisao_automatizada?: boolean
          decisao_automatizada_detalhes?: string | null
          descricao_atividade?: string | null
          empresa_id?: string
          encarregado_dados?: string | null
          evidencias_documentos?: string | null
          exercicio_id?: string | null
          finalidade?: string
          fonte_dados?: string | null
          id?: string
          justificativa_base_legal?: string | null
          medidas_seguranca?: string | null
          nome_tratamento?: string
          observacoes?: string | null
          operacoes_realizadas?: string | null
          operador_dados?: string | null
          origem_dados?: string | null
          pais_destino?: string | null
          prazo_retencao?: string
          responsavel_tratamento?: string | null
          risco_impacto?: number | null
          risco_nivel?: string | null
          risco_probabilidade?: number | null
          risco_score?: number | null
          risco_severidade?: string | null
          status?: string
          transferencia_detalhes?: string | null
          transferencia_internacional?: boolean | null
          updated_at?: string
          versao?: string
        }
        Relationships: [
          {
            foreignKeyName: "ropa_registros_exercicio_id_fkey"
            columns: ["exercicio_id"]
            isOneToOne: false
            referencedRelation: "ropa_exercicios"
            referencedColumns: ["id"]
          },
        ]
      }
      rotinas_agendadas_execucoes: {
        Row: {
          concluido_em: string | null
          dia: string
          id: string
          iniciado_em: string
          reserva_ate: string
          resumo: NonNullable<Json>
          rotina: string
          status: string
          tentativas: number
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          dia: string
          id?: string
          iniciado_em?: string
          reserva_ate: string
          resumo?: NonNullable<Json>
          rotina: string
          status: string
          tentativas?: number
        }
        Update: {
          concluido_em?: string | null
          dia?: string
          id?: string
          iniciado_em?: string
          reserva_ate?: string
          resumo?: NonNullable<Json>
          rotina?: string
          status?: string
          tentativas?: number
        }
        Relationships: []
      }
      security_rate_limits: {
        Row: {
          fingerprint_hash: string
          request_count: number
          scope: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          fingerprint_hash: string
          request_count?: number
          scope: string
          window_start: string
        }
        Update: {
          fingerprint_hash?: string
          request_count?: number
          scope?: string
          window_start?: string
        }
        Relationships: []
      }
      sistemas_privilegiados: {
        Row: {
          ativo: boolean | null
          categoria: string | null
          created_at: string | null
          criticidade: string
          empresa_id: string
          icone: string | null
          id: string
          imagem_url: string | null
          nome_sistema: string
          observacoes: string | null
          responsavel_sistema: string | null
          tipo_sistema: string
          updated_at: string | null
          url_sistema: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          criticidade?: string
          empresa_id: string
          icone?: string | null
          id?: string
          imagem_url?: string | null
          nome_sistema: string
          observacoes?: string | null
          responsavel_sistema?: string | null
          tipo_sistema: string
          updated_at?: string | null
          url_sistema?: string | null
        }
        Update: {
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          criticidade?: string
          empresa_id?: string
          icone?: string | null
          id?: string
          imagem_url?: string | null
          nome_sistema?: string
          observacoes?: string | null
          responsavel_sistema?: string | null
          tipo_sistema?: string
          updated_at?: string | null
          url_sistema?: string | null
        }
        Relationships: []
      }
      sistemas_usuarios: {
        Row: {
          ativo: boolean | null
          cargo: string | null
          created_at: string | null
          created_by: string | null
          data_concessao: string | null
          data_expiracao: string | null
          departamento: string | null
          email_usuario: string | null
          empresa_id: string
          id: string
          integration_connection_id: string | null
          integration_signals: Json | null
          justificativa: string | null
          nivel_privilegio: string | null
          nome_usuario: string
          observacoes: string | null
          origem: string | null
          origem_id: string | null
          sincronizado_em: string | null
          sistema_id: string
          tipo_acesso: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          cargo?: string | null
          created_at?: string | null
          created_by?: string | null
          data_concessao?: string | null
          data_expiracao?: string | null
          departamento?: string | null
          email_usuario?: string | null
          empresa_id: string
          id?: string
          integration_connection_id?: string | null
          integration_signals?: Json | null
          justificativa?: string | null
          nivel_privilegio?: string | null
          nome_usuario: string
          observacoes?: string | null
          origem?: string | null
          origem_id?: string | null
          sincronizado_em?: string | null
          sistema_id: string
          tipo_acesso?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          cargo?: string | null
          created_at?: string | null
          created_by?: string | null
          data_concessao?: string | null
          data_expiracao?: string | null
          departamento?: string | null
          email_usuario?: string | null
          empresa_id?: string
          id?: string
          integration_connection_id?: string | null
          integration_signals?: Json | null
          justificativa?: string | null
          nivel_privilegio?: string | null
          nome_usuario?: string
          observacoes?: string | null
          origem?: string | null
          origem_id?: string | null
          sincronizado_em?: string | null
          sistema_id?: string
          tipo_acesso?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sistemas_usuarios_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sistemas_usuarios_integration_connection_id_fkey"
            columns: ["integration_connection_id"]
            isOneToOne: false
            referencedRelation: "integration_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sistemas_usuarios_sistema_id_fkey"
            columns: ["sistema_id"]
            isOneToOne: false
            referencedRelation: "sistemas_privilegiados"
            referencedColumns: ["id"]
          },
        ]
      }
      system_modules: {
        Row: {
          created_at: string
          description: string | null
          display_name: string
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          order_index: number | null
          parent_module_id: string | null
          route_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_name: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          order_index?: number | null
          parent_module_id?: string | null
          route_path?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          order_index?: number | null
          parent_module_id?: string | null
          route_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_modules_parent_module_id_fkey"
            columns: ["parent_module_id"]
            isOneToOne: false
            referencedRelation: "system_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      temporary_passwords: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          is_temporary: boolean | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_temporary?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_temporary?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      trial_reminders_sent: {
        Row: {
          empresa_id: string
          id: string
          milestone: string
          recipient_email: string | null
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          empresa_id: string
          id?: string
          milestone: string
          recipient_email?: string | null
          sent_at?: string
        }
        Update: {
          empresa_id?: string
          id?: string
          milestone?: string
          recipient_email?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trial_reminders_sent_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_center: {
        Row: {
          ativo: boolean
          contato_email: string | null
          descricao: string | null
          empresa_id: string
          framework_ids: string[]
          slug: string
          titulo: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          contato_email?: string | null
          descricao?: string | null
          empresa_id: string
          framework_ids?: string[]
          slug: string
          titulo?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          contato_email?: string | null
          descricao?: string | null
          empresa_id?: string
          framework_ids?: string[]
          slug?: string
          titulo?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      universal_controls: {
        Row: {
          code: string
          created_at: string
          description: string
          description_en: string
          domain: string
          id: string
          name: string
          name_en: string
          status: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description: string
          description_en: string
          domain: string
          id?: string
          name: string
          name_en: string
          status?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          description_en?: string
          domain?: string
          id?: string
          name?: string
          name_en?: string
          status?: string
        }
        Relationships: []
      }
      user_invitation_reminders: {
        Row: {
          created_at: string
          empresa_id: string
          id: string
          last_reminder_sent: string | null
          next_reminder_due: string | null
          reminder_count: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empresa_id: string
          id?: string
          last_reminder_sent?: string | null
          next_reminder_due?: string | null
          reminder_count?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          empresa_id?: string
          id?: string
          last_reminder_sent?: string | null
          next_reminder_due?: string | null
          reminder_count?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_invitation_reminders_user_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_module_permissions: {
        Row: {
          can_access: boolean | null
          can_create: boolean | null
          can_delete: boolean | null
          can_read: boolean | null
          can_update: boolean | null
          created_at: string
          granted_at: string | null
          granted_by: string | null
          id: string
          module_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_access?: boolean | null
          can_create?: boolean | null
          can_delete?: boolean | null
          can_read?: boolean | null
          can_update?: boolean | null
          created_at?: string
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          module_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          can_access?: boolean | null
          can_create?: boolean | null
          can_delete?: boolean | null
          can_read?: boolean | null
          can_update?: boolean | null
          created_at?: string
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          module_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_module_permissions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "system_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      denuncias_configuracoes_public: {
        Row: {
          ativo: boolean | null
          empresa_id: string | null
          id: string | null
          permitir_anonimas: boolean | null
          politica_privacidade: string | null
          requerer_email: boolean | null
          texto_apresentacao: string | null
          token_publico: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          empresa_id?: string | null
          id?: string | null
          permitir_anonimas?: boolean | null
          politica_privacidade?: string | null
          requerer_email?: boolean | null
          texto_apresentacao?: string | null
          token_publico?: string | null
        }
        Update: {
          ativo?: boolean | null
          empresa_id?: string | null
          id?: string | null
          permitir_anonimas?: boolean | null
          politica_privacidade?: string | null
          requerer_email?: boolean | null
          texto_apresentacao?: string | null
          token_publico?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "denuncias_configuracoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: true
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      akuris_virar_espaco: {
        Args: { p_espaco: string; p_plano_id: string; p_status_licenca: string }
        Returns: undefined
      }
      consultoria_arquivar_espaco: { Args: { p_espaco: string }; Returns: undefined }
      consultoria_carteira: {
        Args: Record<PropertyKey, never>
        Returns: {
          aderencia_media: number | null
          arquivado: boolean
          creditos_gastos: number
          empresa_id: string
          incidentes_abertos: number
          nome: string
          riscos_altos: number
          tarefas_atrasadas: number
          ultima_atividade: string | null
        }[]
      }
      consultoria_contexto: { Args: Record<PropertyKey, never>; Returns: Json }
      consultoria_criar_espaco: {
        Args: { p_jurisdicao: string; p_moeda: string; p_nome: string }
        Returns: string
      }
      consultoria_definir_acesso: {
        Args: {
          p_espaco: string
          p_permission_profile_id: string | null
          p_role: Database["public"]["Enums"]["user_role"]
          p_user: string
        }
        Returns: undefined
      }
      consultoria_exportar_espaco: { Args: { p_espaco: string }; Returns: Json }
      consultoria_trazer_de_volta: { Args: { p_user: string }; Returns: undefined }
      saldo_creditos_ia: { Args: Record<PropertyKey, never>; Returns: Json }
      consultoria_equipa: {
        Args: { p_espaco: string }
        Returns: {
          acesso_perfil_id: string | null
          acesso_role: Database["public"]["Enums"]["user_role"] | null
          e_admin_da_casa: boolean
          email: string
          nome: string
          user_id: string
        }[]
      }
      consultoria_reativar_espaco: { Args: { p_espaco: string }; Returns: undefined }
      consultoria_remover_acesso: {
        Args: { p_espaco: string; p_user: string }
        Returns: undefined
      }
      e_consultoria: { Args: { p_empresa: string }; Returns: boolean }
      empresa_pagadora: { Args: { p_empresa: string }; Returns: string }
      entrar_empresa: { Args: { p_empresa_id: string }; Returns: Json }
      membros_do_espaco: { Args: { p_empresa: string }; Returns: string[] }
      usuarios_da_empresa: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          foto_url: string
          nome: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }[]
      }
      aceitar_risco_sugerido: {
        Args: { p_descricao: string; p_id: string; p_nome: string }
        Returns: string
      }
      activate_mfa_code_issue: {
        Args: { p_code_id: string; p_user_id: string }
        Returns: boolean
      }
      agendar_envio_relatorios: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      agendar_expurgo_denuncias: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      agendar_lembretes_diarios: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      agendar_lembretes_tarefas_projeto: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      agendar_orientacoes_requisitos: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      apply_default_permissions_for_user: {
        Args: { user_id_param: string }
        Returns: undefined
      }
      apply_permission_profile: {
        Args: { _profile_id: string; _user_id: string }
        Returns: undefined
      }
      arquivar_risco: {
        Args: { p_motivo?: string; p_risco_id: string }
        Returns: undefined
      }
      assessment_pertence_empresa: {
        Args: { assessment_id: string }
        Returns: boolean
      }
      atribuir_responsavel_framework: {
        Args: {
          p_aplicar_requisitos?: boolean
          p_framework_id: string
          p_user_id: string
        }
        Returns: number
      }
      auditoria_item_pertence_empresa: {
        Args: { item_id: string }
        Returns: boolean
      }
      auditoria_pertence_empresa: {
        Args: { auditoria_id: string }
        Returns: boolean
      }
      avisar_o_comite: {
        Args: {
          p_denuncia_id: string
          p_marco: string
          p_mensagem: string
          p_tipo: string
          p_titulo: string
        }
        Returns: number
      }
      calculate_due_diligence_score: {
        Args: { assessment_id_param: string }
        Returns: undefined
      }
      can_access_projeto: { Args: { _projeto_id: string }; Returns: boolean }
      can_access_tarefa: { Args: { _tarefa_id: string }; Returns: boolean }
      can_update_assessment_via_token: {
        Args: { assessment_link_token: string }
        Returns: boolean
      }
      categoria_biblioteca_nome: {
        Args: { _categoria: string }
        Returns: string
      }
      chave_credenciais_integracao: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      check_company_user_limit: { Args: { _empresa_id: string }; Returns: Json }
      check_trial_expiration: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cifrar_credenciais: { Args: { p_claro: string }; Returns: string }
      cleanup_expired_mfa_codes: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      compliance_evaluation_snapshot: {
        Args: { p_empresa: string; p_evaluation: string }
        Returns: Json
      }
      compliance_module_context: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      compliance_record_review: {
        Args: {
          p_evaluation: string
          p_kind: string
          p_plan?: string
          p_reason: string
          p_request?: string
          p_until?: string
        }
        Returns: string
      }
      compliance_review_state: { Args: { p_evaluation: string }; Returns: Json }
      confirmar_ata_reuniao: {
        Args: { p_reuniao_id: string; p_tracking_hash: string }
        Returns: Json
      }
      confirmar_ficheiros_apagados: {
        Args: { p_erro?: string; p_ids: string[] }
        Returns: number
      }
      consult_denuncia_publica: {
        Args: {
          p_empresa_slug: string
          p_protocolo: string
          p_tracking_hash: string
        }
        Returns: Json
      }
      consultar_solicitacao_privacidade_publica: {
        Args: { p_email: string; p_protocolo: string; p_slug: string }
        Returns: {
          data_resposta: string
          data_solicitacao: string
          prazo_resposta: string
          prorrogada_ate: string
          status: string
          tipo_solicitacao: string
        }[]
      }
      consume_ai_credit: {
        Args: {
          p_descricao?: string
          p_empresa_id: string
          p_funcionalidade: string
          p_user_id: string
        }
        Returns: boolean
      }
      consume_ai_credit_idempotente: {
        Args: {
          p_descricao?: string
          p_empresa_id: string
          p_funcionalidade: string
          p_idempotency_key: string
          p_user_id: string
        }
        Returns: Json
      }
      consume_contact_form_attempt: {
        Args: { p_fingerprint_hash: string }
        Returns: boolean
      }
      consume_password_reset_attempt: {
        Args: { p_fingerprint_hash: string; p_max_attempts?: number }
        Returns: boolean
      }
      consume_public_registration_attempt: {
        Args: { p_fingerprint_hash: string }
        Returns: boolean
      }
      consume_security_rate_limit: {
        Args: {
          p_fingerprint_hash: string
          p_max_requests: number
          p_scope: string
          p_window_seconds: number
        }
        Returns: boolean
      }
      conta_privilegiada_pertence_empresa: {
        Args: { conta_id: string }
        Returns: boolean
      }
      contrato_pertence_empresa: {
        Args: { contrato_id: string }
        Returns: boolean
      }
      controle_pertence_empresa: {
        Args: { controle_id: string }
        Returns: boolean
      }
      convites_elegiveis_lembrete: {
        Args: { p_empresa_id?: string; p_user_id?: string }
        Returns: {
          created_at: string
          email: string
          empresa_id: string
          empresa_nome: string
          nome: string
          user_id: string
        }[]
      }
      create_access_review: {
        Args: { p_data: Json; p_empresa_id: string }
        Returns: {
          contas_aprovadas: number
          contas_revisadas: number
          contas_revogadas: number
          created_at: string
          created_by: string
          data_conclusao: string | null
          data_criacao: string
          data_inicio: string
          data_limite: string
          descricao: string | null
          empresa_id: string
          id: string
          link_token: string | null
          nome_revisao: string
          observacoes: string | null
          responsavel_revisao: string
          sistema_id: string
          status: string
          tipo_revisao: string
          total_contas: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "access_reviews"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_api_key_secure: {
        Args: { p_nome: string; p_permissoes?: string[]; p_rate_limit?: number }
        Returns: {
          api_key: string
          id: string
          prefixo: string
        }[]
      }
      create_audit_log:
        | {
            Args: {
              p_action: string
              p_changed_fields?: string[]
              p_new_values?: Json
              p_old_values?: Json
              p_record_id: string
              p_table_name: string
            }
            Returns: undefined
          }
        | {
            Args: {
              p_action: string
              p_changed_fields: string[]
              p_empresa_id: string
              p_new_values: Json
              p_old_values: Json
              p_record_id: string
              p_table_name: string
            }
            Returns: undefined
          }
      create_denuncia_publica: {
        Args: {
          p_anonima: boolean
          p_categoria_id: string
          p_client_ip: unknown
          p_data_ocorrencia: string
          p_denunciante_email: string
          p_denunciante_nome: string
          p_denunciante_telefone: string
          p_descricao: string
          p_empresa_slug: string
          p_evidencias_descricao: string
          p_fingerprint_hash: string
          p_local_ocorrencia: string
          p_nivel_identificacao?: string
          p_politica_aceita: boolean
          p_testemunhas: string
          p_titulo: string
          p_tracking_hash: string
          p_user_agent: string
        }
        Returns: {
          empresa_id: string
          id: string
          protocolo: string
        }[]
      }
      create_inbound_webhook_secure: {
        Args: {
          p_descricao: string
          p_modulo_destino: string
          p_nome: string
          p_tipo_evento: string
        }
        Returns: {
          id: string
          token_prefix: string
          webhook_token: string
        }[]
      }
      criar_denuncia_manual: {
        Args: {
          p_anonima?: boolean
          p_categoria_id?: string
          p_data_ocorrencia?: string
          p_denunciante_telefone?: string
          p_descricao: string
          p_email_denunciante?: string
          p_empresa_id: string
          p_evidencias_descricao?: string
          p_gravidade?: string
          p_local_ocorrencia?: string
          p_nome_denunciante?: string
          p_status?: string
          p_testemunhas?: string
          p_titulo: string
        }
        Returns: {
          id: string
          protocolo: string
          token_publico: string
        }[]
      }
      criar_matriz_com_configuracao: {
        Args: {
          p_apetite_score?: number
          p_descricao: string
          p_escala_impacto: Json
          p_escala_probabilidade: Json
          p_matriz_id?: string
          p_metodo_calculo?: string
          p_niveis_risco: Json
          p_nome: string
        }
        Returns: string
      }
      criar_notificacao: {
        Args: {
          p_link_to?: string
          p_message: string
          p_metadata?: Json
          p_title: string
          p_type?: string
          p_user_id: string
        }
        Returns: string
      }
      criar_solicitacao_privacidade_publica: {
        Args: {
          p_dados_solicitados: string
          p_dados_titular: Json
          p_justificativa?: string
          p_slug: string
          p_tipo: string
        }
        Returns: string
      }
      criar_tratamento_ropa_completo: {
        Args: {
          p_ativos_ids: string[]
          p_bases?: Json
          p_dados_ids: string[]
          p_empresa_id: string
          p_exercicio_id: string
          p_payload: Json
        }
        Returns: string
      }
      dados_pessoais_pertence_empresa: {
        Args: { dados_id: string }
        Returns: boolean
      }
      dd_eh_nao_aplicavel: {
        Args: { p_config: Json; p_resposta: string }
        Returns: boolean
      }
      dd_nota_da_resposta: {
        Args: {
          p_arquivo: string
          p_config: Json
          p_opcoes: Json
          p_resposta: string
          p_tipo: string
        }
        Returns: number
      }
      dd_reivindicar_parecer: {
        Args: { p_assessment_id: string }
        Returns: boolean
      }
      denuncia_pertence_empresa: {
        Args: { denuncia_id: string }
        Returns: boolean
      }
      denuncias_vencidas_com_ficheiros: {
        Args: Record<PropertyKey, never>
        Returns: {
          caminhos: string[]
          denuncia_id: string
        }[]
      }
      descartar_risco_sugerido: {
        Args: { p_ate?: string; p_id: string; p_motivo: string }
        Returns: undefined
      }
      destinatario_do_aviso_ao_denunciante: {
        Args: { p_denuncia_id: string }
        Returns: Json
      }
      documento_pertence_empresa: {
        Args: { documento_id: string }
        Returns: boolean
      }
      e_do_comite_denuncias: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      eficacia_dos_controles: {
        Args: { p_empresa_id: string }
        Returns: {
          amostra_excecoes: number
          amostra_total: number
          atestado_em: string
          atestado_por: string
          controle_id: string
          data_teste: string
          eficacia_desenho: string
          eficacia_operacional: string
          resultado: string
          testador_id: string
          ultimo_teste_id: string
        }[]
      }
      empresas_do_canal: {
        Args: Record<PropertyKey, never>
        Returns: {
          empresa_id: string
          nome: string
          propria: boolean
        }[]
      }
      estornar_ai_credit: {
        Args: { p_empresa_id: string; p_idempotency_key: string }
        Returns: boolean
      }
      evaluation_pertence_empresa: {
        Args: { evaluation_id: string }
        Returns: boolean
      }
      evidence_analysis_claim: {
        Args: {
          p_empresa: string
          p_hash: string
          p_key: string
          p_requirement: string
          p_user: string
          p_version: string
        }
        Returns: Json
      }
      evidence_analysis_finish: {
        Args: {
          p_attempt: number
          p_checkpoint?: Json
          p_error?: string
          p_id: string
          p_result?: Json
          p_status: string
        }
        Returns: undefined
      }
      executar_rotina_agendada: {
        Args: { p_dry_run?: boolean; p_rotina: string }
        Returns: number
      }
      exige_empresa_da_sessao: {
        Args: { p_empresa_id: string }
        Returns: undefined
      }
      expirar_aceites_riscos: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      expurgar_denuncias_vencidas: {
        Args: Record<PropertyKey, never>
        Returns: {
          apagadas: number
          empresa_id: string
        }[]
      }
      ficheiros_por_apagar: {
        Args: { p_limite?: number }
        Returns: {
          caminho: string
          id: string
        }[]
      }
      finalizar_rotina_agendada: {
        Args: { p_id: string; p_resumo?: Json; p_sucesso: boolean }
        Returns: boolean
      }
      finalize_access_review: { Args: { p_review_id: string }; Returns: Json }
      finalize_denuncia_attachment: {
        Args: {
          p_mime_type: string
          p_original_name: string
          p_protocolo: string
          p_size: number
          p_storage_path: string
          p_tracking_hash: string
        }
        Returns: string
      }
      find_registration_auth_user: {
        Args: { p_email: string }
        Returns: string
      }
      gap_calcula_score_framework: {
        Args: { p_empresa_id: string; p_framework_id: string }
        Returns: {
          avaliados: number
          score: number
          total_requisitos: number
        }[]
      }
      gap_empresa_autorizada: {
        Args: { p_empresa_id: string }
        Returns: string
      }
      gap_propostas_de_heranca: {
        Args: { p_empresa_id: string; p_framework_alvo: string }
        Returns: {
          origem_codigo: string
          origem_framework: string
          origem_id: string
          origem_status: string
          relacao: string
          requisito_codigo: string
          requisito_id: string
          requisito_titulo: string
          status_proposto: string
        }[]
      }
      gap_reuso_do_framework: {
        Args: { p_empresa_id: string; p_framework_alvo: string }
        Returns: {
          com_equivalente: number
          percentagem: number
          requisitos: number
        }[]
      }
      generate_temp_password: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      gerar_protocolo_denuncia: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      gerar_token_publico: { Args: Record<PropertyKey, never>; Returns: string }
      gerar_token_revisao: { Args: Record<PropertyKey, never>; Returns: string }
      get_assessment_empresa_info: {
        Args: { p_token: string }
        Returns: {
          assessment_id: string
          data_expiracao: string
          empresa_id: string
          empresa_logo_url: string
          empresa_nome: string
        }[]
      }
      get_canal_config_publica: {
        Args: { p_empresa_id: string }
        Returns: {
          avisar_denunciante_por_email: boolean
          cor_destaque: string
          id: string
          idioma_padrao: string
          nome_exibicao: string
          orgao_externo_nome: string
          orgao_externo_url: string
          permitir_anonimas: boolean
          permitir_reuniao: boolean
          politica_privacidade: string
          prazo_acusacao_dias: number
          prazo_retorno_dias: number
          requerer_email: boolean
          retencao_meses: number
          texto_apresentacao: string
          texto_retaliacao: string
        }[]
      }
      get_denuncia_config_publica: {
        Args: { p_empresa_id: string }
        Returns: {
          empresa_id: string
          permitir_anonimas: boolean
          politica_privacidade: string
          texto_apresentacao: string
        }[]
      }
      get_denuncias_categorias_publicas: {
        Args: { p_empresa_id: string }
        Returns: {
          cor: string
          descricao: string
          id: string
          nome: string
        }[]
      }
      get_empresa_by_slug: { Args: { empresa_slug: string }; Returns: string }
      get_empresa_publica_por_slug: {
        Args: { p_slug: string }
        Returns: {
          canal_ativo: boolean
          id: string
          logo_url: string
          nome: string
          slug: string
        }[]
      }
      get_empresa_publica_por_token: {
        Args: { p_token: string }
        Returns: {
          canal_ativo: boolean
          id: string
          logo_url: string
          nome: string
          slug: string
        }[]
      }
      get_profiles_by_text_ids: {
        Args: { text_ids: string[] }
        Returns: {
          foto_url: string
          nome: string
          user_id: string
        }[]
      }
      get_trust_center_publico: { Args: { _slug: string }; Returns: Json }
      get_user_empresa_id:
        | { Args: Record<PropertyKey, never>; Returns: string }
        | { Args: { _user_id: string }; Returns: string }
      has_admin_role: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_super_admin_role: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_valid_mfa_session:
        | { Args: Record<PropertyKey, never>; Returns: boolean }
        | { Args: { _user_id: string }; Returns: boolean }
      importar_riscos_biblioteca: {
        Args: { codigos: string[]; mapear_controlos?: boolean }
        Returns: Json
      }
      incidente_pertence_empresa: {
        Args: { incidente_id: string }
        Returns: boolean
      }
      iniciar_rotina_agendada: { Args: { p_rotina: string }; Returns: string }
      integracao_registrar_riscos: {
        Args: {
          p_achados: Json
          p_cobertas: string[]
          p_connection: string
          p_empresa: string
          p_provider: string
        }
        Returns: number
      }
      integration_change_state: {
        Args: { p_action: string; p_empresa: string; p_id: string }
        Returns: undefined
      }
      integration_claim: {
        Args: { p_run?: string }
        Returns: {
          attempt: number
          available_at: string
          connection_id: string
          created_at: string
          empresa_id: string
          error_code: string | null
          evidence_id: string | null
          finished_at: string | null
          id: string
          lease_until: string | null
          progress_done: number | null
          progress_total: number | null
          resource_count: number
          started_at: string | null
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "integration_runs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      integration_configure: {
        Args: {
          p_empresa: string
          p_frequency: string
          p_id: string
          p_region?: string
          p_scope: string[]
          p_scope_explicit?: boolean
          p_system?: string
        }
        Returns: undefined
      }
      integration_dispatch_tick: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      integration_enqueue: {
        Args: { p_empresa: string; p_id: string }
        Returns: string
      }
      integration_finish_run: {
        Args: {
          p_attempt: number
          p_count: number
          p_error: string
          p_evidence?: Json
          p_retry_at?: string
          p_run: string
          p_status: string
        }
        Returns: boolean
      }
      integration_import_accounts: {
        Args: { p_attempt: number; p_rows: Json; p_run: string }
        Returns: number
      }
      integration_import_module: {
        Args: {
          p_empresa: string
          p_id: string
          p_module: string
          p_periodic?: boolean
        }
        Returns: Json
      }
      integration_purge_module: {
        Args: {
          p_dry_run?: boolean
          p_empresa: string
          p_id: string
          p_module: string
        }
        Returns: Json
      }
      integration_read_credentials: {
        Args: { p_empresa: string; p_id: string }
        Returns: Json
      }
      integration_read_delegated: {
        Args: { p_connection: string; p_empresa: string }
        Returns: Json
      }
      integration_schedule_due: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      integration_scheduler_ready: {
        Args: { p_token_sha256: string }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin_or_super_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_projeto_member: {
        Args: { _projeto_id: string; _user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      issue_mfa_code: {
        Args: { p_code_hash: string; p_user_id: string }
        Returns: {
          code_id: string
          expires_at: string
          status: string
        }[]
      }
      issue_session_mfa_code: {
        Args: {
          p_auth_session_id: string
          p_code_hash: string
          p_user_id: string
        }
        Returns: {
          code_id: string
          expires_at: string
          retry_after: number
          status: string
        }[]
      }
      ler_credenciais_integracao: {
        Args: { p_config_id: string }
        Returns: string
      }
      marcar_notificacoes_lidas: {
        Args: { p_chaves: string[] }
        Returns: number
      }
      matriz_pertence_empresa: { Args: { matriz_id: string }; Returns: boolean }
      modulos_da_empresa: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      notificar_do_sistema: {
        Args: {
          p_link_to?: string
          p_message: string
          p_metadata?: Json
          p_title: string
          p_type?: string
          p_user_id: string
        }
        Returns: string
      }
      obter_centro_privacidade: {
        Args: { p_empresa_id: string }
        Returns: Json
      }
      podar_notificacoes_lidas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      pode_ver_denuncia: { Args: { p_denuncia_id: string }; Returns: boolean }
      politica_privacidade_padrao: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      portal_privacidade_publico: {
        Args: { p_slug: string }
        Returns: {
          contato_dpo: string
          empresa_nome: string
          introducao: string
          jurisdicao: string
          titulo: string
        }[]
      }
      prever_expurgo_denuncias: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      processar_alertas_privacidade: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      projeto_pertence_empresa: {
        Args: { _projeto_id: string }
        Returns: boolean
      }
      projeto_tarefa_avisa_responsavel: {
        Args: { p_body: Json }
        Returns: undefined
      }
      provision_user_registration: {
        Args: {
          p_actor_id: string
          p_email: string
          p_empresa_id: string
          p_new_auth?: boolean
          p_nome: string
          p_permission_profile_id: string
          p_role: Database["public"]["Enums"]["user_role"]
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      provisionar_canal_denuncia: {
        Args: { p_empresa_id: string }
        Returns: undefined
      }
      proxima_data_por_frequencia: {
        Args: { _base: string; _freq: string }
        Returns: string
      }
      regulatory_cra_triage: { Args: { a: Json }; Returns: Json }
      regulatory_create_action: {
        Args: {
          p_description: string
          p_due: string
          p_finding: string
          p_owner: string
          p_title: string
        }
        Returns: string
      }
      regulatory_is_organization_requirement: {
        Args: { p_framework: string; p_requirement: string }
        Returns: boolean
      }
      regulatory_readiness: { Args: { p_assessment: string }; Returns: Json }
      requirement_pertence_empresa: {
        Args: { requirement_id: string }
        Returns: boolean
      }
      resolver_categoria_biblioteca: {
        Args: { _categoria: string; _empresa_id: string }
        Returns: string
      }
      review_pertence_empresa: {
        Args: { review_id_param: string }
        Returns: boolean
      }
      revoke_my_mfa_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      revoke_other_mfa_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      risco_avaliar: {
        Args: {
          p_empresa_id: string
          p_impacto: number
          p_probabilidade: number
        }
        Returns: {
          nivel: string
          score: number
          severidade: string
        }[]
      }
      risco_avaliar_na_matriz: {
        Args: {
          p_impacto: number
          p_matriz_id: string
          p_probabilidade: number
        }
        Returns: {
          nivel: string
          score: number
          severidade: string
        }[]
      }
      risco_escala_numero: { Args: { p_valor: string }; Returns: number }
      risco_matriz_vigente: {
        Args: { p_empresa_id: string }
        Returns: {
          apetite_score: number
          escala_impacto: Json
          escala_probabilidade: Json
          matriz_id: string
          metodo_calculo: string
          niveis_risco: Json
        }[]
      }
      risco_pertence_empresa: { Args: { risco_id: string }; Returns: boolean }
      risco_severidade_da_faixa: {
        Args: { p_niveis: Json; p_nivel: string }
        Returns: string
      }
      riscos_previsao_reclassificacao: {
        Args: { p_metodo_calculo?: string; p_niveis_risco: Json }
        Returns: {
          codigo: string
          nivel_atual: string
          nivel_novo: string
          nome: string
          risco_id: string
        }[]
      }
      riscos_recalcular: { Args: Record<PropertyKey, never>; Returns: number }
      riscos_recalcular_empresa: {
        Args: { p_empresa_id: string }
        Returns: number
      }
      ropa_chave_da_base_legal: { Args: { p_texto: string }; Returns: string }
      ropa_pertence_empresa: { Args: { ropa_id: string }; Returns: boolean }
      salvar_linha_base_projeto: {
        Args: { _projeto_id: string }
        Returns: number
      }
      salvar_tratamento_risco: {
        Args: {
          p_custo: number
          p_data_inicio: string
          p_descricao: string
          p_eficacia: string
          p_prazo: string
          p_responsavel: string
          p_risco_id: string
          p_status: string
          p_tipo_tratamento: string
          p_tratamento_id: string
        }
        Returns: string
      }
      semear_comite_denuncias: {
        Args: { p_empresa_id: string }
        Returns: number
      }
      setup_link_status: { Args: { _token_hash: string }; Returns: boolean }
      severidade_canonica: { Args: { p_valor: string }; Returns: string }
      sistema_do_diretorio: {
        Args: { p_categoria?: string; p_empresa_id: string; p_nome: string }
        Returns: string
      }
      solicitar_reuniao_denuncia: {
        Args: {
          p_denuncia_id: string
          p_modalidade: string
          p_preferencia: string
          p_tracking_hash: string
        }
        Returns: Json
      }
      somar_dias_uteis: {
        Args: { p_dias: number; p_inicio: string }
        Returns: string
      }
      substituir_bases_ropa: {
        Args: { p_bases: Json; p_ropa_id: string }
        Returns: undefined
      }
      touch_api_key_usage: { Args: { p_key_id: string }; Returns: undefined }
      touch_inbound_webhook_usage: {
        Args: { p_webhook_id: string }
        Returns: undefined
      }
      unaccent_immutable_fallback: { Args: { p_text: string }; Returns: string }
      usuario_tem_permissao_modulo: {
        Args: { p_acao?: string; p_modulo: string }
        Returns: boolean
      }
      validate_denuncia_token: { Args: { p_token: string }; Returns: string }
      verify_mfa_code_attempt: {
        Args: { p_code_hash: string; p_user_id: string }
        Returns: {
          remaining_attempts: number
          session_expires_at: string
          status: string
        }[]
      }
      verify_session_mfa_code_attempt: {
        Args: {
          p_auth_session_id: string
          p_code_hash: string
          p_user_id: string
        }
        Returns: {
          remaining_attempts: number
          session_expires_at: string
          status: string
        }[]
      }
      vigiar_prazos_denuncias: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      app_role: "user" | "admin" | "super_admin"
      projeto_dependencia_tipo: "FS" | "SS" | "FF" | "SF"
      projeto_membro_papel: "owner" | "admin" | "membro" | "viewer"
      projeto_status: "ativo" | "pausado" | "concluido" | "arquivado"
      projeto_tarefa_prioridade: "baixa" | "media" | "alta" | "critica"
      projeto_vinculo_entidade:
        | "risco"
        | "controle"
        | "incidente"
        | "auditoria"
        | "auditoria_item"
        | "gap_requirement"
        | "gap_assessment"
        | "contrato"
        | "fornecedor"
        | "due_diligence"
        | "documento"
        | "ativo"
        | "denuncia"
        | "plano_acao"
        | "dados_pessoais"
        | "conta_privilegiada"
        | "continuidade"
      user_role: "super_admin" | "admin" | "user" | "readonly"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["user", "admin", "super_admin"],
      projeto_dependencia_tipo: ["FS", "SS", "FF", "SF"],
      projeto_membro_papel: ["owner", "admin", "membro", "viewer"],
      projeto_status: ["ativo", "pausado", "concluido", "arquivado"],
      projeto_tarefa_prioridade: ["baixa", "media", "alta", "critica"],
      projeto_vinculo_entidade: [
        "risco",
        "controle",
        "incidente",
        "auditoria",
        "auditoria_item",
        "gap_requirement",
        "gap_assessment",
        "contrato",
        "fornecedor",
        "due_diligence",
        "documento",
        "ativo",
        "denuncia",
        "plano_acao",
        "dados_pessoais",
        "conta_privilegiada",
        "continuidade",
      ],
      user_role: ["super_admin", "admin", "user", "readonly"],
    },
  },
} as const
