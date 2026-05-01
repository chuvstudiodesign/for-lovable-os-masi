import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FinancialData {
  id: string;
  mentorado_id: string;
  email: string;
  status_pagamento: string | null;
  total_pago: number | null;
  total_em_aberto: number | null;
  total_atrasado: number | null;
  proxima_parcela_data: string | null;
  proxima_parcela_valor: number | null;
  parcelas_pagas: number | null;
  parcelas_total: number | null;
  ultima_sincronizacao: string | null;
  raw_data: any;
}

export function useFinancialCache(mentoradoId: string, email: string) {
  const [data, setData] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCache = useCallback(async () => {
    if (!mentoradoId) return;
    setLoading(true);
    try {
      const { data: cache, error: err } = await supabase
        .from('financial_cache')
        .select('*')
        .eq('mentorado_id', mentoradoId)
        .maybeSingle();

      if (err) throw err;
      setData(cache as FinancialData | null);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [mentoradoId]);

  useEffect(() => {
    fetchCache();
  }, [fetchCache]);

  const refresh = useCallback(async () => {
    if (!mentoradoId || !email) return;
    setSyncing(true);
    setError(null);
    try {
      const { data: result, error: err } = await supabase.functions.invoke('sync-financial-data', {
        body: { mentorado_id: mentoradoId, email },
      });

      if (err) throw err;
      if (result?.error) throw new Error(result.error);

      await fetchCache();
    } catch (e: any) {
      setError(e.message || 'Erro ao sincronizar dados financeiros');
    } finally {
      setSyncing(false);
    }
  }, [mentoradoId, email, fetchCache]);

  return { data, loading, syncing, error, refresh };
}
