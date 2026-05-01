import { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Cake, Gift, MessageCircle, CalendarDays, PartyPopper, ChevronLeft, ChevronRight, Search, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfWeek, endOfWeek, parseISO, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface Socio {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  data_aniversario: string | null;
  mentorado_id: string;
}

interface Mentorado {
  id: string;
  nome_empresa: string;
  ativo: boolean;
}

interface AniversarianteRow {
  socio: Socio;
  mentorado: Mentorado;
  registro?: {
    id: string;
    brinde_enviado: boolean;
    descricao_brinde: string | null;
    valor_brinde: number | null;
    mensagem_whatsapp: boolean;
    observacoes: string | null;
  };
}

type FilterType = 'todos' | 'sem_brinde' | 'sem_whatsapp' | 'pendentes';

export default function AniversariantesPage() {
  const { user } = useAuth();
  const [aniversariantes, setAniversariantes] = useState<AniversarianteRow[]>([]);
  const [sociosSemData, setSociosSemData] = useState<{ socio: Socio; mentorado: Mentorado }[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<AniversarianteRow | null>(null);
  const [formData, setFormData] = useState({
    brinde_enviado: false,
    descricao_brinde: '',
    valor_brinde: '',
    mensagem_whatsapp: false,
    observacoes: '',
  });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<FilterType>('todos');
  const [monthOffset, setMonthOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [savingDateSocioId, setSavingDateSocioId] = useState<string | null>(null);
  const today = new Date();
  const currentYear = today.getFullYear();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

  const viewedDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const viewedMonth = viewedDate.getMonth();
  const viewedMonthLabel = format(viewedDate, "MMMM 'de' yyyy", { locale: ptBR });

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    setLoading(true);
    const [sociosRes, mentoradosRes, registrosRes] = await Promise.all([
      supabase.from('socios').select('id, nome, email, telefone, data_aniversario, mentorado_id'),
      supabase.from('mentorados').select('id, nome_empresa, ativo'),
      supabase.from('aniversariantes_registros').select('*').eq('ano', currentYear),
    ]);

    if (sociosRes.error || mentoradosRes.error || registrosRes.error) {
      toast.error('Erro ao carregar dados');
      setLoading(false);
      return;
    }

    const mentoradoMap = new Map(mentoradosRes.data.map((m: any) => [m.id, m]));
    const registroMap = new Map((registrosRes.data || []).map((r: any) => [r.socio_id, r]));

    const rows: AniversarianteRow[] = [];
    const semData: { socio: Socio; mentorado: Mentorado }[] = [];

    (sociosRes.data || []).forEach((s: any) => {
      const m = mentoradoMap.get(s.mentorado_id);
      if (!m) return;
      if (s.data_aniversario) {
        rows.push({ socio: s, mentorado: m, registro: registroMap.get(s.id) || undefined });
      } else {
        semData.push({ socio: s, mentorado: m });
      }
    });

    setAniversariantes(rows);
    setSociosSemData(semData);
    setLoading(false);
  }

  function isBirthdayInMonth(dateStr: string, month: number) {
    return parseISO(dateStr).getMonth() === month;
  }

  function isBirthdayThisWeek(dateStr: string) {
    const d = parseISO(dateStr);
    const birthdayThisYear = new Date(currentYear, d.getMonth(), d.getDate());
    return isWithinInterval(birthdayThisYear, { start: weekStart, end: weekEnd });
  }

  function applyFilter(rows: AniversarianteRow[]) {
    switch (filter) {
      case 'sem_brinde': return rows.filter(r => !r.registro?.brinde_enviado);
      case 'sem_whatsapp': return rows.filter(r => !r.registro?.mensagem_whatsapp);
      case 'pendentes': return rows.filter(r => !r.registro?.brinde_enviado || !r.registro?.mensagem_whatsapp);
      default: return rows;
    }
  }

  function applySearch(rows: AniversarianteRow[]) {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(r => r.socio.nome.toLowerCase().includes(q) || r.mentorado.nome_empresa.toLowerCase().includes(q));
  }

  const weekBirthdays = useMemo(() => {
    const filtered = aniversariantes.filter(a => a.socio.data_aniversario && isBirthdayThisWeek(a.socio.data_aniversario));
    return applySearch(applyFilter(filtered));
  }, [aniversariantes, filter, search]);

  const monthBirthdays = useMemo(() => {
    const filtered = aniversariantes
      .filter(a => a.socio.data_aniversario && isBirthdayInMonth(a.socio.data_aniversario, viewedMonth))
      .sort((a, b) => parseISO(a.socio.data_aniversario!).getDate() - parseISO(b.socio.data_aniversario!).getDate());
    return applySearch(applyFilter(filtered));
  }, [aniversariantes, filter, viewedMonth, search]);

  function openDialog(row: AniversarianteRow) {
    setSelected(row);
    setFormData({
      brinde_enviado: row.registro?.brinde_enviado ?? false,
      descricao_brinde: row.registro?.descricao_brinde ?? '',
      valor_brinde: row.registro?.valor_brinde?.toString() ?? '',
      mensagem_whatsapp: row.registro?.mensagem_whatsapp ?? false,
      observacoes: row.registro?.observacoes ?? '',
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!selected || !user) return;
    setSaving(true);
    const payload = {
      socio_id: selected.socio.id,
      mentorado_id: selected.mentorado.id,
      ano: currentYear,
      brinde_enviado: formData.brinde_enviado,
      descricao_brinde: formData.descricao_brinde || null,
      valor_brinde: formData.valor_brinde ? parseFloat(formData.valor_brinde) : 0,
      mensagem_whatsapp: formData.mensagem_whatsapp,
      observacoes: formData.observacoes || null,
      registrado_por: user.id,
    };

    let error;
    if (selected.registro) {
      ({ error } = await supabase.from('aniversariantes_registros').update(payload).eq('id', selected.registro.id));
    } else {
      ({ error } = await supabase.from('aniversariantes_registros').insert(payload));
    }

    if (error) {
      toast.error('Erro ao salvar registro');
    } else {
      toast.success('Registro salvo com sucesso');
      setDialogOpen(false);
      loadData();
    }
    setSaving(false);
  }

  async function handleSaveBirthday(socioId: string, date: Date) {
    setSavingDateSocioId(socioId);
    const formatted = format(date, 'yyyy-MM-dd');
    const { error } = await supabase.from('socios').update({ data_aniversario: formatted }).eq('id', socioId);
    if (error) {
      toast.error('Erro ao salvar data de aniversário');
    } else {
      toast.success('Data de aniversário atualizada');
      loadData();
    }
    setSavingDateSocioId(null);
  }

  function formatBirthday(dateStr: string | null) {
    if (!dateStr) return '—';
    return format(parseISO(dateStr), "dd 'de' MMMM", { locale: ptBR });
  }

  function BirthdayCard({ row }: { row: AniversarianteRow }) {
    const allDone = row.registro?.brinde_enviado && row.registro?.mensagem_whatsapp;
    return (
      <Card className="group hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Cake className="h-4 w-4 text-rose-500 shrink-0" />
                <span className="font-semibold text-sm truncate">{row.socio.nome}</span>
              </div>
              <p className="text-xs text-muted-foreground truncate">{row.mentorado.nome_empresa}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{formatBirthday(row.socio.data_aniversario)}</p>
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {row.registro?.brinde_enviado ? (
                  <Badge variant="secondary" className="text-[10px] gap-1 px-1.5 py-0">
                    <Gift className="h-3 w-3" /> Brinde
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] gap-1 px-1.5 py-0 text-orange-600 border-orange-300">
                    <Gift className="h-3 w-3" /> Sem brinde
                  </Badge>
                )}
                {row.registro?.mensagem_whatsapp ? (
                  <Badge variant="secondary" className="text-[10px] gap-1 px-1.5 py-0">
                    <MessageCircle className="h-3 w-3" /> WhatsApp
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] gap-1 px-1.5 py-0 text-orange-600 border-orange-300">
                    <MessageCircle className="h-3 w-3" /> Sem msg
                  </Badge>
                )}
                {allDone && (
                  <Badge className="text-[10px] gap-1 px-1.5 py-0 bg-emerald-600 hover:bg-emerald-700">Completo</Badge>
                )}
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={() => openDialog(row)} className="shrink-0">Registrar</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Aniversariantes</h1>
        <p className="text-muted-foreground text-sm mt-1">{format(today, "MMMM 'de' yyyy", { locale: ptBR })}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar sócio ou empresa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-[hsl(var(--background-card))]"
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
          <SelectTrigger className="w-48 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="sem_brinde">Sem Brinde</SelectItem>
            <SelectItem value="sem_whatsapp">Sem WhatsApp</SelectItem>
            <SelectItem value="pendentes">Pendentes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Week Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <PartyPopper className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-semibold">Aniversariantes da Semana</h2>
          <Badge variant="outline" className="ml-1">{weekBirthdays.length}</Badge>
        </div>
        {weekBirthdays.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-sm text-muted-foreground">Nenhum aniversariante esta semana.</CardContent></Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {weekBirthdays.map(row => <BirthdayCard key={row.socio.id} row={row} />)}
          </div>
        )}
      </section>

      {/* Month Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Aniversariantes do Mês</h2>
          <div className="flex items-center gap-1 ml-2">
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setMonthOffset(o => o - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[140px] text-center capitalize">{viewedMonthLabel}</span>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setMonthOffset(o => o + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            {monthOffset !== 0 && (
              <Button size="sm" variant="link" className="text-xs" onClick={() => setMonthOffset(0)}>Hoje</Button>
            )}
          </div>
          <Badge variant="outline" className="ml-1">{monthBirthdays.length}</Badge>
        </div>
        {monthBirthdays.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-sm text-muted-foreground">Nenhum aniversariante neste mês.</CardContent></Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {monthBirthdays.map(row => <BirthdayCard key={row.socio.id} row={row} />)}
          </div>
        )}
      </section>

      {/* Sem Data de Aniversário */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="h-5 w-5 text-warning" />
          <h2 className="text-lg font-semibold">Sem Data de Aniversário</h2>
          <Badge variant="outline" className="ml-1">{sociosSemData.length}</Badge>
        </div>
        {sociosSemData.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-sm text-muted-foreground">Todos os sócios possuem data de aniversário cadastrada.</CardContent></Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sociosSemData.map(({ socio, mentorado }) => (
              <Card key={socio.id} className="group hover:shadow-md transition-shadow border-warning/30">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle className="h-4 w-4 text-warning shrink-0" />
                        <span className="font-semibold text-sm truncate">{socio.nome}</span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{mentorado.nome_empresa}</p>
                      <p className="text-xs text-muted-foreground mt-1">{socio.email} · {socio.telefone}</p>
                    </div>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button size="sm" variant="outline" className="shrink-0 gap-1.5" disabled={savingDateSocioId === socio.id}>
                          <CalendarDays className="h-3.5 w-3.5" />
                          {savingDateSocioId === socio.id ? 'Salvando...' : 'Adicionar Data'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                          mode="single"
                          onSelect={(date) => date && handleSaveBirthday(socio.id, date)}
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar Ação — {selected?.socio.nome}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{selected?.mentorado.nome_empresa}</span>
              {' · '}
              {selected?.socio.data_aniversario && formatBirthday(selected.socio.data_aniversario)}
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="brinde" checked={formData.brinde_enviado} onCheckedChange={(v) => setFormData(p => ({ ...p, brinde_enviado: !!v }))} />
              <Label htmlFor="brinde" className="flex items-center gap-1.5 cursor-pointer"><Gift className="h-4 w-4" /> Brinde enviado</Label>
            </div>
            {formData.brinde_enviado && (
              <div className="space-y-3 pl-7">
                <div>
                  <Label htmlFor="descricao">Descrição do brinde</Label>
                  <Input id="descricao" placeholder="Ex: Caixa de chocolates" value={formData.descricao_brinde} onChange={e => setFormData(p => ({ ...p, descricao_brinde: e.target.value }))} />
                </div>
                <div>
                  <Label htmlFor="valor">Valor gasto (R$)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                    <Input id="valor" className="pl-10" placeholder="0,00" value={formData.valor_brinde} onChange={e => { const digits = e.target.value.replace(/\D/g, ''); setFormData(p => ({ ...p, valor_brinde: digits ? (parseInt(digits, 10) / 100).toString() : '' })); }} />
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3">
              <Checkbox id="whatsapp" checked={formData.mensagem_whatsapp} onCheckedChange={(v) => setFormData(p => ({ ...p, mensagem_whatsapp: !!v }))} />
              <Label htmlFor="whatsapp" className="flex items-center gap-1.5 cursor-pointer"><MessageCircle className="h-4 w-4" /> Mensagem enviada no WhatsApp</Label>
            </div>
            <div>
              <Label htmlFor="obs">Observações</Label>
              <Textarea id="obs" placeholder="Notas adicionais..." value={formData.observacoes} onChange={e => setFormData(p => ({ ...p, observacoes: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
