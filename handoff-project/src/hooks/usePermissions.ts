import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

// ── Permission definitions ──────────────────────────────────────────
export const MODULE_PERMISSIONS = [
  { key: 'module:dashboard', label: 'Dashboard' },
  { key: 'module:mentorados', label: 'Mentorados' },
  { key: 'module:onboarding', label: 'Onboarding' },
  { key: 'module:tracionadores', label: 'Tracionadores' },
  { key: 'module:diagnosticos', label: 'Diagnósticos' },
  { key: 'module:aniversariantes', label: 'Aniversariantes' },
  { key: 'module:eventos', label: 'Eventos' },
  { key: 'module:leads', label: 'Leads' },
  { key: 'module:chat', label: 'Chat IA' },
  { key: 'module:colaboradores', label: 'Colaboradores' },
  { key: 'module:reembolsos', label: 'Reembolsos' },
] as const;

export const ACTION_PERMISSIONS = [
  { key: 'action:criar_mentorado', label: 'Criar Mentorado' },
  { key: 'action:editar_mentorado', label: 'Editar Mentorado' },
  { key: 'action:excluir_mentorado', label: 'Excluir Mentorado' },
  { key: 'action:criar_contrato', label: 'Criar Contrato' },
  { key: 'action:editar_contrato', label: 'Editar Contrato' },
  { key: 'action:ver_financeiro', label: 'Ver Financeiro' },
  { key: 'action:criar_demanda', label: 'Criar Demanda' },
  { key: 'action:editar_demanda', label: 'Editar Demanda' },
  { key: 'action:excluir_demanda', label: 'Excluir Demanda' },
  { key: 'action:criar_evento', label: 'Criar Evento' },
  { key: 'action:editar_evento', label: 'Editar Evento' },
  { key: 'action:criar_lead', label: 'Criar Lead' },
  { key: 'action:gerir_colaboradores_pagamentos', label: 'Gerir Colaboradores e Pagamentos' },
  { key: 'action:aprovar_reembolso', label: 'Aprovar/Pagar Reembolso' },
] as const;

export const ALL_PERMISSIONS = [...MODULE_PERMISSIONS, ...ACTION_PERMISSIONS];

// ── Hook ────────────────────────────────────────────────────────────
export function usePermissions() {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Set<string>>(new Set());
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const load = async () => {
      // Check admin role
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      const admin = !!roleData;
      setIsAdmin(admin);

      if (admin) {
        // Admins have all permissions
        setPermissions(new Set(ALL_PERMISSIONS.map((p) => p.key)));
      } else {
        // Load user-specific permissions
        const { data } = await supabase
          .from('user_permissions')
          .select('permission')
          .eq('user_id', user.id);
        setPermissions(new Set((data || []).map((r: any) => r.permission)));
      }
      setLoading(false);
    };

    load();
  }, [user]);

  const hasPermission = (perm: string): boolean => {
    if (isAdmin) return true;
    return permissions.has(perm);
  };

  const hasModule = (modulePath: string): boolean => {
    if (isAdmin) return true;
    // modulePath like '/mentorados' → 'module:mentorados'
    const key = `module:${modulePath.replace('/', '')}`;
    return permissions.has(key);
  };

  return { permissions, isAdmin, loading, hasPermission, hasModule };
}
