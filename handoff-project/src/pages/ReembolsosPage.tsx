import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Receipt, FileText, Check, X, Upload } from 'lucide-react';
import { TIPOS_REEMBOLSO, STATUS_REEMBOLSO_LABEL } from '@/lib/colaboradores-domain';
import { maskCurrency, unmaskCurrency } from '@/lib/masks';
import { toast } from '@/hooks/use-toast';

export default function ReembolsosPage() {
  const { user } = useAuth();
  const { hasPermission, isAdmin } = usePermissions();
  const canApprove = hasPermission('action:aprovar_reembolso') || isAdmin;
  const [list, setList] = useState<any[]>([]);
  const [colab, setColab] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<string>('todos');

  const [form, setForm] = useState<any>({});
  const [valorMask, setValorMask] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectSaving, setRejectSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data: colabRow } = await supabase
      .from('colaboradores' as any).select('*').eq('user_id', user?.id).maybeSingle();
    setColab(colabRow);

    const { data } = await supabase
      .from('reembolsos' as any)
      .select('*, colaboradores!inner(nome, email)')
      .order('created_at', { ascending: false });
    setList((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { if (user) load(); }, [user]);

  const filtered = useMemo(() => {
    if (filter === 'todos') return list;
    return list.filter((r) => r.status === filter);
  }, [list, filter]);

  const stats = useMemo(() => ({
    pendentes: list.filter((r) => r.status === 'pendente').length,
    aprovados: list.filter((r) => r.status === 'aprovado').length,
    pagos: list.filter((r) => r.status === 'pago').length,
    totalPendente: list.filter((r) => r.status !== 'rejeitado' && r.status !== 'pago').reduce((s, r) => s + Number(r.valor || 0), 0),
  }), [list]);

  const openNew = () => {
    setForm({ data_gasto: new Date().toISOString().slice(0, 10), local: '', tipo: 'alimentacao', motivo: '' });
    setValorMask(''); setFile(null);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!colab) {
      toast({ title: 'Você não está cadastrado como colaborador', description: 'Solicite ao admin para criar seu cadastro.', variant: 'destructive' });
      return;
    }
    const valor = parseFloat(unmaskCurrency(valorMask) || '0');
    if (!valor || !form.local || !form.motivo) {
      toast({ title: 'Preencha todos os campos obrigatórios', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      let comprovante_path: string | null = null;
      if (file) {
        const path = `reembolsos/${user?.id}/${Date.now()}-${file.name}`;
        const { error: upErr } = await supabase.storage.from('colaboradores-docs').upload(path, file);
        if (upErr) throw upErr;
        comprovante_path = path;
      }
      const { error } = await supabase.from('reembolsos' as any).insert({
        colaborador_id: colab.id,
        solicitante_user_id: user?.id,
        data_gasto: form.data_gasto,
        valor,
        local: form.local,
        tipo: form.tipo,
        motivo: form.motivo,
        comprovante_path,
      });
      if (error) throw error;
      toast({ title: 'Reembolso solicitado' });
      setShowForm(false); load();
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const aprovar = async (r: any) => {
    await supabase.from('reembolsos' as any).update({ status: 'aprovado', aprovado_por: user?.id, aprovado_em: new Date().toISOString() }).eq('id', r.id);
    toast({ title: 'Aprovado' }); load();
  };
  const rejeitar = async (r: any) => {
    setRejectTarget(r);
    setRejectReason('');
  };
  const confirmarRejeicao = async () => {
    if (!rejectTarget || !rejectReason.trim()) {
      toast({ title: 'Informe o motivo da rejeição', variant: 'destructive' });
      return;
    }
    setRejectSaving(true);
    try {
      const { error } = await supabase.from('reembolsos' as any).update({
        status: 'rejeitado',
        motivo_rejeicao: rejectReason.trim(),
        aprovado_por: user?.id,
        aprovado_em: new Date().toISOString(),
      }).eq('id', rejectTarget.id);
      if (error) throw error;
      toast({ title: 'Rejeitado' });
      setRejectTarget(null);
      setRejectReason('');
      load();
    } catch (e: any) {
      toast({ title: 'Erro ao rejeitar', description: e.message, variant: 'destructive' });
    } finally {
      setRejectSaving(false);
    }
  };
  const openComprovante = async (path: string) => {
    const { data, error } = await supabase.storage.from('colaboradores-docs').createSignedUrl(path, 60);
    if (error || !data?.signedUrl) {
      toast({ title: 'Erro ao abrir comprovante', description: error?.message || 'Não foi possível gerar o link do arquivo.', variant: 'destructive' });
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };
  const pagar = async (r: any, file?: File) => {
    let pagPath: string | null = null;
    if (file) {
      const path = `reembolsos-pgto/${r.id}-${file.name}`;
      const { error } = await supabase.storage.from('colaboradores-docs').upload(path, file, { upsert: true });
      if (!error) pagPath = path;
    }
    await supabase.from('reembolsos' as any).update({ status: 'pago', pago_em: new Date().toISOString(), pago_por: user?.id, ...(pagPath ? { comprovante_pagamento_path: pagPath } : {}) }).eq('id', r.id);
    toast({ title: 'Pago' }); load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2"><Receipt className="h-6 w-6" /> Reembolsos</h1>
          <p className="text-sm text-muted-foreground">{canApprove ? 'Aprove e dê baixa nas solicitações da equipe.' : 'Suas solicitações de reembolso.'}</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Solicitar Reembolso</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Pendentes</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.pendentes}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Aprovados</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.aprovados}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Pagos</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.pagos}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">A pagar</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">R$ {stats.totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="pendente">Pendentes</SelectItem>
              <SelectItem value="aprovado">Aprovados</SelectItem>
              <SelectItem value="pago">Pagos</SelectItem>
              <SelectItem value="rejeitado">Rejeitados</SelectItem>
            </SelectContent>
          </Select>

          <Table>
            <TableHeader><TableRow>
              {canApprove && <TableHead>Solicitante</TableHead>}
              <TableHead>Data Gasto</TableHead>
              <TableHead>Local</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Comprovante</TableHead>
              <TableHead>Status</TableHead>
              <TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={9} className="text-center py-6 text-muted-foreground">Carregando...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={9} className="text-center py-6 text-muted-foreground">Nenhuma solicitação.</TableCell></TableRow>
              ) : filtered.map((r) => {
                const st = STATUS_REEMBOLSO_LABEL[r.status];
                const tipo = TIPOS_REEMBOLSO.find((t) => t.value === r.tipo)?.label || r.tipo;
                return (
                  <TableRow key={r.id}>
                    {canApprove && <TableCell className="font-medium">{r.colaboradores?.nome}</TableCell>}
                    <TableCell>{r.data_gasto}</TableCell>
                    <TableCell>{r.local}</TableCell>
                    <TableCell>{tipo}</TableCell>
                    <TableCell className="max-w-xs truncate" title={r.motivo}>{r.motivo}</TableCell>
                    <TableCell className="text-right">R$ {Number(r.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell>{r.comprovante_path ? (
                      <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => openComprovante(r.comprovante_path)}>
                        <FileText className="h-3 w-3 mr-1" />Ver
                      </Button>
                    ) : '-'}</TableCell>
                    <TableCell><Badge variant={st.variant}>{st.label}</Badge></TableCell>
                    <TableCell>
                      {canApprove && r.status === 'pendente' && (
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => aprovar(r)}><Check className="h-4 w-4 text-green-600" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => rejeitar(r)}><X className="h-4 w-4 text-red-600" /></Button>
                        </div>
                      )}
                      {canApprove && r.status === 'aprovado' && (
                        <label className="cursor-pointer">
                          <Button size="sm" variant="outline" asChild><span><Upload className="h-3 w-3 mr-1" />Dar baixa</span></Button>
                          <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && pagar(r, e.target.files[0])} />
                        </label>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg p-0 gap-0">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>Nova Solicitação de Reembolso</DialogTitle></DialogHeader>
          <div className="space-y-3 p-5">
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Data do Gasto *</Label><Input type="date" value={form.data_gasto || ''} onChange={(e) => setForm({ ...form, data_gasto: e.target.value })} /></div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Valor *</Label><Input type="text" value={valorMask} onChange={(e) => setValorMask(maskCurrency(e.target.value))} /></div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Local *</Label><Input value={form.local || ''} onChange={(e) => setForm({ ...form, local: e.target.value })} /></div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Tipo *</Label>
              <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TIPOS_REEMBOLSO.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Motivo *</Label><Textarea value={form.motivo || ''} onChange={(e) => setForm({ ...form, motivo: e.target.value })} /></div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Comprovante</Label><Input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={saving}>{saving ? 'Enviando...' : 'Solicitar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="max-w-lg p-0 gap-0">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>Rejeitar reembolso</DialogTitle></DialogHeader>
          <div className="p-5">
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2">
              <Label>Motivo da rejeição *</Label>
              <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Descreva o motivo" />
            </div>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmarRejeicao} disabled={rejectSaving}>{rejectSaving ? 'Rejeitando...' : 'Rejeitar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
