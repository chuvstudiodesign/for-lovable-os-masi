import { supabase } from '@/integrations/supabase/client';

export const ZAPSIGN_STATUS_LABEL: Record<string, string> = {
  pending: 'Pendente',
  signed: 'Assinado',
  refused: 'Recusado',
  expired: 'Expirado',
  canceled: 'Cancelado',
  link_opened: 'Link Aberto',
};

export const zapsignBadgeVariant = (
  status?: string | null,
): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (!status) return 'outline';
  if (status === 'signed') return 'default';
  if (['refused', 'expired', 'canceled'].includes(status)) return 'destructive';
  return 'secondary';
};

export async function fetchZapsignStatus(docToken: string): Promise<{ status: string; open_url: string | null }> {
  const { data: sess } = await supabase.auth.getSession();
  const token = sess.session?.access_token;
  const url = `https://fprjbpzlwkevizpsdzch.supabase.co/functions/v1/zapsign-status?action=status&doc_token=${encodeURIComponent(docToken)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Erro ${res.status} ao consultar ZapSign`);
  }
  const data = await res.json();
  return { status: data.status, open_url: data.open_url };
}
