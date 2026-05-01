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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      anexos: {
        Row: {
          caminho_storage: string
          created_at: string
          diagnostico_id: string | null
          id: string
          mentorado_id: string
          nome_arquivo: string
          tamanho: number | null
          tipo_mime: string | null
          uploaded_by: string | null
        }
        Insert: {
          caminho_storage: string
          created_at?: string
          diagnostico_id?: string | null
          id?: string
          mentorado_id: string
          nome_arquivo: string
          tamanho?: number | null
          tipo_mime?: string | null
          uploaded_by?: string | null
        }
        Update: {
          caminho_storage?: string
          created_at?: string
          diagnostico_id?: string | null
          id?: string
          mentorado_id?: string
          nome_arquivo?: string
          tamanho?: number | null
          tipo_mime?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anexos_diagnostico_id_fkey"
            columns: ["diagnostico_id"]
            isOneToOne: false
            referencedRelation: "diagnosticos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anexos_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      aniversariantes_registros: {
        Row: {
          ano: number
          brinde_enviado: boolean
          created_at: string
          descricao_brinde: string | null
          id: string
          mensagem_whatsapp: boolean
          mentorado_id: string
          observacoes: string | null
          registrado_por: string | null
          socio_id: string
          updated_at: string
          valor_brinde: number | null
        }
        Insert: {
          ano: number
          brinde_enviado?: boolean
          created_at?: string
          descricao_brinde?: string | null
          id?: string
          mensagem_whatsapp?: boolean
          mentorado_id: string
          observacoes?: string | null
          registrado_por?: string | null
          socio_id: string
          updated_at?: string
          valor_brinde?: number | null
        }
        Update: {
          ano?: number
          brinde_enviado?: boolean
          created_at?: string
          descricao_brinde?: string | null
          id?: string
          mensagem_whatsapp?: boolean
          mentorado_id?: string
          observacoes?: string | null
          registrado_por?: string | null
          socio_id?: string
          updated_at?: string
          valor_brinde?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "aniversariantes_registros_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aniversariantes_registros_socio_id_fkey"
            columns: ["socio_id"]
            isOneToOne: false
            referencedRelation: "socios"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_pagamentos: {
        Row: {
          ano: number
          colaborador_id: string
          comissao: number
          comprovante_path: string | null
          created_at: string
          id: string
          mes: number
          nf_emitida: boolean
          observacao: string | null
          pago: boolean
          pago_em: string | null
          pago_por: string | null
          salario_base: number
          updated_at: string
        }
        Insert: {
          ano: number
          colaborador_id: string
          comissao?: number
          comprovante_path?: string | null
          created_at?: string
          id?: string
          mes: number
          nf_emitida?: boolean
          observacao?: string | null
          pago?: boolean
          pago_em?: string | null
          pago_por?: string | null
          salario_base?: number
          updated_at?: string
        }
        Update: {
          ano?: number
          colaborador_id?: string
          comissao?: number
          comprovante_path?: string | null
          created_at?: string
          id?: string
          mes?: number
          nf_emitida?: boolean
          observacao?: string | null
          pago?: boolean
          pago_em?: string | null
          pago_por?: string | null
          salario_base?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_pagamentos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      colaborador_salario_historico: {
        Row: {
          cargo_novo: string | null
          colaborador_id: string
          created_at: string
          created_by: string | null
          data_inicio: string
          id: string
          motivo: string | null
          observacao: string | null
          senioridade_nova: string | null
          valor: number
        }
        Insert: {
          cargo_novo?: string | null
          colaborador_id: string
          created_at?: string
          created_by?: string | null
          data_inicio: string
          id?: string
          motivo?: string | null
          observacao?: string | null
          senioridade_nova?: string | null
          valor: number
        }
        Update: {
          cargo_novo?: string | null
          colaborador_id?: string
          created_at?: string
          created_by?: string | null
          data_inicio?: string
          id?: string
          motivo?: string | null
          observacao?: string | null
          senioridade_nova?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "colaborador_salario_historico_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      colaboradores: {
        Row: {
          area: string | null
          cargo: string | null
          chave_pix: string | null
          cnpj: string | null
          cpf: string | null
          created_at: string
          created_by: string | null
          data_entrada: string
          data_nascimento: string | null
          data_saida: string | null
          email: string
          endereco: string | null
          id: string
          lider_id: string | null
          motivo_desligamento: string | null
          nome: string
          observacoes: string | null
          rg: string | null
          salario_atual: number
          senioridade: string | null
          status: string
          tipo_contrato: string
          updated_at: string
          user_id: string | null
          vinculo: string
          zapsign_contrato_status: string | null
          zapsign_contrato_token: string | null
          zapsign_distrato_status: string | null
          zapsign_distrato_token: string | null
        }
        Insert: {
          area?: string | null
          cargo?: string | null
          chave_pix?: string | null
          cnpj?: string | null
          cpf?: string | null
          created_at?: string
          created_by?: string | null
          data_entrada: string
          data_nascimento?: string | null
          data_saida?: string | null
          email: string
          endereco?: string | null
          id?: string
          lider_id?: string | null
          motivo_desligamento?: string | null
          nome: string
          observacoes?: string | null
          rg?: string | null
          salario_atual?: number
          senioridade?: string | null
          status?: string
          tipo_contrato?: string
          updated_at?: string
          user_id?: string | null
          vinculo?: string
          zapsign_contrato_status?: string | null
          zapsign_contrato_token?: string | null
          zapsign_distrato_status?: string | null
          zapsign_distrato_token?: string | null
        }
        Update: {
          area?: string | null
          cargo?: string | null
          chave_pix?: string | null
          cnpj?: string | null
          cpf?: string | null
          created_at?: string
          created_by?: string | null
          data_entrada?: string
          data_nascimento?: string | null
          data_saida?: string | null
          email?: string
          endereco?: string | null
          id?: string
          lider_id?: string | null
          motivo_desligamento?: string | null
          nome?: string
          observacoes?: string | null
          rg?: string | null
          salario_atual?: number
          senioridade?: string | null
          status?: string
          tipo_contrato?: string
          updated_at?: string
          user_id?: string | null
          vinculo?: string
          zapsign_contrato_status?: string | null
          zapsign_contrato_token?: string | null
          zapsign_distrato_status?: string | null
          zapsign_distrato_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_lider_id_fkey"
            columns: ["lider_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      contrato_bonus: {
        Row: {
          concluido: boolean
          concluido_em: string | null
          contrato_id: string
          created_at: string
          descricao: string | null
          id: string
          mentorado_id: string
          tipo: string
          updated_at: string
        }
        Insert: {
          concluido?: boolean
          concluido_em?: string | null
          contrato_id: string
          created_at?: string
          descricao?: string | null
          id?: string
          mentorado_id: string
          tipo: string
          updated_at?: string
        }
        Update: {
          concluido?: boolean
          concluido_em?: string | null
          contrato_id?: string
          created_at?: string
          descricao?: string | null
          id?: string
          mentorado_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contrato_bonus_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contrato_bonus_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      contratos: {
        Row: {
          condicao_cancelamento: string | null
          condicao_comercial: string | null
          condicao_especial: string | null
          created_at: string
          data_compra: string
          forma_pagamento: string
          id: string
          link_contrato_assinado: string | null
          link_gravacao: string | null
          mentorado_id: string
          nome_vendedor: string | null
          observacoes: string | null
          produto_comprado: string
          updated_at: string
          valor_pago: number
          zapsign_doc_token: string | null
          zapsign_status: string | null
          zapsign_url: string | null
        }
        Insert: {
          condicao_cancelamento?: string | null
          condicao_comercial?: string | null
          condicao_especial?: string | null
          created_at?: string
          data_compra: string
          forma_pagamento?: string
          id?: string
          link_contrato_assinado?: string | null
          link_gravacao?: string | null
          mentorado_id: string
          nome_vendedor?: string | null
          observacoes?: string | null
          produto_comprado: string
          updated_at?: string
          valor_pago?: number
          zapsign_doc_token?: string | null
          zapsign_status?: string | null
          zapsign_url?: string | null
        }
        Update: {
          condicao_cancelamento?: string | null
          condicao_comercial?: string | null
          condicao_especial?: string | null
          created_at?: string
          data_compra?: string
          forma_pagamento?: string
          id?: string
          link_contrato_assinado?: string | null
          link_gravacao?: string | null
          mentorado_id?: string
          nome_vendedor?: string | null
          observacoes?: string | null
          produto_comprado?: string
          updated_at?: string
          valor_pago?: number
          zapsign_doc_token?: string | null
          zapsign_status?: string | null
          zapsign_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contratos_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      deleted_users: {
        Row: {
          deleted_at: string
          deleted_by: string | null
          deleted_by_email: string | null
          display_name: string | null
          email: string | null
          id: string
          last_sign_in_at: string | null
          original_user_id: string
          role: string | null
          user_created_at: string | null
          was_consultor: boolean | null
          was_mentor: boolean | null
        }
        Insert: {
          deleted_at?: string
          deleted_by?: string | null
          deleted_by_email?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          last_sign_in_at?: string | null
          original_user_id: string
          role?: string | null
          user_created_at?: string | null
          was_consultor?: boolean | null
          was_mentor?: boolean | null
        }
        Update: {
          deleted_at?: string
          deleted_by?: string | null
          deleted_by_email?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          last_sign_in_at?: string | null
          original_user_id?: string
          role?: string | null
          user_created_at?: string | null
          was_consultor?: boolean | null
          was_mentor?: boolean | null
        }
        Relationships: []
      }
      diagnosticos: {
        Row: {
          created_at: string
          data_diagnostico: string
          data_registro: string
          diagnostico: string
          dores: string[] | null
          expectativas: string | null
          feedbacks: string | null
          horas_duracao: number
          id: string
          link_gravacao: string | null
          mentorado_id: string
          realizado_por: string
          realizado_por_user_id: string | null
          resultados: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_diagnostico: string
          data_registro?: string
          diagnostico: string
          dores?: string[] | null
          expectativas?: string | null
          feedbacks?: string | null
          horas_duracao?: number
          id?: string
          link_gravacao?: string | null
          mentorado_id: string
          realizado_por: string
          realizado_por_user_id?: string | null
          resultados?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_diagnostico?: string
          data_registro?: string
          diagnostico?: string
          dores?: string[] | null
          expectativas?: string | null
          feedbacks?: string | null
          horas_duracao?: number
          id?: string
          link_gravacao?: string | null
          mentorado_id?: string
          realizado_por?: string
          realizado_por_user_id?: string | null
          resultados?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diagnosticos_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_atividades: {
        Row: {
          atividade: string
          concluida: boolean
          concluida_em: string | null
          created_at: string
          evento_id: string
          fase: string
          id: string
          ordem: number
          responsavel: string | null
        }
        Insert: {
          atividade: string
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          evento_id: string
          fase?: string
          id?: string
          ordem?: number
          responsavel?: string | null
        }
        Update: {
          atividade?: string
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          evento_id?: string
          fase?: string
          id?: string
          ordem?: number
          responsavel?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evento_atividades_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_convidados: {
        Row: {
          confirmado: boolean
          created_at: string
          data_confirmacao: string | null
          email: string | null
          empresa: string | null
          evento_id: string
          faturamento_anual: number | null
          id: string
          mentorado_id: string | null
          nome: string
          objetivo: string
          observacoes: string | null
          origem_convite: string | null
          pagou_ingresso: boolean
          presente: boolean
          quantidade_colaboradores: number | null
          telefone: string | null
          tipo: string
          valor_ingresso: number
        }
        Insert: {
          confirmado?: boolean
          created_at?: string
          data_confirmacao?: string | null
          email?: string | null
          empresa?: string | null
          evento_id: string
          faturamento_anual?: number | null
          id?: string
          mentorado_id?: string | null
          nome: string
          objetivo?: string
          observacoes?: string | null
          origem_convite?: string | null
          pagou_ingresso?: boolean
          presente?: boolean
          quantidade_colaboradores?: number | null
          telefone?: string | null
          tipo?: string
          valor_ingresso?: number
        }
        Update: {
          confirmado?: boolean
          created_at?: string
          data_confirmacao?: string | null
          email?: string | null
          empresa?: string | null
          evento_id?: string
          faturamento_anual?: number | null
          id?: string
          mentorado_id?: string | null
          nome?: string
          objetivo?: string
          observacoes?: string | null
          origem_convite?: string | null
          pagou_ingresso?: boolean
          presente?: boolean
          quantidade_colaboradores?: number | null
          telefone?: string | null
          tipo?: string
          valor_ingresso?: number
        }
        Relationships: [
          {
            foreignKeyName: "evento_convidados_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evento_convidados_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_cronograma: {
        Row: {
          created_at: string
          descricao: string
          dia: string
          evento_id: string
          hora_fim: string | null
          hora_inicio: string
          id: string
          ordem: number
          responsavel: string | null
        }
        Insert: {
          created_at?: string
          descricao: string
          dia: string
          evento_id: string
          hora_fim?: string | null
          hora_inicio: string
          id?: string
          ordem?: number
          responsavel?: string | null
        }
        Update: {
          created_at?: string
          descricao?: string
          dia?: string
          evento_id?: string
          hora_fim?: string | null
          hora_inicio?: string
          id?: string
          ordem?: number
          responsavel?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evento_cronograma_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_feedbacks: {
        Row: {
          comentario: string | null
          convidado_id: string | null
          created_at: string
          evento_id: string
          id: string
          nome_autor: string | null
          nota: number | null
          pontos_melhoria: string | null
          pontos_positivos: string | null
        }
        Insert: {
          comentario?: string | null
          convidado_id?: string | null
          created_at?: string
          evento_id: string
          id?: string
          nome_autor?: string | null
          nota?: number | null
          pontos_melhoria?: string | null
          pontos_positivos?: string | null
        }
        Update: {
          comentario?: string | null
          convidado_id?: string | null
          created_at?: string
          evento_id?: string
          id?: string
          nome_autor?: string | null
          nota?: number | null
          pontos_melhoria?: string | null
          pontos_positivos?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evento_feedbacks_convidado_id_fkey"
            columns: ["convidado_id"]
            isOneToOne: false
            referencedRelation: "evento_convidados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evento_feedbacks_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_gastos: {
        Row: {
          categoria: string
          created_at: string
          data_gasto: string | null
          descricao: string
          evento_id: string
          id: string
          observacoes: string | null
          pago: boolean
          valor: number
          valor_pago: number
        }
        Insert: {
          categoria?: string
          created_at?: string
          data_gasto?: string | null
          descricao: string
          evento_id: string
          id?: string
          observacoes?: string | null
          pago?: boolean
          valor?: number
          valor_pago?: number
        }
        Update: {
          categoria?: string
          created_at?: string
          data_gasto?: string | null
          descricao?: string
          evento_id?: string
          id?: string
          observacoes?: string | null
          pago?: boolean
          valor?: number
          valor_pago?: number
        }
        Relationships: [
          {
            foreignKeyName: "evento_gastos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_materiais: {
        Row: {
          created_at: string
          evento_id: string
          id: string
          link_drive: string | null
          nome: string
          pronto: boolean
        }
        Insert: {
          created_at?: string
          evento_id: string
          id?: string
          link_drive?: string | null
          nome: string
          pronto?: boolean
        }
        Update: {
          created_at?: string
          evento_id?: string
          id?: string
          link_drive?: string | null
          nome?: string
          pronto?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "evento_materiais_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_template_atividades: {
        Row: {
          atividade: string
          created_at: string
          fase: string
          id: string
          ordem: number
          template_id: string
        }
        Insert: {
          atividade: string
          created_at?: string
          fase?: string
          id?: string
          ordem?: number
          template_id: string
        }
        Update: {
          atividade?: string
          created_at?: string
          fase?: string
          id?: string
          ordem?: number
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evento_template_atividades_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "evento_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_template_materiais: {
        Row: {
          created_at: string
          id: string
          nome: string
          template_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          nome: string
          template_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evento_template_materiais_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "evento_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_templates: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          nome: string
          tipo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      evento_vendas: {
        Row: {
          created_at: string
          evento_id: string
          id: string
          observacoes: string | null
          produto: string
          quantidade_esperada: number
          quantidade_real: number
          valor_real: number
          valor_unitario: number
        }
        Insert: {
          created_at?: string
          evento_id: string
          id?: string
          observacoes?: string | null
          produto: string
          quantidade_esperada?: number
          quantidade_real?: number
          valor_real?: number
          valor_unitario?: number
        }
        Update: {
          created_at?: string
          evento_id?: string
          id?: string
          observacoes?: string | null
          produto?: string
          quantidade_esperada?: number
          quantidade_real?: number
          valor_real?: number
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "evento_vendas_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos: {
        Row: {
          created_at: string
          created_by: string
          data_fim: string | null
          data_inicio: string
          id: string
          local: string | null
          nome: string
          objetivo: string | null
          observacoes: string | null
          status: string
          template_id: string | null
          tipo: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          data_fim?: string | null
          data_inicio: string
          id?: string
          local?: string | null
          nome: string
          objetivo?: string | null
          observacoes?: string | null
          status?: string
          template_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          data_fim?: string | null
          data_inicio?: string
          id?: string
          local?: string | null
          nome?: string
          objetivo?: string | null
          observacoes?: string | null
          status?: string
          template_id?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "evento_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_cache: {
        Row: {
          email: string
          id: string
          mentorado_id: string
          parcelas_pagas: number | null
          parcelas_total: number | null
          proxima_parcela_data: string | null
          proxima_parcela_valor: number | null
          raw_data: Json | null
          status_pagamento: string | null
          total_atrasado: number | null
          total_em_aberto: number | null
          total_pago: number | null
          ultima_sincronizacao: string | null
        }
        Insert: {
          email: string
          id?: string
          mentorado_id: string
          parcelas_pagas?: number | null
          parcelas_total?: number | null
          proxima_parcela_data?: string | null
          proxima_parcela_valor?: number | null
          raw_data?: Json | null
          status_pagamento?: string | null
          total_atrasado?: number | null
          total_em_aberto?: number | null
          total_pago?: number | null
          ultima_sincronizacao?: string | null
        }
        Update: {
          email?: string
          id?: string
          mentorado_id?: string
          parcelas_pagas?: number | null
          parcelas_total?: number | null
          proxima_parcela_data?: string | null
          proxima_parcela_valor?: number | null
          raw_data?: Json | null
          status_pagamento?: string | null
          total_atrasado?: number | null
          total_em_aberto?: number | null
          total_pago?: number | null
          ultima_sincronizacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_cache_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: true
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          observacoes: string | null
          origem: string | null
          status: string
          telefone: string | null
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          nome: string
          observacoes?: string | null
          origem?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          observacoes?: string | null
          origem?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      mentorados: {
        Row: {
          ativo: boolean
          cnpj: string
          created_at: string
          data_desativacao: string | null
          email: string
          endereco: string
          faturamento_anual: number | null
          horas_contratadas: number | null
          id: string
          link_drive: string | null
          logo_url: string | null
          motivo_desativacao: string | null
          nome_empresa: string
          observacoes: string | null
          origem_relacionamento: string | null
          quantidade_colaboradores: number | null
          segmento: string | null
          telefone: string
          tipo_desativacao: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ativo?: boolean
          cnpj: string
          created_at?: string
          data_desativacao?: string | null
          email: string
          endereco: string
          faturamento_anual?: number | null
          horas_contratadas?: number | null
          id?: string
          link_drive?: string | null
          logo_url?: string | null
          motivo_desativacao?: string | null
          nome_empresa: string
          observacoes?: string | null
          origem_relacionamento?: string | null
          quantidade_colaboradores?: number | null
          segmento?: string | null
          telefone: string
          tipo_desativacao?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string
          created_at?: string
          data_desativacao?: string | null
          email?: string
          endereco?: string
          faturamento_anual?: number | null
          horas_contratadas?: number | null
          id?: string
          link_drive?: string | null
          logo_url?: string | null
          motivo_desativacao?: string | null
          nome_empresa?: string
          observacoes?: string | null
          origem_relacionamento?: string | null
          quantidade_colaboradores?: number | null
          segmento?: string | null
          telefone?: string
          tipo_desativacao?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding: {
        Row: {
          created_at: string
          fase: string
          id: string
          mentorado_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          fase?: string
          id?: string
          mentorado_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fase?: string
          id?: string
          mentorado_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: true
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_atividades: {
        Row: {
          atividade: string
          concluida: boolean
          concluida_em: string | null
          created_at: string
          fase: string
          id: string
          onboarding_id: string
          status: string
        }
        Insert: {
          atividade: string
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          fase: string
          id?: string
          onboarding_id: string
          status: string
        }
        Update: {
          atividade?: string
          concluida?: boolean
          concluida_em?: string | null
          created_at?: string
          fase?: string
          id?: string
          onboarding_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_atividades_onboarding_id_fkey"
            columns: ["onboarding_id"]
            isOneToOne: false
            referencedRelation: "onboarding"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_consultor: boolean
          is_mentor: boolean
          is_terceiro: boolean
          terceiro_origem: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_consultor?: boolean
          is_mentor?: boolean
          is_terceiro?: boolean
          terceiro_origem?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_consultor?: boolean
          is_mentor?: boolean
          is_terceiro?: boolean
          terceiro_origem?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reembolsos: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          colaborador_id: string
          comprovante_pagamento_path: string | null
          comprovante_path: string | null
          created_at: string
          data_gasto: string
          data_solicitacao: string
          id: string
          local: string
          motivo: string
          motivo_rejeicao: string | null
          pago_em: string | null
          pago_por: string | null
          solicitante_user_id: string
          status: string
          tipo: string
          updated_at: string
          valor: number
        }
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          colaborador_id: string
          comprovante_pagamento_path?: string | null
          comprovante_path?: string | null
          created_at?: string
          data_gasto: string
          data_solicitacao?: string
          id?: string
          local: string
          motivo: string
          motivo_rejeicao?: string | null
          pago_em?: string | null
          pago_por?: string | null
          solicitante_user_id: string
          status?: string
          tipo: string
          updated_at?: string
          valor: number
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          colaborador_id?: string
          comprovante_pagamento_path?: string | null
          comprovante_path?: string | null
          created_at?: string
          data_gasto?: string
          data_solicitacao?: string
          id?: string
          local?: string
          motivo?: string
          motivo_rejeicao?: string | null
          pago_em?: string | null
          pago_por?: string | null
          solicitante_user_id?: string
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "reembolsos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      socios: {
        Row: {
          cargo: string | null
          created_at: string
          data_aniversario: string | null
          email: string
          foto_url: string | null
          fundador: boolean
          hobbies: string[] | null
          id: string
          mentorado_id: string
          nome: string
          relacao: string | null
          telefone: string
          tomador_decisao: boolean
          updated_at: string
        }
        Insert: {
          cargo?: string | null
          created_at?: string
          data_aniversario?: string | null
          email: string
          foto_url?: string | null
          fundador?: boolean
          hobbies?: string[] | null
          id?: string
          mentorado_id: string
          nome: string
          relacao?: string | null
          telefone: string
          tomador_decisao?: boolean
          updated_at?: string
        }
        Update: {
          cargo?: string | null
          created_at?: string
          data_aniversario?: string | null
          email?: string
          foto_url?: string | null
          fundador?: boolean
          hobbies?: string[] | null
          id?: string
          mentorado_id?: string
          nome?: string
          relacao?: string | null
          telefone?: string
          tomador_decisao?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "socios_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      tracionador_interacoes: {
        Row: {
          created_at: string
          data_interacao: string
          descritivo: string | null
          engajamento_nivel: number | null
          hora_interacao: string | null
          id: string
          mentorado_id: string
          tema: string
          tipo: string
          tracionador_nome: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_interacao: string
          descritivo?: string | null
          engajamento_nivel?: number | null
          hora_interacao?: string | null
          id?: string
          mentorado_id: string
          tema: string
          tipo?: string
          tracionador_nome: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_interacao?: string
          descritivo?: string | null
          engajamento_nivel?: number | null
          hora_interacao?: string | null
          id?: string
          mentorado_id?: string
          tema?: string
          tipo?: string
          tracionador_nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracionador_interacoes_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      tracionador_solicitacao_comentarios: {
        Row: {
          autor_id: string
          created_at: string
          id: string
          solicitacao_id: string
          texto: string
        }
        Insert: {
          autor_id: string
          created_at?: string
          id?: string
          solicitacao_id: string
          texto: string
        }
        Update: {
          autor_id?: string
          created_at?: string
          id?: string
          solicitacao_id?: string
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracionador_solicitacao_comentarios_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "tracionador_solicitacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      tracionador_solicitacoes: {
        Row: {
          concluida_em: string | null
          created_at: string
          descricao: string | null
          engajamento_conclusao: number | null
          id: string
          mentorado_id: string
          observacoes_conclusao: string | null
          prazo: string | null
          solicitado_por: string
          status: string
          tema: string
          tracionador_nome: string
          updated_at: string
          urgencia: string
        }
        Insert: {
          concluida_em?: string | null
          created_at?: string
          descricao?: string | null
          engajamento_conclusao?: number | null
          id?: string
          mentorado_id: string
          observacoes_conclusao?: string | null
          prazo?: string | null
          solicitado_por: string
          status?: string
          tema: string
          tracionador_nome: string
          updated_at?: string
          urgencia?: string
        }
        Update: {
          concluida_em?: string | null
          created_at?: string
          descricao?: string | null
          engajamento_conclusao?: number | null
          id?: string
          mentorado_id?: string
          observacoes_conclusao?: string | null
          prazo?: string | null
          solicitado_por?: string
          status?: string
          tema?: string
          tracionador_nome?: string
          updated_at?: string
          urgencia?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracionador_solicitacoes_mentorado_id_fkey"
            columns: ["mentorado_id"]
            isOneToOne: false
            referencedRelation: "mentorados"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          created_at: string
          id: string
          permission: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          permission: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permission?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      execute_readonly_query: { Args: { query_text: string }; Returns: Json }
      has_permission: {
        Args: { _permission: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "operacao"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "operacao"],
    },
  },
} as const
