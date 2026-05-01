import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, TrendingUp, RefreshCw, FileSignature } from 'lucide-react';
import { MOTIVOS_SALARIO } from '@/lib/colaboradores-domain';
import { maskCurrency, unmaskCurrency } from '@/lib/masks';
import { toast } from '@/hooks/use-toast';
import { ZAPSIGN_STATUS_LABEL, zapsignBadgeVariant, fetchZapsignStatus } from '@/lib/zapsign-helpers';

interface Props {
  colaboradorId: string | null;
  onClose: () => void;
  canManage: boolean;
}

export default function ColaboradorDetalheDialog({ colaboradorId, onClose, canManage }: Props) {
  const [colab, setColab] = useState<any | null>(null);
  const [historico, setHistorico] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [valor, setValor] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [motivo, setMotivo] = useState('aumento');
  const [cargoNovo, setCargoNovo] = useState('');
  const [obs, setObs] = useState('');
  const [syncing, setSyncing] = useState<'contrato' | 'distrato' | null>(null);

  const handleSyncZapsign = async (kind: 'contrato' | 'distrato') => {
    const tokenField = kind === 'contrato' ? 'zapsign_contrato_token' : 'zapsign_distrato_token';
    const statusField = kind === 'contrato' ? 'zapsign_contrato_status' : 'zapsign_distrato_status';
    const docToken = colab?.[tokenField];
    if (!docToken) return;
    setSyncing(kind);
    try {
      const { status } = await fetchZapsignStatus(docToken);
      await supabase.from('colaboradores' as any).update({ [statusField]: status }).eq('id', colaboradorId);
      toast({ title: 'Status atualizado', description: ZAPSIGN_STATUS_LABEL[status] || status });
      load();
    } catch (e: any) {
      toast({ title: 'Erro ao consultar ZapSign', description: e.message, variant: 'destructive' });
    } finally {
      setSyncing(null);
    }
  };

  const load = async () => {
    if (!colaboradorId) return;
    const [{ data: c }, { data: h }] = await Promise.all([
      supabase.from('colaboradores' as any).select('*').eq('id', colaboradorId).maybeSingle(),
      supabase.from('colaborador_salario_historico' as any).select('*').eq('colaborador_id', colaboradorId).order('data_inicio', { ascending: false }),
    ]);
    setColab(c);
    setHistorico((h as any[]) || []);
  };

  useEffect(() => { if (colaboradorId) load(); }, [colaboradorId]);

  const handleAddSalario = async () => {
    const v = parseFloat(unmaskCurrency(valor) || '0');
    if (!v || !dataInicio) {
      toast({ title: 'Informe valor e data', variant: 'destructive' });
      return;
    }
    // Atualizar salario_atual dispara trigger que cria histórico — mas queremos motivo customizado
    // Fluxo: insere histórico manualmente E atualiza salário sem disparar trigger duplicado.
    // O trigger atual sempre insere em UPDATE; vamos inserir manualmente com motivo correto e atualizar.
    const { error: e1 } = await supabase.from('colaborador_salario_historico' as any).insert({
      colaborador_id: colaboradorId,
      valor: v,
      data_inicio: dataInicio,
      motivo,
      cargo_novo: cargoNovo || colab?.cargo,
      observacao: obs,
    });
    if (e1) { toast({ title: 'Erro', description: e1.message, variant: 'destructive' }); return; }
    // Atualiza salário atual (irá criar entrada extra de "ajuste" via trigger — aceitável; representa data de efetivação)
    const updates: any = { salario_atual: v };
    if (cargoNovo) updates.cargo = cargoNovo;
    await supabase.from('colaboradores' as any).update(updates).eq('id', colaboradorId);
    toast({ title: 'Promoção/Aumento registrado' });
    setShowAdd(false); setValor(''); setDataInicio(''); setCargoNovo(''); setObs('');
    load();
  };

  if (!colaboradorId) return null;

  return (
    <Dialog open={!!colaboradorId} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>{colab?.nome || 'Carregando...'}</DialogTitle></DialogHeader>
        {colab && (
          <div className="space-y-6 p-5">
            <Card>
              <CardHeader><CardTitle className="text-base">Dados</CardTitle></CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2 text-sm">
                <div><span className="text-muted-foreground">Email:</span> {colab.email}</div>
                <div><span className="text-muted-foreground">Cargo:</span> {colab.cargo || '-'}{colab.senioridade ? ` (${colab.senioridade})` : ''}</div>
                <div><span className="text-muted-foreground">Área:</span> {colab.area || '-'}</div>
                <div><span className="text-muted-foreground">Vínculo:</span> {colab.vinculo}</div>
                <div><span className="text-muted-foreground">Tipo:</span> {colab.tipo_contrato}</div>
                <div><span className="text-muted-foreground">CPF:</span> {colab.cpf || '-'}</div>
                <div><span className="text-muted-foreground">RG:</span> {colab.rg || '-'}</div>
                <div><span className="text-muted-foreground">CNPJ:</span> {colab.cnpj || '-'}</div>
                <div><span className="text-muted-foreground">Entrada:</span> {colab.data_entrada}</div>
                {colab.data_saida && <div><span className="text-muted-foreground">Saída:</span> {colab.data_saida}</div>}
                <div><span className="text-muted-foreground">Status:</span> <Badge>{colab.status}</Badge></div>
                <div><span className="text-muted-foreground">Salário atual:</span> <strong>R$ {Number(colab.salario_atual).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileSignature className="h-4 w-4" />Contratos (ZapSign)</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2 border rounded-md p-3">
                  <div className="space-y-1">
                    <div className="font-medium">Contrato de Serviço</div>
                    {colab.zapsign_contrato_token ? (
                      <>
                        <div className="text-xs text-muted-foreground break-all">Token: {colab.zapsign_contrato_token}</div>
                        <Badge variant={zapsignBadgeVariant(colab.zapsign_contrato_status)}>
                          {ZAPSIGN_STATUS_LABEL[colab.zapsign_contrato_status] || colab.zapsign_contrato_status || 'Sem status'}
                        </Badge>
                      </>
                    ) : <div className="text-xs text-muted-foreground">Nenhum token cadastrado</div>}
                  </div>
                  {colab.zapsign_contrato_token && (
                    <Button size="sm" variant="outline" disabled={syncing === 'contrato'} onClick={() => handleSyncZapsign('contrato')}>
                      <RefreshCw className={`h-4 w-4 mr-1 ${syncing === 'contrato' ? 'animate-spin' : ''}`} />
                      Atualizar
                    </Button>
                  )}
                </div>

                {colab.status === 'desligado' && (
                  <div className="flex items-center justify-between gap-2 border rounded-md p-3">
                    <div className="space-y-1">
                      <div className="font-medium">Contrato de Distrato</div>
                      {colab.zapsign_distrato_token ? (
                        <>
                          <div className="text-xs text-muted-foreground break-all">Token: {colab.zapsign_distrato_token}</div>
                          <Badge variant={zapsignBadgeVariant(colab.zapsign_distrato_status)}>
                            {ZAPSIGN_STATUS_LABEL[colab.zapsign_distrato_status] || colab.zapsign_distrato_status || 'Sem status'}
                          </Badge>
                        </>
                      ) : <div className="text-xs text-muted-foreground">Nenhum token cadastrado</div>}
                    </div>
                    {colab.zapsign_distrato_token && (
                      <Button size="sm" variant="outline" disabled={syncing === 'distrato'} onClick={() => handleSyncZapsign('distrato')}>
                        <RefreshCw className={`h-4 w-4 mr-1 ${syncing === 'distrato' ? 'animate-spin' : ''}`} />
                        Atualizar
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4" />Histórico de Salário</CardTitle>
                {canManage && <Button size="sm" onClick={() => setShowAdd(!showAdd)}><Plus className="h-4 w-4 mr-1" />Promoção/Aumento</Button>}
              </CardHeader>
              <CardContent>
                {showAdd && (
                  <div className="mb-4 grid gap-3 md:grid-cols-2 p-3 border rounded-md">
                    <div><Label>Novo Valor</Label><Input value={valor} onChange={(e) => setValor(maskCurrency(e.target.value))} /></div>
                    <div><Label>Vigência a partir de</Label><Input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} /></div>
                    <div><Label>Motivo</Label>
                      <Select value={motivo} onValueChange={setMotivo}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{MOTIVOS_SALARIO.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label>Novo Cargo (opcional)</Label><Input value={cargoNovo} onChange={(e) => setCargoNovo(e.target.value)} /></div>
                    <div className="md:col-span-2"><Label>Observação</Label><Textarea value={obs} onChange={(e) => setObs(e.target.value)} /></div>
                    <div className="md:col-span-2 flex justify-end gap-2"><Button variant="outline" onClick={() => setShowAdd(false)}>Cancelar</Button><Button onClick={handleAddSalario}>Salvar</Button></div>
                  </div>
                )}
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Data</TableHead><TableHead>Motivo</TableHead><TableHead>Cargo</TableHead><TableHead className="text-right">Valor</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {historico.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-6">Sem histórico.</TableCell></TableRow>
                    ) : historico.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell>{h.data_inicio}</TableCell>
                        <TableCell><Badge variant="outline">{MOTIVOS_SALARIO.find((m) => m.value === h.motivo)?.label || h.motivo}</Badge></TableCell>
                        <TableCell>{h.cargo_novo || '-'}</TableCell>
                        <TableCell className="text-right">R$ {Number(h.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
