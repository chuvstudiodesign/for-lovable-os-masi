import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Calendar, MapPin, Users } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const TIPO_LABELS: Record<string, string> = {
  workshop: 'Workshop',
  cafe_da_manha: 'Café da Manhã',
  jantar: 'Jantar',
  live: 'Live',
  outro: 'Outro',
};

const STATUS_LABELS: Record<string, string> = {
  planejamento: 'Planejamento',
  em_andamento: 'Em Andamento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

const STATUS_COLORS: Record<string, string> = {
  planejamento: 'bg-warning/10 text-warning border-warning/30',
  em_andamento: 'bg-primary/10 text-primary border-primary/30',
  concluido: 'bg-success/10 text-success border-success/30',
  cancelado: 'bg-destructive/10 text-destructive border-destructive/30',
};

interface Evento {
  id: string;
  nome: string;
  tipo: string;
  status: string;
  data_inicio: string;
  data_fim: string | null;
  local: string | null;
  objetivo: string | null;
}

export default function EventosPage() {
  const { user } = useAuth();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tipoFilter, setTipoFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [convidadosCounts, setConvidadosCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (user) loadEventos();
  }, [user]);

  async function loadEventos() {
    setLoading(true);
    const { data } = await supabase
      .from('eventos')
      .select('*')
      .order('data_inicio', { ascending: false });
    setEventos(data || []);

    // Load guest counts
    if (data && data.length > 0) {
      const { data: convidados } = await supabase
        .from('evento_convidados')
        .select('evento_id');
      if (convidados) {
        const counts: Record<string, number> = {};
        convidados.forEach((c: any) => {
          counts[c.evento_id] = (counts[c.evento_id] || 0) + 1;
        });
        setConvidadosCounts(counts);
      }
    }
    setLoading(false);
  }

  const filtered = eventos.filter(e => {
    if (search && !e.nome.toLowerCase().includes(search.toLowerCase())) return false;
    if (tipoFilter !== 'todos' && e.tipo !== tipoFilter) return false;
    if (statusFilter !== 'todos' && e.status !== statusFilter) return false;
    return true;
  });

  if (loading) {
    return <div className="flex items-center justify-center py-20 text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Eventos</h1>
          <p className="text-sm text-muted-foreground">{eventos.length} evento(s) cadastrado(s)</p>
        </div>
        <div className="flex gap-2">
          <Link to="/eventos/templates">
            <Button variant="outline">Templates</Button>
          </Link>
          <Link to="/eventos/novo">
            <Button><Plus className="h-4 w-4 mr-2" />Novo Evento</Button>
          </Link>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar evento..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-[hsl(var(--background-card))]" />
        </div>
        <Select value={tipoFilter} onValueChange={setTipoFilter}>
          <SelectTrigger className="w-[180px] bg-[hsl(var(--background-card))]"><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            {Object.entries(TIPO_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px] bg-[hsl(var(--background-card))]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os status</SelectItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Nenhum evento encontrado.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(evento => (
            <Link key={evento.id} to={`/eventos/${evento.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-tight">{evento.nome}</CardTitle>
                    <Badge variant="outline" className={STATUS_COLORS[evento.status] || ''}>
                      {STATUS_LABELS[evento.status] || evento.status}
                    </Badge>
                  </div>
                  <Badge variant="secondary" className="w-fit text-xs">
                    {TIPO_LABELS[evento.tipo] || evento.tipo}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {format(parseISO(evento.data_inicio), "dd 'de' MMM yyyy", { locale: ptBR })}
                      {evento.data_fim && ` — ${format(parseISO(evento.data_fim), "dd 'de' MMM yyyy", { locale: ptBR })}`}
                    </span>
                  </div>
                  {evento.local && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="truncate">{evento.local}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" />
                    <span>{convidadosCounts[evento.id] || 0} convidado(s)</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
