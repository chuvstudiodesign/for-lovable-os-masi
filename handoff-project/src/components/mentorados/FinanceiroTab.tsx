import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, RefreshCw, Loader2, AlertCircle, CalendarIcon } from 'lucide-react';
import { useFinancialCache } from '@/hooks/useFinancialCache';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface FinanceiroTabProps {
  mentoradoId: string;
  email: string;
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' }> = {
  em_dia: { label: 'Em dia', variant: 'default' },
  atrasado: { label: 'Atrasado', variant: 'destructive' },
  cancelado: { label: 'Cancelado', variant: 'secondary' },
  inativo: { label: 'Inativo', variant: 'outline' },
};

function formatCurrency(value: number | null | undefined) {
  if (value == null) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export default function FinanceiroTab({ mentoradoId, email }: FinanceiroTabProps) {
  const { data, loading, syncing, error, refresh } = useFinancialCache(mentoradoId, email);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Carregando dados financeiros...</span>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
          <DollarSign className="h-12 w-12 text-muted-foreground" />
          <p className="text-muted-foreground text-center">
            Nenhum dado financeiro encontrado.<br />
            Clique no botão abaixo para buscar os dados do MASI Finance.
          </p>
          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}
          <Button onClick={refresh} disabled={syncing}>
            {syncing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <DollarSign className="h-4 w-4 mr-2" />}
            Buscar dados financeiros
          </Button>
        </CardContent>
      </Card>
    );
  }

  const statusConfig = STATUS_CONFIG[data.status_pagamento || 'inativo'] || STATUS_CONFIG.inativo;

  return (
    <div className="space-y-4">
      {/* Header com status e sync */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex items-center gap-3">
            <CardTitle className="text-base">Status Financeiro</CardTitle>
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} disabled={syncing}>
            {syncing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <RefreshCw className="h-4 w-4 mr-1" />}
            Sincronizar
          </Button>
        </CardHeader>
        {data.ultima_sincronizacao && (
          <CardContent className="pt-0">
            <p className="text-xs text-muted-foreground">
              Última atualização: {format(new Date(data.ultima_sincronizacao), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </p>
          </CardContent>
        )}
      </Card>

      {error && (
        <div className="flex items-center gap-2 text-destructive text-sm px-1">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total Pago</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(data.total_pago)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total em Aberto</p>
            <p className="text-xl font-bold text-yellow-600">{formatCurrency(data.total_em_aberto)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Parcelas</p>
            <p className="text-xl font-bold">{data.parcelas_pagas ?? 0} / {data.parcelas_total ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <CalendarIcon className="h-3 w-3" /> Próxima Parcela
            </p>
            <p className="text-xl font-bold">
              {data.proxima_parcela_valor ? formatCurrency(data.proxima_parcela_valor) : '—'}
            </p>
            {data.proxima_parcela_data && (
              <p className="text-xs text-muted-foreground">
                {format(new Date(data.proxima_parcela_data + 'T00:00:00'), 'dd/MM/yyyy')}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Total atrasado */}
      {(data.total_atrasado ?? 0) > 0 && (
        <Card className="border-destructive">
          <CardContent className="pt-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div>
              <p className="text-sm text-muted-foreground">Total Atrasado</p>
              <p className="text-xl font-bold text-destructive">{formatCurrency(data.total_atrasado)}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
