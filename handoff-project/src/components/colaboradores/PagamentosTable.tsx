import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { MESES } from '@/lib/colaboradores-domain';
import { maskCurrency, unmaskCurrency, numberToCurrencyDisplay } from '@/lib/masks';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, Check, FileText } from 'lucide-react';

interface Props {
  colaboradores: any[];
  canManage: boolean;
}

export default function PagamentosTable({ colaboradores, canManage }: Props) {
  const { user } = useAuth();
  const today = new Date();
  const [ano, setAno] = useState(today.getFullYear());
  const [mes, setMes] = useState(today.getMonth() + 1);
  const [pagamentos, setPagamentos] = useState<Record<string, any>>({}); // colab_id -> pgto
  const [loading, setLoading] = useState(false);

  // Inclui colaboradores ativos no mês selecionado:
  // - status ativo OU desligado com data_saida >= 1º dia do mês
  // - data_entrada <= último dia do mês
  const colaboradoresDoMes = useMemo(() => {
    const primeiroDia = new Date(ano, mes - 1, 1);
    const ultimoDia = new Date(ano, mes, 0);
    return colaboradores.filter((c) => {
      const entrada = c.data_entrada ? new Date(c.data_entrada + 'T00:00:00') : null;
      if (entrada && entrada > ultimoDia) return false;
      if (c.status === 'ativo') return true;
      if (c.status === 'desligado') {
        if (!c.data_saida) return false;
        const saida = new Date(c.data_saida + 'T00:00:00');
        return saida >= primeiroDia;
      }
      return false;
    });
  }, [colaboradores, ano, mes]);

  const load = async () => {
    if (colaboradoresDoMes.length === 0) { setPagamentos({}); return; }
    setLoading(true);
    const ids = colaboradoresDoMes.map((c) => c.id);
    const { data } = await supabase
      .from('colaborador_pagamentos' as any)
      .select('*')
      .in('colaborador_id', ids)
      .eq('ano', ano)
      .eq('mes', mes);

    const map: Record<string, any> = {};
    (data as any[] || []).forEach((p) => { map[p.colaborador_id] = p; });

    // Auto-cria linhas faltantes (se canManage) — apenas para ativos do mês
    if (canManage) {
      const faltantes = colaboradoresDoMes.filter((c) => !map[c.id]);
      if (faltantes.length > 0) {
        const novos = faltantes.map((c) => ({
          colaborador_id: c.id,
          ano, mes,
          salario_base: Number(c.salario_atual || 0),
          comissao: 0,
          nf_emitida: false,
          pago: false,
        }));
        const { data: inserted } = await supabase.from('colaborador_pagamentos' as any).insert(novos).select('*');
        (inserted as any[] || []).forEach((p) => { map[p.colaborador_id] = p; });
      }

      // Sincroniza salario_base com salario_atual APENAS para o mês/ano atual
      // e somente em linhas ainda não pagas. Meses anteriores ficam congelados.
      const hoje = new Date();
      const isMesCorrente = ano === hoje.getFullYear() && mes === hoje.getMonth() + 1;
      if (isMesCorrente) {
        const updates: Promise<any>[] = [];
        colaboradoresDoMes.forEach((c) => {
          const p = map[c.id];
          if (!p || p.pago) return;
          const salarioAtual = Number(c.salario_atual || 0);
          if (Number(p.salario_base) !== salarioAtual) {
            map[c.id] = { ...p, salario_base: salarioAtual };
            updates.push(
              (supabase.from('colaborador_pagamentos' as any)
                .update({ salario_base: salarioAtual })
                .eq('id', p.id) as any) as Promise<any>
            );
          }
        });
        if (updates.length > 0) await Promise.all(updates);
      }
    }
    setPagamentos(map);
    setLoading(false);
  };

  useEffect(() => { load(); }, [ano, mes, colaboradoresDoMes.length]);

  const update = async (colabId: string, patch: any) => {
    const p = pagamentos[colabId];
    if (!p) return;
    setPagamentos((s) => ({ ...s, [colabId]: { ...p, ...patch } }));
    const { error } = await supabase.from('colaborador_pagamentos' as any).update(patch).eq('id', p.id);
    if (error) toast({ title: 'Erro', description: error.message, variant: 'destructive' });
  };

  const handleUpload = async (colabId: string, file: File) => {
    const p = pagamentos[colabId];
    const path = `pagamentos/${ano}-${String(mes).padStart(2, '0')}/${p.id}-${file.name}`;
    const { error } = await supabase.storage.from('colaboradores-docs').upload(path, file, { upsert: true });
    if (error) { toast({ title: 'Erro upload', description: error.message, variant: 'destructive' }); return; }
    update(colabId, { comprovante_path: path });
    toast({ title: 'Comprovante enviado' });
  };

  const togglePago = (colabId: string, current: boolean) => {
    update(colabId, { pago: !current, pago_em: !current ? new Date().toISOString() : null, pago_por: !current ? user?.id : null });
  };

  const totals = useMemo(() => {
    const arr = Object.values(pagamentos);
    return {
      bruto: arr.reduce((s: number, p: any) => s + Number(p.salario_base || 0) + Number(p.comissao || 0), 0),
      pagos: arr.filter((p: any) => p.pago).length,
      nf: arr.filter((p: any) => p.nf_emitida).length,
    };
  }, [pagamentos]);

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Mês</div>
            <Select value={String(mes)} onValueChange={(v) => setMes(Number(v))}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>{MESES.map((m, i) => <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Ano</div>
            <Input type="number" value={ano} onChange={(e) => setAno(Number(e.target.value))} className="w-24" />
          </div>
          <div className="ml-auto flex gap-4 text-sm">
            <div>Total: <strong>R$ {totals.bruto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></div>
            <Badge variant="secondary">Pagos: {totals.pagos}/{colaboradoresDoMes.length}</Badge>
            <Badge variant="outline">NF: {totals.nf}</Badge>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Colaborador</TableHead>
              <TableHead>Chave PIX</TableHead>
              <TableHead className="text-right">Salário</TableHead>
              <TableHead>Comissão</TableHead>
              <TableHead className="text-right">Total do mês</TableHead>
              <TableHead>Observação</TableHead>
              <TableHead>Comprovante</TableHead>
              <TableHead className="text-center">NF</TableHead>
              <TableHead className="text-center">Pago</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={9} className="text-center py-6 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : colaboradoresDoMes.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center py-6 text-muted-foreground">Nenhum colaborador para este mês.</TableCell></TableRow>
            ) : colaboradoresDoMes.map((c) => {
              const p = pagamentos[c.id];
              if (!p) return null;
              return (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">{c.nome}{c.status === 'desligado' && <Badge variant="outline" className="text-xs">Desligado</Badge>}</div>
                    <div className="text-xs text-muted-foreground">{c.tipo_contrato} • {c.vinculo}</div>
                  </TableCell>
                  <TableCell className="text-xs">{c.chave_pix || <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell className="text-right">R$ {Number(p.salario_base).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                  <TableCell>
                    <Input
                      className="w-32"
                      disabled={!canManage || p.pago}
                      defaultValue={numberToCurrencyDisplay(p.comissao || 0)}
                      onBlur={(e) => {
                        const v = parseFloat(unmaskCurrency(e.target.value) || '0');
                        if (v !== Number(p.comissao)) update(c.id, { comissao: v });
                      }}
                      onChange={(e) => { e.target.value = maskCurrency(e.target.value); }}
                    />
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    R$ {(Number(p.salario_base || 0) + Number(p.comissao || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell>
                    <Textarea
                      disabled={!canManage}
                      defaultValue={p.observacao || ''}
                      rows={2}
                      className="min-w-[200px] resize-y"
                      onBlur={(e) => e.target.value !== (p.observacao || '') && update(c.id, { observacao: e.target.value })}
                    />
                  </TableCell>
                  <TableCell>
                    {p.comprovante_path ? (
                      <a className="text-xs underline flex items-center gap-1" target="_blank" rel="noreferrer"
                        href={supabase.storage.from('colaboradores-docs').getPublicUrl(p.comprovante_path).data.publicUrl}>
                        <FileText className="h-3 w-3" />Ver
                      </a>
                    ) : canManage ? (
                      <label className="cursor-pointer text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground">
                        <Upload className="h-3 w-3" /> Enviar
                        <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(c.id, e.target.files[0])} />
                      </label>
                    ) : <span className="text-xs text-muted-foreground">-</span>}
                  </TableCell>
                  <TableCell className="text-center">
                    <Checkbox checked={p.nf_emitida} disabled={!canManage} onCheckedChange={(v) => update(c.id, { nf_emitida: !!v })} />
                  </TableCell>
                  <TableCell className="text-center">
                    {canManage ? (
                      <Button size="sm" variant={p.pago ? 'default' : 'outline'} onClick={() => togglePago(c.id, p.pago)}>
                        <Check className="h-3 w-3 mr-1" />{p.pago ? 'Pago' : 'Dar baixa'}
                      </Button>
                    ) : (
                      <Badge variant={p.pago ? 'default' : 'outline'}>{p.pago ? 'Pago' : 'Pendente'}</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
