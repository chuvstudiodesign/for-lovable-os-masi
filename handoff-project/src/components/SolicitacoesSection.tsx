import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader2, Plus, Eye, Trash2, Search, Edit, CalendarIcon, ClipboardList, CheckCircle2, Clock3, AlertTriangle, ChevronsUpDown, Check, Ban, GripVertical, Send, MessageCircle } from 'lucide-react';
import { format, parse, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type Solicitacao = Database['public']['Tables']['tracionador_solicitacoes']['Row'];

const TEMAS = [
  'Aumentar Engajamento',
  'Mentorado Distante',
  'Reativação',
  'Acompanhamento de Resultados',
  'Renovação de Contrato',
  'Resolução de Problema',
  'Alinhamento de Expectativas',
  'Check-in de Relacionamento',
  'Reunião com Mentor',
  'Reunião com Consultor',
  'Assinar Contrato',
  'Pagamento em Atraso',
  'Problemas com Pagamento',
  'Gerar conexão com Mentorados',
];

const URGENCIAS = [
  { value: 'baixa', label: 'Baixa', color: 'text-muted-foreground border-muted' },
  { value: 'media', label: 'Média', color: 'text-warning border-warning' },
  { value: 'alta', label: 'Alta', color: 'text-destructive border-destructive' },
];

const KANBAN_COLUMNS = [
  { value: 'pendente', label: 'Pendente', icon: Clock3, color: 'text-warning', bgColor: 'bg-amber-50 dark:bg-amber-950/20', borderColor: 'border-amber-200 dark:border-amber-800' },
  { value: 'em_andamento', label: 'Em Andamento', icon: ClipboardList, color: 'text-primary', bgColor: 'bg-blue-50 dark:bg-blue-950/20', borderColor: 'border-blue-200 dark:border-blue-800' },
  { value: 'bloqueado', label: 'Bloqueado', icon: Ban, color: 'text-destructive', bgColor: 'bg-red-50 dark:bg-red-950/20', borderColor: 'border-red-200 dark:border-red-800' },
  { value: 'concluida', label: 'Concluída', icon: CheckCircle2, color: 'text-success', bgColor: 'bg-green-50 dark:bg-green-950/20', borderColor: 'border-green-200 dark:border-green-800' },
];

const STATUS_OPTIONS = KANBAN_COLUMNS;

interface Props {
  mentoradoId?: string;
  showMentoradoSelector?: boolean;
}

interface Mentorado {
  id: string;
  nome_empresa: string;
  ativo: boolean;
}

interface Profile {
  user_id: string;
  display_name: string | null;
  email: string | null;
}

interface Comentario {
  id: string;
  solicitacao_id: string;
  autor_id: string;
  texto: string;
  created_at: string;
}

export default function SolicitacoesSection({ mentoradoId, showMentoradoSelector = false }: Props) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [mentorados, setMentorados] = useState<Mentorado[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Solicitacao | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [dragging, setDragging] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Conclusion dialog state
  const [conclusionDialog, setConclusionDialog] = useState<{ id: string } | null>(null);
  const [conclusionText, setConclusionText] = useState('');
  const [conclusionEngagement, setConclusionEngagement] = useState<number>(5);
  const [savingConclusion, setSavingConclusion] = useState(false);

  // Comments state
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [novoComentario, setNovoComentario] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  const emptyForm = {
    mentorado_id: mentoradoId || '',
    tema: '',
    descricao: '',
    urgencia: 'media',
    tracionador_nome: '',
    prazo: '',
    status: 'pendente',
    observacoes_conclusao: '',
  };
  const [form, setForm] = useState(emptyForm);

  const loadData = useCallback(async () => {
    if (!user) return;
    let solQuery = supabase.from('tracionador_solicitacoes').select('*').order('created_at', { ascending: false });
    if (mentoradoId) solQuery = solQuery.eq('mentorado_id', mentoradoId);

    const [solRes, profsRes, mentsRes, roleRes] = await Promise.all([
      solQuery,
      supabase.from('profiles').select('user_id, display_name, email'),
      showMentoradoSelector ? supabase.from('mentorados').select('id, nome_empresa, ativo') : Promise.resolve({ data: [] }),
      supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }),
    ]);
    setSolicitacoes((solRes.data || []) as Solicitacao[]);
    setProfiles((profsRes.data || []) as Profile[]);
    if (showMentoradoSelector) setMentorados((mentsRes.data || []) as Mentorado[]);
    setIsAdmin(roleRes.data === true);
    setLoading(false);
  }, [user, mentoradoId, showMentoradoSelector]);

  useEffect(() => { loadData(); }, [loadData]);

  const mentoradoMap = new Map(mentorados.map(m => [m.id, m]));
  const profileMap = new Map(profiles.map(p => [p.user_id, p]));

  const resetForm = () => {
    setForm({ ...emptyForm, mentorado_id: mentoradoId || '' });
    setEditingId(null);
  };

  const openEdit = (s: Solicitacao) => {
    setEditingId(s.id);
    setForm({
      mentorado_id: s.mentorado_id,
      tema: s.tema,
      descricao: s.descricao || '',
      urgencia: s.urgencia,
      tracionador_nome: s.tracionador_nome,
      prazo: s.prazo || '',
      status: s.status,
      observacoes_conclusao: s.observacoes_conclusao || '',
    });
    setShowForm(true);
  };

  const sendSlackNotification = async (empresa: string, tema: string, tracionador: string, urgencia: string, descricao: string, prazo: string, tracionadorEmail?: string) => {
    try {
      const profile = profiles.find(p => p.user_id === user?.id);
      const criado_por = profile?.display_name || profile?.email || 'Usuário';
      await supabase.functions.invoke('notify-slack-demanda', {
        body: {
          empresa,
          tema,
          tracionador,
          tracionador_email: tracionadorEmail || undefined,
          urgencia,
          descricao: descricao || undefined,
          prazo: prazo ? format(parse(prazo, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : undefined,
          criado_por,
        },
      });
    } catch (err) {
      console.error('Slack notification error:', err);
    }
  };

  const handleSave = async () => {
    const mid = mentoradoId || form.mentorado_id;
    if (!mid || !form.tema || !form.tracionador_nome) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    setSaving(true);
    const payload: any = {
      mentorado_id: mid,
      tema: form.tema,
      descricao: form.descricao || null,
      urgencia: form.urgencia,
      tracionador_nome: form.tracionador_nome,
      prazo: form.prazo || null,
      status: form.status,
      observacoes_conclusao: form.observacoes_conclusao || null,
      solicitado_por: user!.id,
    };
    if (form.status === 'concluida' && !editingId) {
      payload.concluida_em = new Date().toISOString();
    }
    const isNew = !editingId;
    const { error } = editingId
      ? await supabase.from('tracionador_solicitacoes').update(payload).eq('id', editingId)
      : await supabase.from('tracionador_solicitacoes').insert(payload);
    setSaving(false);
    if (error) { toast.error('Erro ao salvar'); console.error(error); return; }
    toast.success(editingId ? 'Demanda atualizada!' : 'Demanda criada!');

    if (isNew) {
      const empresa = mentoradoMap.get(mid)?.nome_empresa || mid;
      const tracionadorProfile = profiles.find(p => (p.display_name || p.email) === form.tracionador_nome);
      sendSlackNotification(empresa, form.tema, form.tracionador_nome, form.urgencia, form.descricao, form.prazo, tracionadorProfile?.email || undefined);
    }

    setShowForm(false);
    resetForm();
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta demanda?')) return;
    const { error } = await supabase.from('tracionador_solicitacoes').delete().eq('id', id);
    if (error) { toast.error('Erro ao excluir'); return; }
    toast.success('Demanda excluída');
    loadData();
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    // If moving to concluida, show conclusion dialog
    if (newStatus === 'concluida') {
      setConclusionDialog({ id });
      setConclusionText('');
      setConclusionEngagement(5);
      return;
    }
    const update: any = { status: newStatus, concluida_em: null };
    const { error } = await supabase.from('tracionador_solicitacoes').update(update).eq('id', id);
    if (error) { toast.error('Erro ao atualizar status'); return; }
    toast.success('Status atualizado');
    loadData();
  };

  const handleConclusionSave = async () => {
    if (!conclusionDialog) return;
    if (!conclusionText.trim()) {
      toast.error('Preencha a conclusão da demanda');
      return;
    }
    setSavingConclusion(true);

    // Find the solicitação to get mentorado_id and tracionador_nome
    const sol = solicitacoes.find(s => s.id === conclusionDialog.id);

    const { error } = await supabase.from('tracionador_solicitacoes').update({
      status: 'concluida',
      concluida_em: new Date().toISOString(),
      observacoes_conclusao: conclusionText || null,
      engajamento_conclusao: conclusionEngagement,
    }).eq('id', conclusionDialog.id);

    if (error) { setSavingConclusion(false); toast.error('Erro ao concluir demanda'); return; }

    // Create interaction record with engagement level
    if (sol) {
      await supabase.from('tracionador_interacoes').insert({
        mentorado_id: sol.mentorado_id,
        tracionador_nome: sol.tracionador_nome,
        tema: sol.tema,
        tipo: 'acionou',
        data_interacao: new Date().toISOString().split('T')[0],
        engajamento_nivel: conclusionEngagement,
        descritivo: `Conclusão da demanda: ${conclusionText.substring(0, 300)}`,
      });
    }

    setSavingConclusion(false);
    toast.success('Demanda concluída!');
    setConclusionDialog(null);
    loadData();
  };

  // Comments
  const loadComentarios = async (solicitacaoId: string) => {
    const { data } = await supabase
      .from('tracionador_solicitacao_comentarios')
      .select('*')
      .eq('solicitacao_id', solicitacaoId)
      .order('created_at', { ascending: true });
    setComentarios((data || []) as Comentario[]);
  };

  const handleAddComentario = async () => {
    if (!viewing || !novoComentario.trim()) return;
    setSendingComment(true);
    const { error } = await supabase.from('tracionador_solicitacao_comentarios').insert({
      solicitacao_id: viewing.id,
      autor_id: user!.id,
      texto: novoComentario.trim(),
    });
    setSendingComment(false);
    if (error) { toast.error('Erro ao adicionar comentário'); return; }
    setNovoComentario('');
    loadComentarios(viewing.id);
  };

  const handleDeleteComentario = async (id: string) => {
    const { error } = await supabase.from('tracionador_solicitacao_comentarios').delete().eq('id', id);
    if (error) { toast.error('Erro ao excluir comentário'); return; }
    if (viewing) loadComentarios(viewing.id);
  };

  const openViewing = (s: Solicitacao) => {
    setViewing(s);
    setNovoComentario('');
    loadComentarios(s.id);
  };

  const filtered = solicitacoes.filter(s => {
    const m = mentoradoMap.get(s.mentorado_id);
    return !search ||
      (m?.nome_empresa || '').toLowerCase().includes(search.toLowerCase()) ||
      s.tracionador_nome.toLowerCase().includes(search.toLowerCase()) ||
      s.tema.toLowerCase().includes(search.toLowerCase());
  });

  const getUrgenciaBadge = (urgencia: string) => {
    const u = URGENCIAS.find(x => x.value === urgencia);
    return <Badge variant="outline" className={`text-xs ${u?.color || ''}`}>{u?.label || urgencia}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const s = STATUS_OPTIONS.find(x => x.value === status);
    if (!s) return <Badge variant="outline" className="text-xs">{status}</Badge>;
    const Icon = s.icon;
    return (
      <Badge variant="outline" className={`text-xs ${s.color} gap-1`}>
        <Icon className="h-3 w-3" /> {s.label}
      </Badge>
    );
  };

  if (loading) {
    return <div className="flex items-center justify-center h-32"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4">
      {/* Header + Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {showMentoradoSelector && (
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar empresa, tracionador ou tema..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--background-card))]" />
          </div>
        )}
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="ml-auto">
          <Plus className="h-4 w-4 mr-2" /> Nova Demanda
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-4">
        {KANBAN_COLUMNS.map(col => {
          const colItems = filtered.filter(s => s.status === col.value);
          const Icon = col.icon;
          return (
            <div
              key={col.value}
                className={cn(
                  "min-w-0 rounded-lg border p-3 min-h-[200px] transition-colors",
                col.bgColor, col.borderColor,
                dragging && "border-dashed border-2"
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const cardId = e.dataTransfer.getData('text/plain');
                setDragging(null);
                if (cardId) handleStatusChange(cardId, col.value);
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon className={cn("h-4 w-4", col.color)} />
                  <span className="text-sm font-semibold">{col.label}</span>
                </div>
                <Badge variant="secondary" className="text-xs">{colItems.length}</Badge>
              </div>
              <div className="min-w-0">
                <div className="space-y-2 min-w-0 pr-1">
                  {colItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">Nenhuma demanda</p>
                  ) : (
                    colItems.map(s => {
                      const m = mentoradoMap.get(s.mentorado_id);
                      return (
                        <Card
                          key={s.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', s.id);
                            setDragging(s.id);
                          }}
                          onDragEnd={() => setDragging(null)}
                            className={cn(
                              "w-full min-w-0 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing",
                            dragging === s.id && "opacity-50"
                          )}
                        >
                          <CardContent className="min-w-0 p-3 space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex items-start gap-1.5 flex-1 min-w-0">
                                <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                  {showMentoradoSelector && (
                                    <p className="text-xs font-semibold truncate">{m?.nome_empresa || 'Desconhecido'}</p>
                                  )}
                                  <p className="text-xs text-muted-foreground break-words">{s.tema}</p>
                                </div>
                              </div>
                              <div className="shrink-0">{getUrgenciaBadge(s.urgencia)}</div>
                            </div>
                            <div className="text-[11px] text-muted-foreground space-y-0.5 min-w-0">
                              <p className="break-words">Tracionador: {s.tracionador_nome}</p>
                              {s.prazo && <p className="break-words">Prazo: {format(parseISO(s.prazo), 'dd/MM/yyyy')}</p>}
                            </div>
                            {s.descricao && <p className="text-[11px] text-muted-foreground break-words line-clamp-3">{s.descricao}</p>}
                            <div className="flex flex-wrap items-center justify-end gap-1 pt-2 border-t">
                              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={(e) => { e.stopPropagation(); openViewing(s); }}><Eye className="h-3 w-3" /></Button>
                              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={(e) => { e.stopPropagation(); openEdit(s); }}><Edit className="h-3 w-3" /></Button>
                              {isAdmin && (
                                <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Demanda' : 'Nova Demanda'}</DialogTitle>
            <DialogDescription>{editingId ? 'Edite os dados da demanda' : 'Crie uma nova demanda para um tracionador'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {showMentoradoSelector && (
              <div className="space-y-2">
                <Label>Mentorado *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" className={cn("w-full justify-between font-normal", !form.mentorado_id && "text-muted-foreground")}>
                      {form.mentorado_id ? mentorados.find(m => m.id === form.mentorado_id)?.nome_empresa || 'Selecione' : 'Selecione o mentorado'}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Buscar mentorado..." />
                      <CommandList>
                        <CommandEmpty>Nenhum mentorado encontrado.</CommandEmpty>
                        <CommandGroup>
                          {mentorados.filter(m => m.ativo).sort((a, b) => a.nome_empresa.localeCompare(b.nome_empresa)).map(m => (
                            <CommandItem key={m.id} value={m.nome_empresa} onSelect={() => setForm(p => ({ ...p, mentorado_id: m.id }))}>
                              <Check className={cn("mr-2 h-4 w-4", form.mentorado_id === m.id ? "opacity-100" : "opacity-0")} />
                              {m.nome_empresa}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            )}
            <div className="space-y-2">
              <Label>Tracionador *</Label>
              <Select value={form.tracionador_nome} onValueChange={v => setForm(p => ({ ...p, tracionador_nome: v }))}>
                <SelectTrigger><SelectValue placeholder="Selecione o tracionador" /></SelectTrigger>
                <SelectContent>
                  {profiles.sort((a, b) => (a.display_name || a.email || '').localeCompare(b.display_name || b.email || '')).map(p => (
                    <SelectItem key={p.user_id} value={p.display_name || p.email || p.user_id}>{p.display_name || p.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tema *</Label>
              <Select value={form.tema} onValueChange={v => setForm(p => ({ ...p, tema: v }))}>
                <SelectTrigger><SelectValue placeholder="Selecione o tema" /></SelectTrigger>
                <SelectContent>
                  {TEMAS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Urgência</Label>
                <Select value={form.urgencia} onValueChange={v => setForm(p => ({ ...p, urgencia: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {URGENCIAS.map(u => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Prazo</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !form.prazo && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {form.prazo ? format(parse(form.prazo, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : "Selecione"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={form.prazo ? parse(form.prazo, 'yyyy-MM-dd', new Date()) : undefined} onSelect={d => d && setForm(p => ({ ...p, prazo: format(d, 'yyyy-MM-dd') }))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            {editingId && (
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea placeholder="Descreva a demanda..." value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} rows={3} />
            </div>
            {editingId && form.status === 'concluida' && (
              <div className="space-y-2">
                <Label>Observações da Conclusão</Label>
                <Textarea placeholder="O que foi feito, resultado..." value={form.observacoes_conclusao} onChange={e => setForm(p => ({ ...p, observacoes_conclusao: e.target.value }))} rows={2} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Conclusion Dialog */}
      <Dialog open={!!conclusionDialog} onOpenChange={() => setConclusionDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Concluir Demanda
            </DialogTitle>
            <DialogDescription>Descreva como foi a conclusão desta demanda.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Como foi a conclusão? <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="O que foi feito, resultados alcançados..."
                value={conclusionText}
                onChange={e => setConclusionText(e.target.value)}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Nível de Engajamento do Mentorado <span className="text-destructive">*</span></Label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={conclusionEngagement}
                  onChange={e => setConclusionEngagement(Number(e.target.value))}
                  className="flex-1 accent-primary"
                />
                <span className={cn(
                  "text-lg font-bold min-w-[2rem] text-center",
                  conclusionEngagement >= 7 ? "text-success" : conclusionEngagement >= 4 ? "text-warning" : "text-destructive"
                )}>
                  {conclusionEngagement}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">0 = Nenhum engajamento · 10 = Totalmente engajado</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConclusionDialog(null)}>Cancelar</Button>
            <Button onClick={handleConclusionSave} disabled={savingConclusion}>
              {savingConclusion && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Concluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog with Comments */}
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              Detalhes da Demanda
            </DialogTitle>
          </DialogHeader>
          {viewing && (
            <ScrollArea className="flex-1 pr-2">
              <div className="space-y-3 text-sm">
                {showMentoradoSelector && (
                  <div className="flex justify-between"><span className="text-muted-foreground">Empresa</span><span className="font-medium">{mentoradoMap.get(viewing.mentorado_id)?.nome_empresa || '-'}</span></div>
                )}
                <div className="flex justify-between"><span className="text-muted-foreground">Tema</span><Badge variant="outline">{viewing.tema}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tracionador</span><span className="font-medium">{viewing.tracionador_nome}</span></div>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Urgência</span>{getUrgenciaBadge(viewing.urgencia)}</div>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Status</span>{getStatusBadge(viewing.status)}</div>
                {viewing.prazo && <div className="flex justify-between"><span className="text-muted-foreground">Prazo</span><span className="font-medium">{format(parseISO(viewing.prazo), 'dd/MM/yyyy')}</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Criada em</span><span className="font-medium">{format(parseISO(viewing.created_at), 'dd/MM/yyyy')}</span></div>
                {viewing.concluida_em && <div className="flex justify-between"><span className="text-muted-foreground">Concluída em</span><span className="font-medium">{format(parseISO(viewing.concluida_em), 'dd/MM/yyyy')}</span></div>}
                {viewing.descricao && (
                  <div className="pt-2 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Descrição</p>
                    <p className="whitespace-pre-wrap">{viewing.descricao}</p>
                  </div>
                )}
                {viewing.observacoes_conclusao && (
                  <div className="pt-2 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Observações da Conclusão</p>
                    <p className="whitespace-pre-wrap">{viewing.observacoes_conclusao}</p>
                  </div>
                )}
                {viewing.status === 'concluida' && (viewing as any).engajamento_conclusao != null && (
                  <div className="pt-2 border-t">
                    <p className="text-muted-foreground text-xs mb-1">Engajamento na Conclusão</p>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-lg font-bold",
                        (viewing as any).engajamento_conclusao >= 7 ? "text-success" : (viewing as any).engajamento_conclusao >= 4 ? "text-warning" : "text-destructive"
                      )}>
                        {(viewing as any).engajamento_conclusao}
                      </span>
                      <span className="text-muted-foreground text-xs">/ 10</span>
                    </div>
                  </div>
                )}

                {/* Comments Section */}
                <Separator className="my-3" />
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold">Comentários</span>
                    <Badge variant="secondary" className="text-xs">{comentarios.length}</Badge>
                  </div>

                  {comentarios.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">Nenhum comentário ainda.</p>
                  ) : (
                    <div className="space-y-2">
                      {comentarios.map(c => {
                        const autor = profileMap.get(c.autor_id);
                        return (
                          <div key={c.id} className="rounded-md border bg-muted/30 p-2.5 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium">{autor?.display_name || autor?.email || 'Usuário'}</span>
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-muted-foreground">{format(parseISO(c.created_at), "dd/MM/yyyy 'às' HH:mm")}</span>
                                {c.autor_id === user?.id && (
                                  <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => handleDeleteComentario(c.id)}>
                                    <Trash2 className="h-3 w-3 text-destructive" />
                                  </Button>
                                )}
                              </div>
                            </div>
                            <p className="text-xs whitespace-pre-wrap">{c.texto}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add comment */}
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Adicionar comentário..."
                      value={novoComentario}
                      onChange={e => setNovoComentario(e.target.value)}
                      rows={2}
                      className="flex-1 text-xs"
                      onKeyDown={e => {
                        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                          handleAddComentario();
                        }
                      }}
                    />
                    <Button size="icon" className="shrink-0 self-end" disabled={sendingComment || !novoComentario.trim()} onClick={handleAddComentario}>
                      {sendingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
