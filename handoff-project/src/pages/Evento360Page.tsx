import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowLeft, Plus, Trash2, Edit, Calendar, MapPin, Target, Users, DollarSign, MessageSquare, CheckCircle2, ChevronsUpDown, Check, Ticket, ExternalLink, FileText, GripVertical } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const TIPO_LABELS: Record<string, string> = { workshop: 'Workshop', cafe_da_manha: 'Café da Manhã', jantar: 'Jantar', live: 'Live', outro: 'Outro' };
const STATUS_LABELS: Record<string, string> = { planejamento: 'Planejamento', em_andamento: 'Em Andamento', concluido: 'Concluído', cancelado: 'Cancelado' };
const FASE_LABELS: Record<string, string> = { lancamento: 'Lançamento', pre_evento: 'Pré-Evento', durante_evento: 'Durante o Evento', pos_evento: 'Pós-Evento' };
const FASES_ORDER = ['lancamento', 'pre_evento', 'durante_evento', 'pos_evento'] as const;
const GASTO_CATEGORIAS = ['alimentação', 'hospedagem', 'transporte', 'material', 'local', 'marketing', 'brindes', 'tecnologia', 'outros'];
const FATURAMENTO_OPTIONS = ['Até R$ 500 mil', 'R$ 500 mil a R$ 1 milhão', 'R$ 1 a R$ 5 milhões', 'R$ 5 a R$ 10 milhões', 'R$ 10 a R$ 50 milhões', 'R$ 50 a R$ 100 milhões', 'Acima de R$ 100 milhões'];
const COLABORADORES_OPTIONS = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

function fmt(v: number) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2 }); }

export default function Evento360Page() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [evento, setEvento] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cronograma, setCronograma] = useState<any[]>([]);
  const [atividades, setAtividades] = useState<any[]>([]);
  const [gastos, setGastos] = useState<any[]>([]);
  const [vendas, setVendas] = useState<any[]>([]);
  const [convidados, setConvidados] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [mentorados, setMentorados] = useState<any[]>([]);
  const [materiais, setMateriais] = useState<any[]>([]);

  const loadAll = useCallback(async (showLoading = true) => {
    if (!id) return;
    if (showLoading) setLoading(true);
    const [ev, cr, at, ga, ve, co, fb, me, ma] = await Promise.all([
      supabase.from('eventos').select('*').eq('id', id).single(),
      supabase.from('evento_cronograma').select('*').eq('evento_id', id).order('dia').order('hora_inicio'),
      supabase.from('evento_atividades').select('*').eq('evento_id', id).order('fase').order('ordem'),
      supabase.from('evento_gastos').select('*').eq('evento_id', id).order('created_at'),
      supabase.from('evento_vendas').select('*').eq('evento_id', id).order('created_at'),
      supabase.from('evento_convidados').select('*').eq('evento_id', id).order('nome'),
      supabase.from('evento_feedbacks').select('*').eq('evento_id', id).order('created_at'),
      supabase.from('mentorados').select('id, nome_empresa').eq('ativo', true).order('nome_empresa'),
      supabase.from('evento_materiais').select('*').eq('evento_id', id).order('created_at'),
    ]);
    setEvento(ev.data);
    setCronograma(cr.data || []);
    setAtividades(at.data || []);
    setGastos(ga.data || []);
    setVendas(ve.data || []);
    setConvidados(co.data || []);
    setFeedbacks(fb.data || []);
    setMentorados(me.data || []);
    setMateriais(ma.data || []);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    if (user) loadAll();
  }, [loadAll, user]);

  if (loading) return <div className="flex items-center justify-center py-20 text-muted-foreground">Carregando...</div>;
  if (!evento) return <div className="py-20 text-center text-muted-foreground">Evento não encontrado</div>;

  const totalGastos = gastos.reduce((s, g) => s + Number(g.valor), 0);
  const totalGastosPago = gastos.reduce((s, g) => s + Number(g.valor_pago || 0), 0);
  const totalVendasEsperadas = vendas.reduce((s, v) => s + (Number(v.valor_unitario) * Number(v.quantidade_esperada)), 0);
  const totalVendasReal = vendas.reduce((s, v) => s + Number(v.valor_real), 0);
  const atividadesConcluidas = atividades.filter(a => a.concluida).length;
  const totalIngressos = convidados.reduce((s, c) => s + (c.pagou_ingresso ? Number(c.valor_ingresso || 0) : 0), 0);
  const confirmados = convidados.filter((c: any) => c.confirmado).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/eventos')}><ArrowLeft className="h-4 w-4 mr-2" />Voltar</Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{evento.nome}</h1>
            <Badge variant="outline">{STATUS_LABELS[evento.status]}</Badge>
            <Badge variant="secondary">{TIPO_LABELS[evento.tipo]}</Badge>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground mt-1">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{format(parseISO(evento.data_inicio), "dd/MM/yyyy")}{evento.data_fim && ` — ${format(parseISO(evento.data_fim), "dd/MM/yyyy")}`}</span>
            {evento.local && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{evento.local}</span>}
          </div>
        </div>
        <Link to={`/eventos/${id}/editar`}><Button variant="outline"><Edit className="h-4 w-4 mr-2" />Editar</Button></Link>
      </div>

      {evento.objetivo && (
        <Card><CardContent className="py-4"><div className="flex items-start gap-2"><Target className="h-4 w-4 mt-0.5 text-primary" /><div><p className="text-sm font-medium">Objetivo</p><p className="text-sm text-muted-foreground">{evento.objetivo}</p></div></div></CardContent></Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold text-foreground">{atividadesConcluidas}/{atividades.length}</p><p className="text-xs text-muted-foreground">Atividades</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold text-foreground">{confirmados}/{convidados.length}</p><p className="text-xs text-muted-foreground">Confirmados / Convidados</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold text-destructive">R$ {fmt(totalGastos)}</p><p className="text-xs text-muted-foreground">Gastos (Pago: R$ {fmt(totalGastosPago)})</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold text-primary">R$ {fmt(totalVendasEsperadas)}</p><p className="text-xs text-muted-foreground">Vendas Esperadas</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><p className="text-2xl font-bold text-accent-foreground">R$ {fmt(totalVendasReal)}</p><p className="text-xs text-muted-foreground">Vendas Real</p></CardContent></Card>
        <Card><CardContent className="py-4 text-center"><div className="flex items-center justify-center gap-1"><Ticket className="h-4 w-4 text-primary" /><p className="text-2xl font-bold text-primary">R$ {fmt(totalIngressos)}</p></div><p className="text-xs text-muted-foreground">Ingressos Pagos</p></CardContent></Card>
      </div>

      <Tabs defaultValue="atividades">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="atividades">Atividades</TabsTrigger>
          <TabsTrigger value="cronograma">Cronograma</TabsTrigger>
          <TabsTrigger value="gastos">Gastos</TabsTrigger>
          <TabsTrigger value="vendas">Vendas</TabsTrigger>
          <TabsTrigger value="convidados">Convidados ({convidados.length})</TabsTrigger>
          <TabsTrigger value="materiais">Materiais ({materiais.length})</TabsTrigger>
          <TabsTrigger value="feedbacks">Feedbacks ({feedbacks.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="atividades">
          <AtividadesTab eventoId={id!} atividades={atividades} onRefresh={loadAll} toast={toast} />
        </TabsContent>
        <TabsContent value="cronograma">
          <CronogramaTab eventoId={id!} cronograma={cronograma} onRefresh={loadAll} toast={toast} />
        </TabsContent>
        <TabsContent value="gastos">
          <GastosTab eventoId={id!} gastos={gastos} onRefresh={loadAll} toast={toast} />
        </TabsContent>
        <TabsContent value="vendas">
          <VendasTab eventoId={id!} vendas={vendas} onRefresh={loadAll} toast={toast} />
        </TabsContent>
        <TabsContent value="convidados">
          <ConvidadosTab eventoId={id!} convidados={convidados} mentorados={mentorados} onRefresh={loadAll} toast={toast} />
        </TabsContent>
        <TabsContent value="materiais">
          <MateriaisTab eventoId={id!} materiais={materiais} evento={evento} onRefresh={loadAll} toast={toast} />
        </TabsContent>
        <TabsContent value="feedbacks">
          <FeedbacksTab eventoId={id!} feedbacks={feedbacks} convidados={convidados} onRefresh={loadAll} toast={toast} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ===================== ATIVIDADES TAB =====================
function AtividadesTab({ eventoId, atividades, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ fase: 'lancamento', atividade: '', responsavel: '' });
  const [editForm, setEditForm] = useState({ fase: 'lancamento', atividade: '', responsavel: '' });
  const [dragItem, setDragItem] = useState<any>(null);
  const [dropTarget, setDropTarget] = useState<{ fase: string; index: number } | null>(null);

  async function handleAdd() {
    if (!form.atividade) return;
    const maxOrdem = atividades.filter((a: any) => a.fase === form.fase).length;
    await supabase.from('evento_atividades').insert({ evento_id: eventoId, fase: form.fase, atividade: form.atividade, responsavel: form.responsavel || null, ordem: maxOrdem });
    setForm({ fase: 'lancamento', atividade: '', responsavel: '' });
    setOpen(false);
    onRefresh();
  }

  function openEdit(atv: any) {
    setEditingItem(atv);
    setEditForm({ fase: atv.fase, atividade: atv.atividade, responsavel: atv.responsavel || '' });
    setEditOpen(true);
  }

  async function handleSaveEdit() {
    if (!editingItem || !editForm.atividade) return;
    await supabase.from('evento_atividades').update({
      fase: editForm.fase, atividade: editForm.atividade, responsavel: editForm.responsavel || null,
    } as any).eq('id', editingItem.id);
    setEditOpen(false);
    setEditingItem(null);
    onRefresh();
  }

  async function toggleConcluida(atv: any) {
    await supabase.from('evento_atividades').update({ concluida: !atv.concluida, concluida_em: !atv.concluida ? new Date().toISOString() : null }).eq('id', atv.id);
    onRefresh(false);
  }

  async function handleDelete(atvId: string) {
    await supabase.from('evento_atividades').delete().eq('id', atvId);
    onRefresh(false);
  }

  async function handleDrop(targetFase: string, targetIndex: number) {
    if (!dragItem) return;
    const sourceFase = dragItem.fase;
    const sourceItems = atividades.filter((a: any) => a.fase === sourceFase).sort((a: any, b: any) => a.ordem - b.ordem);
    const targetItems = sourceFase === targetFase ? sourceItems : atividades.filter((a: any) => a.fase === targetFase).sort((a: any, b: any) => a.ordem - b.ordem);

    if (sourceFase === targetFase) {
      const oldIdx = sourceItems.findIndex((a: any) => a.id === dragItem.id);
      if (oldIdx === targetIndex) { setDragItem(null); setDropTarget(null); return; }
      const reordered = [...sourceItems];
      const [moved] = reordered.splice(oldIdx, 1);
      reordered.splice(targetIndex > oldIdx ? targetIndex - 1 : targetIndex, 0, moved);
      const updates = reordered.map((item: any, i: number) =>
        supabase.from('evento_atividades').update({ ordem: i } as any).eq('id', item.id)
      );
      await Promise.all(updates);
    } else {
      // Remove from source, reorder source
      const newSource = sourceItems.filter((a: any) => a.id !== dragItem.id);
      const newTarget = [...targetItems];
      newTarget.splice(targetIndex, 0, dragItem);
      const updates = [
        supabase.from('evento_atividades').update({ fase: targetFase, ordem: targetIndex } as any).eq('id', dragItem.id),
        ...newSource.map((item: any, i: number) =>
          supabase.from('evento_atividades').update({ ordem: i } as any).eq('id', item.id)
        ),
        ...newTarget.filter((item: any) => item.id !== dragItem.id).map((item: any, i: number) =>
          supabase.from('evento_atividades').update({ ordem: i >= targetIndex ? i + 1 : i } as any).eq('id', item.id)
        ),
      ];
      await Promise.all(updates);
    }
    setDragItem(null);
    setDropTarget(null);
    onRefresh(false);
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Atividades do Evento</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nova Atividade</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Fase</Label>
                <Select value={form.fase} onValueChange={v => setForm(f => ({ ...f, fase: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lancamento">Lançamento</SelectItem>
                    <SelectItem value="pre_evento">Pré-Evento</SelectItem>
                    <SelectItem value="durante_evento">Durante o Evento</SelectItem>
                    <SelectItem value="pos_evento">Pós-Evento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Atividade *</Label><Input value={form.atividade} onChange={e => setForm(f => ({ ...f, atividade: e.target.value }))} /></div>
              <div><Label>Responsável</Label><Input value={form.responsavel} onChange={e => setForm(f => ({ ...f, responsavel: e.target.value }))} /></div>
              <Button onClick={handleAdd} className="w-full">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Atividade</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Fase</Label>
                <Select value={editForm.fase} onValueChange={v => setEditForm(f => ({ ...f, fase: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lancamento">Lançamento</SelectItem>
                    <SelectItem value="pre_evento">Pré-Evento</SelectItem>
                    <SelectItem value="durante_evento">Durante o Evento</SelectItem>
                    <SelectItem value="pos_evento">Pós-Evento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Atividade *</Label><Input value={editForm.atividade} onChange={e => setEditForm(f => ({ ...f, atividade: e.target.value }))} /></div>
              <div><Label>Responsável</Label><Input value={editForm.responsavel} onChange={e => setEditForm(f => ({ ...f, responsavel: e.target.value }))} /></div>
              <Button onClick={handleSaveEdit} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {FASES_ORDER.map(fase => {
          const items = atividades.filter((a: any) => a.fase === fase).sort((a: any, b: any) => a.ordem - b.ordem);
          return (
            <div key={fase} className="mb-6 last:mb-0">
              <h3 className="text-sm font-semibold text-foreground mb-2">{FASE_LABELS[fase]}</h3>
              <div
                className={cn("space-y-1.5 min-h-[40px] rounded-lg p-1 transition-colors", dropTarget?.fase === fase && items.length === 0 ? "bg-primary/10" : "")}
                onDragOver={e => { e.preventDefault(); if (items.length === 0) setDropTarget({ fase, index: 0 }); }}
                onDrop={() => { if (items.length === 0) handleDrop(fase, 0); }}
              >
                {items.map((atv: any, idx: number) => (
                  <div key={atv.id}>
                    {/* Drop zone above */}
                    <div
                      className={cn("h-1 rounded transition-colors -mt-0.5 mb-0.5", dropTarget?.fase === fase && dropTarget?.index === idx ? "bg-primary" : "bg-transparent")}
                      onDragOver={e => { e.preventDefault(); setDropTarget({ fase, index: idx }); }}
                      onDrop={e => { e.preventDefault(); e.stopPropagation(); handleDrop(fase, idx); }}
                    />
                    <div
                      draggable
                      onDragStart={() => setDragItem(atv)}
                      onDragEnd={() => { setDragItem(null); setDropTarget(null); }}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border border-border px-3 py-2 cursor-grab active:cursor-grabbing transition-opacity",
                        dragItem?.id === atv.id && "opacity-40"
                      )}
                    >
                      <div className="text-muted-foreground"><GripVertical className="h-4 w-4" /></div>
                      <Checkbox checked={atv.concluida} onCheckedChange={() => toggleConcluida(atv)} />
                      <span className={`flex-1 text-sm ${atv.concluida ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{atv.atividade}</span>
                      {atv.responsavel && <span className="text-xs text-muted-foreground">{atv.responsavel}</span>}
                      <Badge variant="outline" className="text-[10px] h-5">{FASE_LABELS[fase]}</Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(atv)}><Edit className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(atv.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                    {/* Drop zone below last item */}
                    {idx === items.length - 1 && (
                      <div
                        className={cn("h-1 rounded transition-colors mt-0.5", dropTarget?.fase === fase && dropTarget?.index === idx + 1 ? "bg-primary" : "bg-transparent")}
                        onDragOver={e => { e.preventDefault(); setDropTarget({ fase, index: idx + 1 }); }}
                        onDrop={e => { e.preventDefault(); e.stopPropagation(); handleDrop(fase, idx + 1); }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {atividades.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">Nenhuma atividade cadastrada.</p>}
      </CardContent>
    </Card>
  );
}

// ===================== CRONOGRAMA TAB =====================
function CronogramaTab({ eventoId, cronograma, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ dia: '', hora_inicio: '', hora_fim: '', descricao: '', responsavel: '' });
  const [editForm, setEditForm] = useState({ dia: '', hora_inicio: '', hora_fim: '', descricao: '', responsavel: '' });

  async function handleAdd() {
    if (!form.dia || !form.hora_inicio || !form.descricao) return;
    const maxOrdem = cronograma.filter((c: any) => c.dia === form.dia).length;
    await supabase.from('evento_cronograma').insert({
      evento_id: eventoId, dia: form.dia, hora_inicio: form.hora_inicio,
      hora_fim: form.hora_fim || null, descricao: form.descricao,
      responsavel: form.responsavel || null, ordem: maxOrdem,
    });
    setForm({ dia: '', hora_inicio: '', hora_fim: '', descricao: '', responsavel: '' });
    setOpen(false);
    onRefresh();
  }

  function openEdit(item: any) {
    setEditingItem(item);
    setEditForm({
      dia: item.dia, hora_inicio: item.hora_inicio?.slice(0, 5) || '',
      hora_fim: item.hora_fim?.slice(0, 5) || '', descricao: item.descricao, responsavel: item.responsavel || '',
    });
    setEditOpen(true);
  }

  async function handleSaveEdit() {
    if (!editingItem || !editForm.descricao) return;
    await supabase.from('evento_cronograma').update({
      dia: editForm.dia, hora_inicio: editForm.hora_inicio,
      hora_fim: editForm.hora_fim || null, descricao: editForm.descricao,
      responsavel: editForm.responsavel || null,
    } as any).eq('id', editingItem.id);
    setEditOpen(false);
    setEditingItem(null);
    onRefresh();
  }

  async function handleDelete(cId: string) {
    await supabase.from('evento_cronograma').delete().eq('id', cId);
    onRefresh();
  }

  const diasSet = new Set<string>();
  cronograma.forEach((c: any) => diasSet.add(String(c.dia)));
  const dias = Array.from(diasSet).sort();

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Cronograma Min a Min</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Novo Item do Cronograma</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Dia *</Label><Input type="date" value={form.dia} onChange={e => setForm(f => ({ ...f, dia: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Hora Início *</Label><Input type="time" value={form.hora_inicio} onChange={e => setForm(f => ({ ...f, hora_inicio: e.target.value }))} /></div>
                <div><Label>Hora Fim</Label><Input type="time" value={form.hora_fim} onChange={e => setForm(f => ({ ...f, hora_fim: e.target.value }))} /></div>
              </div>
              <div><Label>Descrição *</Label><Input value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} /></div>
              <div><Label>Responsável</Label><Input value={form.responsavel} onChange={e => setForm(f => ({ ...f, responsavel: e.target.value }))} /></div>
              <Button onClick={handleAdd} className="w-full">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Item do Cronograma</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Dia *</Label><Input type="date" value={editForm.dia} onChange={e => setEditForm(f => ({ ...f, dia: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Hora Início *</Label><Input type="time" value={editForm.hora_inicio} onChange={e => setEditForm(f => ({ ...f, hora_inicio: e.target.value }))} /></div>
                <div><Label>Hora Fim</Label><Input type="time" value={editForm.hora_fim} onChange={e => setEditForm(f => ({ ...f, hora_fim: e.target.value }))} /></div>
              </div>
              <div><Label>Descrição *</Label><Input value={editForm.descricao} onChange={e => setEditForm(f => ({ ...f, descricao: e.target.value }))} /></div>
              <div><Label>Responsável</Label><Input value={editForm.responsavel} onChange={e => setEditForm(f => ({ ...f, responsavel: e.target.value }))} /></div>
              <Button onClick={handleSaveEdit} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {dias.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">Nenhum item no cronograma.</p>}
        {dias.map(dia => (
          <div key={dia} className="mb-6 last:mb-0">
            <h3 className="text-sm font-semibold text-foreground mb-2">{format(parseISO(dia), "EEEE, dd 'de' MMMM", { locale: ptBR })}</h3>
            <div className="space-y-1.5">
              {cronograma.filter((c: any) => c.dia === dia).map((item: any) => (
                <div key={item.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2">
                  <span className="text-xs font-mono text-primary font-semibold whitespace-nowrap">{item.hora_inicio?.slice(0,5)}{item.hora_fim ? ` — ${item.hora_fim.slice(0,5)}` : ''}</span>
                  <span className="flex-1 text-sm text-foreground">{item.descricao}</span>
                  {item.responsavel && <span className="text-xs text-muted-foreground">{item.responsavel}</span>}
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(item)}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(item.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ===================== GASTOS TAB =====================
function GastosTab({ eventoId, gastos, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ descricao: '', categoria: 'outros', valor: '', data_gasto: '', observacoes: '' });
  const [editForm, setEditForm] = useState({ descricao: '', categoria: 'outros', valor: '', data_gasto: '', observacoes: '' });

  async function handleAdd() {
    if (!form.descricao || !form.valor) return;
    await supabase.from('evento_gastos').insert({
      evento_id: eventoId, descricao: form.descricao, categoria: form.categoria,
      valor: Number(form.valor), data_gasto: form.data_gasto || null, observacoes: form.observacoes || null,
    });
    setForm({ descricao: '', categoria: 'outros', valor: '', data_gasto: '', observacoes: '' });
    setOpen(false);
    onRefresh();
  }

  function openEdit(g: any) {
    setEditingItem(g);
    setEditForm({
      descricao: g.descricao, categoria: g.categoria, valor: String(g.valor),
      data_gasto: g.data_gasto || '', observacoes: g.observacoes || '',
    });
    setEditOpen(true);
  }

  async function handleSaveEdit() {
    if (!editingItem || !editForm.descricao) return;
    await supabase.from('evento_gastos').update({
      descricao: editForm.descricao, categoria: editForm.categoria,
      valor: Number(editForm.valor) || 0, data_gasto: editForm.data_gasto || null,
      observacoes: editForm.observacoes || null,
    } as any).eq('id', editingItem.id);
    setEditOpen(false);
    setEditingItem(null);
    onRefresh();
  }

  async function handleDelete(gId: string) {
    await supabase.from('evento_gastos').delete().eq('id', gId);
    onRefresh();
  }

  async function updatePago(gasto: any, field: string, value: any) {
    await supabase.from('evento_gastos').update({ [field]: value } as any).eq('id', gasto.id);
    onRefresh();
  }

  const totalByCategory = gastos.reduce((acc: Record<string, number>, g: any) => {
    acc[g.categoria] = (acc[g.categoria] || 0) + Number(g.valor);
    return acc;
  }, {});

  const totalGeral = gastos.reduce((s: number, g: any) => s + Number(g.valor), 0);
  const totalPago = gastos.reduce((s: number, g: any) => s + Number(g.valor_pago || 0), 0);
  const totalPendente = totalGeral - totalPago;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Controle de Gastos</CardTitle>
          {gastos.length > 0 && (
            <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
              <span>Total: R$ {fmt(totalGeral)}</span>
              <span className="text-primary">Pago: R$ {fmt(totalPago)}</span>
              <span className="text-destructive">Pendente: R$ {fmt(totalPendente)}</span>
            </div>
          )}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Novo Gasto</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Descrição *</Label><Input value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Categoria</Label>
                  <Select value={form.categoria} onValueChange={v => setForm(f => ({ ...f, categoria: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{GASTO_CATEGORIAS.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Valor (R$) *</Label><Input type="number" step="0.01" value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))} /></div>
              </div>
              <div><Label>Data</Label><Input type="date" value={form.data_gasto} onChange={e => setForm(f => ({ ...f, data_gasto: e.target.value }))} /></div>
              <div><Label>Observações</Label><Input value={form.observacoes} onChange={e => setForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
              <Button onClick={handleAdd} className="w-full">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Gasto</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Descrição *</Label><Input value={editForm.descricao} onChange={e => setEditForm(f => ({ ...f, descricao: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Categoria</Label>
                  <Select value={editForm.categoria} onValueChange={v => setEditForm(f => ({ ...f, categoria: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{GASTO_CATEGORIAS.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Valor (R$) *</Label><Input type="number" step="0.01" value={editForm.valor} onChange={e => setEditForm(f => ({ ...f, valor: e.target.value }))} /></div>
              </div>
              <div><Label>Data</Label><Input type="date" value={editForm.data_gasto} onChange={e => setEditForm(f => ({ ...f, data_gasto: e.target.value }))} /></div>
              <div><Label>Observações</Label><Input value={editForm.observacoes} onChange={e => setEditForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
              <Button onClick={handleSaveEdit} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {Object.keys(totalByCategory).length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {Object.entries(totalByCategory).map(([cat, val]) => (
              <Badge key={cat} variant="secondary" className="capitalize">{cat}: R$ {fmt(val as number)}</Badge>
            ))}
          </div>
        )}
        {gastos.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhum gasto registrado.</p> : (
          <Table>
            <TableHeader><TableRow>
              <TableHead>Descrição</TableHead><TableHead>Categoria</TableHead><TableHead>Data</TableHead>
              <TableHead className="text-right">Valor</TableHead><TableHead className="text-right">Valor Pago</TableHead>
              <TableHead className="text-center">Quitado</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {gastos.map((g: any) => (
                <TableRow key={g.id}>
                  <TableCell className="font-medium">{g.descricao}</TableCell>
                  <TableCell className="capitalize">{g.categoria}</TableCell>
                  <TableCell>{g.data_gasto ? format(parseISO(g.data_gasto), 'dd/MM/yyyy') : '-'}</TableCell>
                  <TableCell className="text-right">R$ {fmt(Number(g.valor))}</TableCell>
                  <TableCell className="text-right">
                    <Input type="number" step="0.01" className="w-28 h-7 text-right text-xs"
                      defaultValue={g.valor_pago || 0}
                      onBlur={e => updatePago(g, 'valor_pago', Number(e.target.value) || 0)} />
                  </TableCell>
                  <TableCell className="text-center">
                    <Checkbox checked={g.pago} onCheckedChange={v => updatePago(g, 'pago', v)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(g)}><Edit className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(g.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold">
                <TableCell colSpan={3}>Total</TableCell>
                <TableCell className="text-right">R$ {fmt(totalGeral)}</TableCell>
                <TableCell className="text-right">R$ {fmt(totalPago)}</TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

// ===================== VENDAS TAB =====================
function VendasTab({ eventoId, vendas, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingVenda, setEditingVenda] = useState<any>(null);
  const [editFullOpen, setEditFullOpen] = useState(false);
  const [editingFull, setEditingFull] = useState<any>(null);
  const [form, setForm] = useState({ produto: '', valor_unitario: '', quantidade_esperada: '', observacoes: '' });
  const [editForm, setEditForm] = useState({ quantidade_real: '', valor_real: '', observacoes: '' });
  const [editFullForm, setEditFullForm] = useState({ produto: '', valor_unitario: '', quantidade_esperada: '', observacoes: '' });

  async function handleAdd() {
    if (!form.produto || !form.valor_unitario) return;
    await supabase.from('evento_vendas').insert({
      evento_id: eventoId, produto: form.produto, valor_unitario: Number(form.valor_unitario),
      quantidade_esperada: Number(form.quantidade_esperada) || 0, quantidade_real: 0, valor_real: 0,
      observacoes: form.observacoes || null,
    });
    setForm({ produto: '', valor_unitario: '', quantidade_esperada: '', observacoes: '' });
    setOpen(false);
    onRefresh();
  }

  function openEditReal(v: any) {
    setEditingVenda(v);
    setEditForm({ quantidade_real: String(v.quantidade_real || 0), valor_real: String(v.valor_real || 0), observacoes: v.observacoes || '' });
    setEditOpen(true);
  }

  async function handleSaveEditReal() {
    if (!editingVenda) return;
    await supabase.from('evento_vendas').update({
      quantidade_real: Number(editForm.quantidade_real) || 0,
      valor_real: Number(editForm.valor_real) || 0,
      observacoes: editForm.observacoes || null,
    } as any).eq('id', editingVenda.id);
    setEditOpen(false);
    setEditingVenda(null);
    onRefresh();
  }

  function openEditFull(v: any) {
    setEditingFull(v);
    setEditFullForm({ produto: v.produto, valor_unitario: String(v.valor_unitario), quantidade_esperada: String(v.quantidade_esperada), observacoes: v.observacoes || '' });
    setEditFullOpen(true);
  }

  async function handleSaveEditFull() {
    if (!editingFull) return;
    await supabase.from('evento_vendas').update({
      produto: editFullForm.produto, valor_unitario: Number(editFullForm.valor_unitario) || 0,
      quantidade_esperada: Number(editFullForm.quantidade_esperada) || 0,
      observacoes: editFullForm.observacoes || null,
    } as any).eq('id', editingFull.id);
    setEditFullOpen(false);
    setEditingFull(null);
    onRefresh();
  }

  async function handleDelete(vId: string) {
    await supabase.from('evento_vendas').delete().eq('id', vId);
    onRefresh();
  }

  const totalEsperado = vendas.reduce((s: number, v: any) => s + (Number(v.valor_unitario) * Number(v.quantidade_esperada)), 0);
  const totalReal = vendas.reduce((s: number, v: any) => s + Number(v.valor_real), 0);
  const pctAtingido = totalEsperado > 0 ? ((totalReal / totalEsperado) * 100).toFixed(1) : '0';

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Forecast de Vendas</CardTitle>
          {vendas.length > 0 && (
            <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
              <span>Esperado: R$ {fmt(totalEsperado)}</span>
              <span className="text-primary">Realizado: R$ {fmt(totalReal)}</span>
              <span>({pctAtingido}% atingido)</span>
            </div>
          )}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nova Expectativa de Venda</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Produto *</Label><Input value={form.produto} onChange={e => setForm(f => ({ ...f, produto: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Valor Unitário *</Label><Input type="number" step="0.01" value={form.valor_unitario} onChange={e => setForm(f => ({ ...f, valor_unitario: e.target.value }))} /></div>
                <div><Label>Qtd Esperada</Label><Input type="number" value={form.quantidade_esperada} onChange={e => setForm(f => ({ ...f, quantidade_esperada: e.target.value }))} /></div>
              </div>
              <div><Label>Observações</Label><Input value={form.observacoes} onChange={e => setForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
              <Button onClick={handleAdd} className="w-full">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {/* Edit Real Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Venda Realizada — {editingVenda?.produto}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Esperado: R$ {editingVenda ? fmt(Number(editingVenda.valor_unitario) * Number(editingVenda.quantidade_esperada)) : '0'} ({editingVenda?.quantidade_esperada} un.)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Qtd Real</Label><Input type="number" value={editForm.quantidade_real} onChange={e => setEditForm(f => ({ ...f, quantidade_real: e.target.value }))} /></div>
                <div><Label>Valor Real (R$)</Label><Input type="number" step="0.01" value={editForm.valor_real} onChange={e => setEditForm(f => ({ ...f, valor_real: e.target.value }))} /></div>
              </div>
              <div><Label>Observações</Label><Input value={editForm.observacoes} onChange={e => setEditForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
              <Button onClick={handleSaveEditReal} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>
        {/* Edit Full Dialog */}
        <Dialog open={editFullOpen} onOpenChange={setEditFullOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Expectativa — {editingFull?.produto}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Produto *</Label><Input value={editFullForm.produto} onChange={e => setEditFullForm(f => ({ ...f, produto: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Valor Unitário *</Label><Input type="number" step="0.01" value={editFullForm.valor_unitario} onChange={e => setEditFullForm(f => ({ ...f, valor_unitario: e.target.value }))} /></div>
                <div><Label>Qtd Esperada</Label><Input type="number" value={editFullForm.quantidade_esperada} onChange={e => setEditFullForm(f => ({ ...f, quantidade_esperada: e.target.value }))} /></div>
              </div>
              <div><Label>Observações</Label><Input value={editFullForm.observacoes} onChange={e => setEditFullForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
              <Button onClick={handleSaveEditFull} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {vendas.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhuma venda cadastrada.</p> : (
          <div className="space-y-4">
            {vendas.map((v: any) => {
              const esperado = Number(v.valor_unitario) * Number(v.quantidade_esperada);
              const real = Number(v.valor_real);
              const pct = esperado > 0 ? ((real / esperado) * 100).toFixed(0) : '0';
              return (
                <div key={v.id} className="rounded-lg border border-border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm text-foreground">{v.produto}</p>
                      <p className="text-xs text-muted-foreground">Valor unit.: R$ {fmt(Number(v.valor_unitario))} · Qtd esperada: {v.quantidade_esperada}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={real >= esperado ? 'default' : 'secondary'}>{pct}%</Badge>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditFull(v)} title="Editar expectativa"><Edit className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditReal(v)} title="Registrar venda real"><DollarSign className="h-3.5 w-3.5 text-primary" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(v.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                    <div className="rounded-md bg-muted/50 p-2">
                      <p className="text-xs text-muted-foreground">Esperado</p>
                      <p className="font-semibold text-sm">R$ {fmt(esperado)}</p>
                    </div>
                    <div className="rounded-md bg-muted/50 p-2">
                      <p className="text-xs text-muted-foreground">Qtd Esperada</p>
                      <p className="font-semibold text-sm">{v.quantidade_esperada}</p>
                    </div>
                    <div className="rounded-md bg-primary/10 p-2">
                      <p className="text-xs text-muted-foreground">Qtd Real</p>
                      <p className="font-semibold text-sm">{v.quantidade_real}</p>
                    </div>
                    <div className="rounded-md bg-primary/10 p-2">
                      <p className="text-xs text-muted-foreground">Valor Real</p>
                      <p className="font-semibold text-sm">R$ {fmt(Number(v.valor_real))}</p>
                    </div>
                  </div>
                  {v.observacoes && <p className="text-xs text-muted-foreground">{v.observacoes}</p>}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ===================== MATERIAIS TAB =====================
function MateriaisTab({ eventoId, materiais, evento, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ nome: '', link_drive: '' });
  const [editForm, setEditForm] = useState({ nome: '', link_drive: '' });
  const [loadingTemplate, setLoadingTemplate] = useState(false);

  async function handleAdd() {
    if (!form.nome) return;
    await supabase.from('evento_materiais').insert({
      evento_id: eventoId, nome: form.nome, link_drive: form.link_drive || null,
    });
    setForm({ nome: '', link_drive: '' });
    setOpen(false);
    onRefresh();
  }

  function openEdit(m: any) {
    setEditingItem(m);
    setEditForm({ nome: m.nome, link_drive: m.link_drive || '' });
    setEditOpen(true);
  }

  async function handleSaveEdit() {
    if (!editingItem || !editForm.nome) return;
    await supabase.from('evento_materiais').update({
      nome: editForm.nome, link_drive: editForm.link_drive || null,
    } as any).eq('id', editingItem.id);
    setEditOpen(false);
    setEditingItem(null);
    onRefresh();
  }

  async function loadFromTemplate() {
    if (!evento?.template_id) return;
    setLoadingTemplate(true);
    const { data: templateMateriais } = await supabase
      .from('evento_template_materiais')
      .select('nome')
      .eq('template_id', evento.template_id);
    if (templateMateriais && templateMateriais.length > 0) {
      const existingNames = new Set(materiais.map((m: any) => m.nome.toLowerCase()));
      const newMateriais = templateMateriais.filter(tm => !existingNames.has(tm.nome.toLowerCase()));
      if (newMateriais.length > 0) {
        await supabase.from('evento_materiais').insert(
          newMateriais.map(tm => ({ evento_id: eventoId, nome: tm.nome }))
        );
        toast({ title: `${newMateriais.length} material(is) adicionado(s) do template` });
        onRefresh();
      } else {
        toast({ title: 'Todos os materiais do template já foram adicionados' });
      }
    }
    setLoadingTemplate(false);
  }

  async function togglePronto(mat: any) {
    await supabase.from('evento_materiais').update({ pronto: !mat.pronto } as any).eq('id', mat.id);
    onRefresh();
  }

  async function updateLink(mat: any, link: string) {
    await supabase.from('evento_materiais').update({ link_drive: link || null } as any).eq('id', mat.id);
    onRefresh();
  }

  async function handleDelete(mId: string) {
    await supabase.from('evento_materiais').delete().eq('id', mId);
    onRefresh();
  }

  const prontos = materiais.filter((m: any) => m.pronto).length;
  const semLink = materiais.filter((m: any) => !m.link_drive).length;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base flex items-center gap-2"><FileText className="h-4 w-4" />Materiais</CardTitle>
          {materiais.length > 0 && (
            <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
              <span>Prontos: {prontos}/{materiais.length}</span>
              {semLink > 0 && <span className="text-destructive">Sem link: {semLink}</span>}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {evento?.template_id && (
            <Button size="sm" variant="outline" onClick={loadFromTemplate} disabled={loadingTemplate}>
              Carregar do Template
            </Button>
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Novo Material</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Nome do Material *</Label><Input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Ex: Folder do evento, Banner..." /></div>
                <div><Label>Link do Drive</Label><Input value={form.link_drive} onChange={e => setForm(f => ({ ...f, link_drive: e.target.value }))} placeholder="https://drive.google.com/..." /></div>
                <Button onClick={handleAdd} className="w-full">Adicionar</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Material</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Nome do Material *</Label><Input value={editForm.nome} onChange={e => setEditForm(f => ({ ...f, nome: e.target.value }))} /></div>
              <div><Label>Link do Drive</Label><Input value={editForm.link_drive} onChange={e => setEditForm(f => ({ ...f, link_drive: e.target.value }))} placeholder="https://drive.google.com/..." /></div>
              <Button onClick={handleSaveEdit} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {materiais.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhum material cadastrado.</p> : (
          <div className="space-y-2">
            {materiais.map((m: any) => (
              <div key={m.id} className={cn("flex items-center gap-3 rounded-lg border px-3 py-2.5", m.link_drive ? 'border-border' : 'border-destructive/30 bg-destructive/5')}>
                <Checkbox checked={m.pronto} onCheckedChange={() => togglePronto(m)} />
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-medium", m.pronto && 'line-through text-muted-foreground')}>{m.nome}</p>
                  {!m.link_drive && <p className="text-xs text-destructive">⚠ Link pendente</p>}
                </div>
                <Input className="w-64 h-7 text-xs" placeholder="Link do Drive..." defaultValue={m.link_drive || ''} onBlur={e => updateLink(m, e.target.value)} />
                {m.link_drive && (
                  <a href={m.link_drive} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="icon" className="h-7 w-7"><ExternalLink className="h-3.5 w-3.5" /></Button>
                  </a>
                )}
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Edit className="h-3.5 w-3.5" /></Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(m.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ===================== CONVIDADOS TAB =====================
function MentoradoCombobox({ mentorados, value, onChange }: { mentorados: any[]; value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const selected = mentorados.find((m: any) => m.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between font-normal">
          {selected ? selected.nome_empresa : 'Buscar mentorado...'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar mentorado..." />
          <CommandList>
            <CommandEmpty>Nenhum mentorado encontrado.</CommandEmpty>
            <CommandGroup>
              {mentorados.map((m: any) => (
                <CommandItem key={m.id} value={m.nome_empresa} onSelect={() => { onChange(m.id); setOpen(false); }}>
                  <Check className={cn("mr-2 h-4 w-4", value === m.id ? "opacity-100" : "opacity-0")} />
                  {m.nome_empresa}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const OBJETIVO_OPTIONS = ['prospect', 'prova_social'];
const OBJETIVO_LABELS: Record<string, string> = { prospect: 'Prospect', prova_social: 'Prova Social' };
const CONFIRMACAO_FILTERS = [
  { value: 'todos', label: 'Todos' },
  { value: 'confirmados', label: 'Confirmados' },
  { value: 'nao_confirmados', label: 'Não Confirmados' },
  { value: 'confirmados_1m', label: 'Confirmados 1 mês antes' },
  { value: 'confirmados_2s', label: 'Confirmados 2 semanas antes' },
  { value: 'confirmados_1s', label: 'Confirmados 1 semana antes' },
  { value: 'confirmados_1d', label: 'Confirmados 1 dia antes' },
];

function ConvidadosTab({ eventoId, convidados, mentorados, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [tipoConvite, setTipoConvite] = useState<'externo' | 'mentorado'>('externo');
  const [filtro, setFiltro] = useState('todos');
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', empresa: '', mentorado_id: '', pagou_ingresso: false, valor_ingresso: '', faturamento_anual: '', quantidade_colaboradores: '', origem_convite: '', objetivo: 'prospect' });
  const [editForm, setEditForm] = useState({ nome: '', email: '', telefone: '', empresa: '', pagou_ingresso: false, valor_ingresso: '', faturamento_anual: '', quantidade_colaboradores: '', origem_convite: '', objetivo: 'prospect' });

  const filteredConvidados = useMemo(() => {
    const now = new Date();
    return convidados.filter((c: any) => {
      if (filtro === 'todos') return true;
      if (filtro === 'confirmados') return c.confirmado;
      if (filtro === 'nao_confirmados') return !c.confirmado;
      if (!c.confirmado || !c.data_confirmacao) return false;
      const confDate = new Date(c.data_confirmacao);
      const diffDays = Math.floor((now.getTime() - confDate.getTime()) / (1000 * 60 * 60 * 24));
      if (filtro === 'confirmados_1d') return diffDays <= 1;
      if (filtro === 'confirmados_1s') return diffDays <= 7;
      if (filtro === 'confirmados_2s') return diffDays <= 14;
      if (filtro === 'confirmados_1m') return diffDays <= 30;
      return true;
    });
  }, [convidados, filtro]);

  async function handleAdd() {
    const baseData: any = {
      evento_id: eventoId,
      pagou_ingresso: form.pagou_ingresso,
      valor_ingresso: Number(form.valor_ingresso) || 0,
      origem_convite: form.origem_convite || null,
      objetivo: form.objetivo,
    };

    if (tipoConvite === 'mentorado' && form.mentorado_id) {
      const m = mentorados.find((me: any) => me.id === form.mentorado_id);
      await supabase.from('evento_convidados').insert({
        ...baseData,
        mentorado_id: form.mentorado_id,
        nome: m?.nome_empresa || '', tipo: 'mentorado', empresa: m?.nome_empresa || '',
      });
    } else {
      if (!form.nome) return;
      await supabase.from('evento_convidados').insert({
        ...baseData,
        nome: form.nome, email: form.email || null,
        telefone: form.telefone || null, empresa: form.empresa || null, tipo: 'externo',
        faturamento_anual: form.faturamento_anual ? Number(form.faturamento_anual) : null,
        quantidade_colaboradores: form.quantidade_colaboradores ? Number(form.quantidade_colaboradores) : null,
      });
    }
    setForm({ nome: '', email: '', telefone: '', empresa: '', mentorado_id: '', pagou_ingresso: false, valor_ingresso: '', faturamento_anual: '', quantidade_colaboradores: '', origem_convite: '', objetivo: 'prospect' });
    setOpen(false);
    onRefresh();
  }

  function openEdit(c: any) {
    setEditingItem(c);
    setEditForm({
      nome: c.nome, email: c.email || '', telefone: c.telefone || '', empresa: c.empresa || '',
      pagou_ingresso: c.pagou_ingresso, valor_ingresso: String(c.valor_ingresso || ''),
      faturamento_anual: String(c.faturamento_anual || ''), quantidade_colaboradores: String(c.quantidade_colaboradores || ''),
      origem_convite: c.origem_convite || '', objetivo: c.objetivo || 'prospect',
    });
    setEditOpen(true);
  }

  async function handleSaveEdit() {
    if (!editingItem) return;
    await supabase.from('evento_convidados').update({
      nome: editForm.nome, email: editForm.email || null, telefone: editForm.telefone || null,
      empresa: editForm.empresa || null, pagou_ingresso: editForm.pagou_ingresso,
      valor_ingresso: Number(editForm.valor_ingresso) || 0,
      faturamento_anual: editForm.faturamento_anual ? Number(editForm.faturamento_anual) : null,
      quantidade_colaboradores: editForm.quantidade_colaboradores ? Number(editForm.quantidade_colaboradores) : null,
      origem_convite: editForm.origem_convite || null, objetivo: editForm.objetivo,
    } as any).eq('id', editingItem.id);
    setEditOpen(false);
    setEditingItem(null);
    onRefresh();
  }

  async function toggleField(conv: any, field: 'confirmado' | 'presente' | 'pagou_ingresso') {
    const updates: any = { [field]: !conv[field] };
    if (field === 'confirmado' && !conv.confirmado) {
      updates.data_confirmacao = new Date().toISOString();
    } else if (field === 'confirmado' && conv.confirmado) {
      updates.data_confirmacao = null;
    }
    await supabase.from('evento_convidados').update(updates).eq('id', conv.id);
    onRefresh();
  }

  async function handleDelete(cId: string) {
    await supabase.from('evento_convidados').delete().eq('id', cId);
    onRefresh();
  }

  const totalIngressos = convidados.filter((c: any) => c.pagou_ingresso).reduce((s: number, c: any) => s + Number(c.valor_ingresso || 0), 0);
  const totalConfirmados = convidados.filter((c: any) => c.confirmado).length;
  const totalPresentes = convidados.filter((c: any) => c.presente).length;
  const totalProspects = convidados.filter((c: any) => c.objetivo === 'prospect').length;
  const totalProvaSocial = convidados.filter((c: any) => c.objetivo === 'prova_social').length;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Convidados</CardTitle>
          <div className="flex gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
            <span>Confirmados: {totalConfirmados}/{convidados.length}</span>
            <span>Presentes: {totalPresentes}/{convidados.length}</span>
            <span>Prospects: {totalProspects}</span>
            <span>Prova Social: {totalProvaSocial}</span>
            <span className="text-primary">Ingressos pagos: R$ {fmt(totalIngressos)}</span>
          </div>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Novo Convidado</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button variant={tipoConvite === 'externo' ? 'default' : 'outline'} size="sm" onClick={() => setTipoConvite('externo')}>Externo</Button>
                <Button variant={tipoConvite === 'mentorado' ? 'default' : 'outline'} size="sm" onClick={() => setTipoConvite('mentorado')}>Mentorado</Button>
              </div>
              {tipoConvite === 'mentorado' ? (
                <div><Label>Mentorado</Label>
                  <MentoradoCombobox mentorados={mentorados} value={form.mentorado_id} onChange={v => setForm(f => ({ ...f, mentorado_id: v }))} />
                </div>
              ) : (
                <>
                  <div><Label>Nome *</Label><Input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} /></div>
                  <div><Label>Email</Label><Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
                  <div><Label>Telefone</Label><Input value={form.telefone} onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))} /></div>
                  <div><Label>Empresa</Label><Input value={form.empresa} onChange={e => setForm(f => ({ ...f, empresa: e.target.value }))} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Faturamento Anual</Label>
                      <Select value={form.faturamento_anual} onValueChange={v => setForm(f => ({ ...f, faturamento_anual: v }))}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>{FATURAMENTO_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label>Nº Colaboradores</Label>
                      <Select value={form.quantidade_colaboradores} onValueChange={v => setForm(f => ({ ...f, quantidade_colaboradores: v }))}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>{COLABORADORES_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Origem do Convite</Label><Input value={form.origem_convite} onChange={e => setForm(f => ({ ...f, origem_convite: e.target.value }))} placeholder="Ex: Indicação João, Evento X..." /></div>
                <div><Label>Objetivo</Label>
                  <Select value={form.objetivo} onValueChange={v => setForm(f => ({ ...f, objetivo: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="prospect">Prospect</SelectItem>
                      <SelectItem value="prova_social">Prova Social</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 items-end">
                <div className="flex items-center gap-2">
                  <Checkbox checked={form.pagou_ingresso} onCheckedChange={v => setForm(f => ({ ...f, pagou_ingresso: !!v }))} id="pagou_ingresso" />
                  <Label htmlFor="pagou_ingresso">Pagou Ingresso</Label>
                </div>
                <div><Label>Valor Ingresso (R$)</Label><Input type="number" step="0.01" value={form.valor_ingresso} onChange={e => setForm(f => ({ ...f, valor_ingresso: e.target.value }))} /></div>
              </div>
              <Button onClick={handleAdd} className="w-full">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Editar Convidado</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Nome</Label><Input value={editForm.nome} onChange={e => setEditForm(f => ({ ...f, nome: e.target.value }))} /></div>
              <div><Label>Email</Label><Input value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} /></div>
              <div><Label>Telefone</Label><Input value={editForm.telefone} onChange={e => setEditForm(f => ({ ...f, telefone: e.target.value }))} /></div>
              <div><Label>Empresa</Label><Input value={editForm.empresa} onChange={e => setEditForm(f => ({ ...f, empresa: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Origem do Convite</Label><Input value={editForm.origem_convite} onChange={e => setEditForm(f => ({ ...f, origem_convite: e.target.value }))} /></div>
                <div><Label>Objetivo</Label>
                  <Select value={editForm.objetivo} onValueChange={v => setEditForm(f => ({ ...f, objetivo: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="prospect">Prospect</SelectItem>
                      <SelectItem value="prova_social">Prova Social</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 items-end">
                <div className="flex items-center gap-2">
                  <Checkbox checked={editForm.pagou_ingresso} onCheckedChange={v => setEditForm(f => ({ ...f, pagou_ingresso: !!v }))} id="edit_pagou_ingresso" />
                  <Label htmlFor="edit_pagou_ingresso">Pagou Ingresso</Label>
                </div>
                <div><Label>Valor Ingresso (R$)</Label><Input type="number" step="0.01" value={editForm.valor_ingresso} onChange={e => setEditForm(f => ({ ...f, valor_ingresso: e.target.value }))} /></div>
              </div>
              <Button onClick={handleSaveEdit} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Filters */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {CONFIRMACAO_FILTERS.map(f => (
            <Button key={f.value} variant={filtro === f.value ? 'default' : 'outline'} size="sm" className="text-xs h-7"
              onClick={() => setFiltro(f.value)}>
              {f.label}
              {f.value !== 'todos' && (
                <span className="ml-1 opacity-70">
                  ({f.value === 'confirmados' ? totalConfirmados
                    : f.value === 'nao_confirmados' ? convidados.length - totalConfirmados
                    : convidados.filter((c: any) => {
                        if (!c.confirmado || !c.data_confirmacao) return false;
                        const diff = Math.floor((Date.now() - new Date(c.data_confirmacao).getTime()) / (1000*60*60*24));
                        if (f.value === 'confirmados_1d') return diff <= 1;
                        if (f.value === 'confirmados_1s') return diff <= 7;
                        if (f.value === 'confirmados_2s') return diff <= 14;
                        if (f.value === 'confirmados_1m') return diff <= 30;
                        return false;
                      }).length
                  })
                </span>
              )}
            </Button>
          ))}
        </div>

        {filteredConvidados.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhum convidado{filtro !== 'todos' ? ' neste filtro' : ''}.</p> : (
          <Table>
            <TableHeader><TableRow>
              <TableHead>Nome</TableHead><TableHead>Tipo</TableHead><TableHead>Objetivo</TableHead><TableHead>Origem</TableHead>
              <TableHead className="text-center">Confirmado</TableHead><TableHead className="text-center">Presente</TableHead>
              <TableHead className="text-center">Pago</TableHead><TableHead className="text-right">Ingresso</TableHead>
              <TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filteredConvidados.map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    <div>{c.nome}</div>
                    {c.empresa && <div className="text-xs text-muted-foreground">{c.empresa}</div>}
                  </TableCell>
                  <TableCell><Badge variant={c.tipo === 'mentorado' ? 'default' : 'secondary'} className="text-xs">{c.tipo === 'mentorado' ? 'Mentorado' : 'Externo'}</Badge></TableCell>
                  <TableCell><Badge variant={c.objetivo === 'prospect' ? 'outline' : 'secondary'} className="text-xs">{OBJETIVO_LABELS[c.objetivo] || 'Prospect'}</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c.origem_convite || '-'}</TableCell>
                  <TableCell className="text-center"><Checkbox checked={c.confirmado} onCheckedChange={() => toggleField(c, 'confirmado')} /></TableCell>
                  <TableCell className="text-center"><Checkbox checked={c.presente} onCheckedChange={() => toggleField(c, 'presente')} /></TableCell>
                  <TableCell className="text-center"><Checkbox checked={c.pagou_ingresso} onCheckedChange={() => toggleField(c, 'pagou_ingresso')} /></TableCell>
                  <TableCell className="text-right">{c.valor_ingresso > 0 ? `R$ ${fmt(Number(c.valor_ingresso))}` : '-'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(c)}><Edit className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(c.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

// ===================== FEEDBACKS TAB =====================
function FeedbacksTab({ eventoId, feedbacks, convidados, onRefresh, toast }: any) {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form, setForm] = useState({ nome_autor: '', nota: '5', comentario: '', pontos_positivos: '', pontos_melhoria: '', convidado_id: '' });
  const [editForm, setEditForm] = useState({ nome_autor: '', nota: '5', comentario: '', pontos_positivos: '', pontos_melhoria: '', convidado_id: '' });

  async function handleAdd() {
    await supabase.from('evento_feedbacks').insert({
      evento_id: eventoId, nome_autor: form.nome_autor || null,
      nota: Number(form.nota) || null, comentario: form.comentario || null,
      pontos_positivos: form.pontos_positivos || null, pontos_melhoria: form.pontos_melhoria || null,
      convidado_id: form.convidado_id || null,
    });
    setForm({ nome_autor: '', nota: '5', comentario: '', pontos_positivos: '', pontos_melhoria: '', convidado_id: '' });
    setOpen(false);
    onRefresh();
  }

  function openEdit(fb: any) {
    setEditingItem(fb);
    setEditForm({
      nome_autor: fb.nome_autor || '', nota: String(fb.nota || 5), comentario: fb.comentario || '',
      pontos_positivos: fb.pontos_positivos || '', pontos_melhoria: fb.pontos_melhoria || '',
      convidado_id: fb.convidado_id || '',
    });
    setEditOpen(true);
  }

  async function handleSaveEdit() {
    if (!editingItem) return;
    await supabase.from('evento_feedbacks').update({
      nome_autor: editForm.nome_autor || null, nota: Number(editForm.nota) || null,
      comentario: editForm.comentario || null, pontos_positivos: editForm.pontos_positivos || null,
      pontos_melhoria: editForm.pontos_melhoria || null, convidado_id: editForm.convidado_id || null,
    } as any).eq('id', editingItem.id);
    setEditOpen(false);
    setEditingItem(null);
    onRefresh();
  }

  async function handleDelete(fId: string) {
    await supabase.from('evento_feedbacks').delete().eq('id', fId);
    onRefresh();
  }

  const avgNota = feedbacks.length > 0 ? (feedbacks.reduce((s: number, f: any) => s + (Number(f.nota) || 0), 0) / feedbacks.filter((f: any) => f.nota).length).toFixed(1) : '-';

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Feedbacks</CardTitle>
          {feedbacks.length > 0 && <p className="text-xs text-muted-foreground mt-1">Nota média: {avgNota}/10</p>}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />Adicionar</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Novo Feedback</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Autor</Label><Input value={form.nome_autor} onChange={e => setForm(f => ({ ...f, nome_autor: e.target.value }))} /></div>
              {convidados.length > 0 && (
                <div><Label>Convidado (opcional)</Label>
                  <Select value={form.convidado_id} onValueChange={v => setForm(f => ({ ...f, convidado_id: v }))}>
                    <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Nenhum</SelectItem>
                      {convidados.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div><Label>Nota (0-10)</Label><Input type="number" min={0} max={10} value={form.nota} onChange={e => setForm(f => ({ ...f, nota: e.target.value }))} /></div>
              <div><Label>Comentário</Label><Textarea value={form.comentario} onChange={e => setForm(f => ({ ...f, comentario: e.target.value }))} rows={2} /></div>
              <div><Label>Pontos Positivos</Label><Textarea value={form.pontos_positivos} onChange={e => setForm(f => ({ ...f, pontos_positivos: e.target.value }))} rows={2} /></div>
              <div><Label>Pontos de Melhoria</Label><Textarea value={form.pontos_melhoria} onChange={e => setForm(f => ({ ...f, pontos_melhoria: e.target.value }))} rows={2} /></div>
              <Button onClick={handleAdd} className="w-full">Adicionar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Editar Feedback</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Autor</Label><Input value={editForm.nome_autor} onChange={e => setEditForm(f => ({ ...f, nome_autor: e.target.value }))} /></div>
              {convidados.length > 0 && (
                <div><Label>Convidado (opcional)</Label>
                  <Select value={editForm.convidado_id} onValueChange={v => setEditForm(f => ({ ...f, convidado_id: v }))}>
                    <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Nenhum</SelectItem>
                      {convidados.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div><Label>Nota (0-10)</Label><Input type="number" min={0} max={10} value={editForm.nota} onChange={e => setEditForm(f => ({ ...f, nota: e.target.value }))} /></div>
              <div><Label>Comentário</Label><Textarea value={editForm.comentario} onChange={e => setEditForm(f => ({ ...f, comentario: e.target.value }))} rows={2} /></div>
              <div><Label>Pontos Positivos</Label><Textarea value={editForm.pontos_positivos} onChange={e => setEditForm(f => ({ ...f, pontos_positivos: e.target.value }))} rows={2} /></div>
              <div><Label>Pontos de Melhoria</Label><Textarea value={editForm.pontos_melhoria} onChange={e => setEditForm(f => ({ ...f, pontos_melhoria: e.target.value }))} rows={2} /></div>
              <Button onClick={handleSaveEdit} className="w-full">Salvar</Button>
            </div>
          </DialogContent>
        </Dialog>

        {feedbacks.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhum feedback registrado.</p> : (
          <div className="space-y-4">
            {feedbacks.map((fb: any) => (
              <div key={fb.id} className="rounded-lg border border-border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">{fb.nome_autor || 'Anônimo'}</span>
                    {fb.nota && <Badge variant="outline">Nota: {fb.nota}/10</Badge>}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(fb)}><Edit className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(fb.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                  </div>
                </div>
                {fb.comentario && <p className="text-sm text-muted-foreground">{fb.comentario}</p>}
                {fb.pontos_positivos && <div><p className="text-xs font-medium text-primary">✅ Pontos Positivos</p><p className="text-sm text-muted-foreground">{fb.pontos_positivos}</p></div>}
                {fb.pontos_melhoria && <div><p className="text-xs font-medium text-destructive">⚠️ Pontos de Melhoria</p><p className="text-sm text-muted-foreground">{fb.pontos_melhoria}</p></div>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
