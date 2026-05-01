import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Plus, Zap, Eye, Trash2, Search, UserCheck, UserX, Calendar, Clock, Edit, CalendarIcon, ClipboardList } from 'lucide-react';
import { format, parseISO, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import SolicitacoesSection from '@/components/SolicitacoesSection';
import { TRACIONADOR_TEMAS as TEMAS } from '@/lib/tracionador-temas';

interface Interacao {
  id: string;
  mentorado_id: string;
  data_interacao: string;
  hora_interacao: string | null;
  tipo: string;
  tema: string;
  descritivo: string | null;
  tracionador_nome: string;
  engajamento_nivel: number | null;
  created_at: string;
}

interface Mentorado {
  id: string;
  nome_empresa: string;
  ativo: boolean;
}

interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  email: string | null;
}

export default function TracionadoresPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [interacoes, setInteracoes] = useState<Interacao[]>([]);
  const [mentorados, setMentorados] = useState<Mentorado[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [viewing, setViewing] = useState<Interacao | null>(null);
  const [search, setSearch] = useState('');
  const [filtroTema, setFiltroTema] = useState('todos');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formMentoradoId, setFormMentoradoId] = useState('');
  const [formData, setFormData] = useState('');
  const [formHora, setFormHora] = useState('');
  const [formTipo, setFormTipo] = useState('acionou');
  const [formTema, setFormTema] = useState('');
  const [formDescritivo, setFormDescritivo] = useState('');
  const [formTracionador, setFormTracionador] = useState('');
  const [formEngajamento, setFormEngajamento] = useState(5);

  const loadData = useCallback(async () => {
    if (!user) return;
    const [{ data: ints }, { data: ments }, { data: profs }] = await Promise.all([
      supabase.from('tracionador_interacoes').select('*').order('data_interacao', { ascending: false }),
      supabase.from('mentorados').select('id, nome_empresa, ativo'),
      supabase.from('profiles').select('id, user_id, display_name, email'),
    ]);
    setInteracoes((ints || []) as Interacao[]);
    setMentorados((ments || []) as Mentorado[]);
    setProfiles((profs || []) as Profile[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  const mentoradoMap = new Map(mentorados.map(m => [m.id, m]));

  const resetForm = () => {
    setFormMentoradoId('');
    setFormData('');
    setFormHora('');
    setFormTipo('acionou');
    setFormTema('');
    setFormDescritivo('');
    setFormTracionador('');
    setFormEngajamento(5);
    setEditingId(null);
  };

  const openEdit = (i: Interacao) => {
    setEditingId(i.id);
    setFormMentoradoId(i.mentorado_id);
    setFormData(i.data_interacao);
    setFormHora(i.hora_interacao?.substring(0, 5) || '');
    setFormTipo(i.tipo);
    setFormTema(i.tema);
    setFormDescritivo(i.descritivo || '');
    setFormTracionador(i.tracionador_nome);
    setFormEngajamento(i.engajamento_nivel ?? 5);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formMentoradoId || !formData || !formTema || !formTracionador) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    setSaving(true);
    const payload = {
      mentorado_id: formMentoradoId,
      data_interacao: formData,
      hora_interacao: formHora || null,
      tipo: formTipo,
      tema: formTema,
      descritivo: formDescritivo || null,
      tracionador_nome: formTracionador,
      engajamento_nivel: formEngajamento,
    };
    const { error } = editingId
      ? await supabase.from('tracionador_interacoes').update(payload).eq('id', editingId)
      : await supabase.from('tracionador_interacoes').insert(payload);
    setSaving(false);
    if (error) { toast.error('Erro ao salvar'); return; }
    toast.success(editingId ? 'Interação atualizada!' : 'Interação registrada!');
    setShowForm(false);
    resetForm();
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta interação?')) return;
    const { error } = await supabase.from('tracionador_interacoes').delete().eq('id', id);
    if (error) { toast.error('Erro ao excluir'); return; }
    toast.success('Interação excluída');
    loadData();
  };

  // Stats - based on latest engajamento_nivel per mentorado
  const mentoradosAtivos = mentorados.filter(m => m.ativo);
  const latestNivelMap = new Map<string, number>();
  interacoes.forEach(i => {
    if (!latestNivelMap.has(i.mentorado_id)) {
      latestNivelMap.set(i.mentorado_id, i.engajamento_nivel ?? 5);
    }
  });
  const engajados = mentoradosAtivos.filter(m => (latestNivelMap.get(m.id) ?? 0) >= 5).length;
  const naoEngajados = mentoradosAtivos.length - engajados;

  // Filtered list
  const filtered = interacoes.filter(i => {
    const m = mentoradoMap.get(i.mentorado_id);
    const matchSearch = !search || (m?.nome_empresa || '').toLowerCase().includes(search.toLowerCase()) || i.tracionador_nome.toLowerCase().includes(search.toLowerCase());
    const matchTema = filtroTema === 'todos' || i.tema === filtroTema;
    const matchTipo = filtroTipo === 'todos' || i.tipo === filtroTipo;
    return matchSearch && matchTema && matchTipo;
  });

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            Tracionadores
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Acompanhamento das interações e demandas dos tracionadores</p>
        </div>
      </div>

      <Tabs defaultValue="interacoes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="interacoes" className="flex items-center gap-2"><Zap className="h-4 w-4" /> Interações</TabsTrigger>
          <TabsTrigger value="demandas" className="flex items-center gap-2"><ClipboardList className="h-4 w-4" /> Demandas</TabsTrigger>
        </TabsList>

        <TabsContent value="interacoes" className="space-y-6">
          <div className="flex justify-end">
            <Button onClick={() => { resetForm(); setShowForm(true); }}>
              <Plus className="h-4 w-4 mr-2" /> Nova Interação
            </Button>
          </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Interações</CardTitle>
            <Zap className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold tabular-nums">{interacoes.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Engajados</CardTitle>
            <UserCheck className="h-5 w-5 text-success" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold tabular-nums text-success">{engajados}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Não Engajados</CardTitle>
            <UserX className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold tabular-nums text-destructive">{naoEngajados}</div></CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar empresa ou tracionador..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--background-card))]" />
        </div>
        <Select value={filtroTema} onValueChange={setFiltroTema}>
          <SelectTrigger className="w-[200px] bg-[hsl(var(--background-card))]"><SelectValue placeholder="Tema" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os temas</SelectItem>
            {TEMAS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filtroTipo} onValueChange={setFiltroTipo}>
          <SelectTrigger className="w-[180px] bg-[hsl(var(--background-card))]"><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            <SelectItem value="acionou">Tracionador acionou</SelectItem>
            <SelectItem value="foi_acionado">Tracionador foi acionado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">Nenhuma interação encontrada</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(i => {
            const m = mentoradoMap.get(i.mentorado_id);
            return (
              <Card key={i.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{m?.nome_empresa || 'Desconhecido'}</span>
                        <Badge variant={i.tipo === 'acionou' ? 'default' : 'secondary'} className="text-xs">
                          {i.tipo === 'acionou' ? 'Tracionador acionou' : 'Mentorado acionou'}
                        </Badge>
                        <Badge variant="outline" className="text-xs">{i.tema}</Badge>
                        <Badge variant="outline" className={`text-xs ${(i.engajamento_nivel ?? 0) >= 7 ? 'border-success text-success' : (i.engajamento_nivel ?? 0) >= 4 ? 'border-warning text-warning' : 'border-destructive text-destructive'}`}>
                          Engajamento: {i.engajamento_nivel ?? 0}/10
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{format(parseISO(i.data_interacao), 'dd/MM/yyyy')}</span>
                        {i.hora_interacao && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{i.hora_interacao.substring(0, 5)}</span>}
                        <span>Tracionador: {i.tracionador_nome}</span>
                      </div>
                      {i.descritivo && <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{i.descritivo}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => setViewing(i)}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(i)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(i.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

        </TabsContent>

        <TabsContent value="demandas">
          <SolicitacoesSection showMentoradoSelector />
        </TabsContent>
      </Tabs>

      {/* New Interaction Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg overflow-hidden rounded-[10px] border border-white bg-[hsl(var(--background-section))] p-0 gap-0 shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6">
            <DialogTitle>{editingId ? 'Editar Interação' : 'Nova Interação'}</DialogTitle>
            <DialogDescription>{editingId ? 'Edite os dados da interação' : 'Registre uma interação entre tracionador e mentorado'}</DialogDescription>
          </DialogHeader>

          <div className="max-h-[65vh] overflow-y-auto">
            <div className="space-y-2 p-5">

              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                <Label>Mentorado *</Label>
                <Select value={formMentoradoId} onValueChange={setFormMentoradoId}>
                  <SelectTrigger><SelectValue placeholder="Selecione o mentorado" /></SelectTrigger>
                  <SelectContent>
                    {mentoradosAtivos.sort((a, b) => a.nome_empresa.localeCompare(b.nome_empresa)).map(m => (
                      <SelectItem key={m.id} value={m.id}>{m.nome_empresa}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                  <Label>Data *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !formData && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData ? format(parse(formData, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : "Selecione a data"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent mode="single" selected={formData ? parse(formData, 'yyyy-MM-dd', new Date()) : undefined} onSelect={d => d && setFormData(format(d, 'yyyy-MM-dd'))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                  <Label>Hora</Label>
                  <Input type="time" value={formHora} onChange={e => setFormHora(e.target.value)} />
                </div>
              </div>

              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                <Label>Tracionador *</Label>
                <Select value={formTracionador} onValueChange={setFormTracionador}>
                  <SelectTrigger><SelectValue placeholder="Selecione o tracionador" /></SelectTrigger>
                  <SelectContent>
                    {profiles.sort((a, b) => (a.display_name || a.email || '').localeCompare(b.display_name || b.email || '')).map(p => (
                      <SelectItem key={p.user_id} value={p.display_name || p.email || p.user_id}>{p.display_name || p.email}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                <Label>Tipo *</Label>
                <Select value={formTipo} onValueChange={setFormTipo}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="acionou">Tracionador acionou o mentorado</SelectItem>
                    <SelectItem value="foi_acionado">Mentorado acionou o tracionador</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                <Label>Tema *</Label>
                <Select value={formTema} onValueChange={setFormTema}>
                  <SelectTrigger><SelectValue placeholder="Selecione o tema" /></SelectTrigger>
                  <SelectContent>
                    {TEMAS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                <Label>Descritivo</Label>
                <Textarea placeholder="Descreva o que foi discutido e como o tracionador ajudou..." value={formDescritivo} onChange={e => setFormDescritivo(e.target.value)} rows={4} />
              </div>

              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-3 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
                <Label>Nível de Engajamento: <span className="font-bold">{formEngajamento}/10</span></Label>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground whitespace-nowrap">Não Engajado</span>
                  <Slider value={[formEngajamento]} onValueChange={v => setFormEngajamento(v[0])} min={0} max={10} step={1} className="flex-1" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">Super Engajado</span>
                </div>
              </div>

            </div>
          </div>

          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="max-w-2xl overflow-hidden rounded-[10px] border border-white bg-[hsl(var(--background-section))] p-0 gap-0 shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6">
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Detalhes da Interação
            </DialogTitle>
            <DialogDescription>Visualização dos dados registrados</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="max-h-[65vh] overflow-y-auto p-5 space-y-4">
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">Informações Gerais</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Empresa</span><span className="font-medium">{mentoradoMap.get(viewing.mentorado_id)?.nome_empresa || 'Desconhecido'}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Data</span><span className="font-medium">{format(parseISO(viewing.data_interacao), 'dd/MM/yyyy')}</span></div>
                  {viewing.hora_interacao && <div className="flex justify-between"><span className="text-muted-foreground">Hora</span><span className="font-medium">{viewing.hora_interacao.substring(0, 5)}</span></div>}
                  <div className="flex justify-between"><span className="text-muted-foreground">Tracionador</span><span className="font-medium">{viewing.tracionador_nome}</span></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Tipo</span><Badge variant={viewing.tipo === 'acionou' ? 'default' : 'secondary'}>{viewing.tipo === 'acionou' ? 'Tracionador acionou' : 'Mentorado acionou'}</Badge></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Tema</span><Badge variant="outline">{viewing.tema}</Badge></div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Engajamento</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-muted rounded-full h-2">
                        <div className={`h-2 rounded-full ${(viewing.engajamento_nivel ?? 0) >= 7 ? 'bg-success' : (viewing.engajamento_nivel ?? 0) >= 4 ? 'bg-warning' : 'bg-destructive'}`} style={{ width: `${((viewing.engajamento_nivel ?? 0) / 10) * 100}%` }} />
                      </div>
                      <span className="font-medium text-sm">{viewing.engajamento_nivel ?? 0}/10</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              {viewing.descritivo && (
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base">Descritivo</CardTitle></CardHeader>
                  <CardContent><p className="text-sm whitespace-pre-wrap">{viewing.descritivo}</p></CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
