import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Eye, Edit, UserX } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import type { Database } from '@/integrations/supabase/types';

type Mentorado = Database['public']['Tables']['mentorados']['Row'];

const PRODUTOS = ['ACADEMY', 'MXP', 'WORKSHOP', 'ACTION', 'PAM', 'FOUNDER', 'ADVISOR', 'ONE'];

interface MentoradoWithStatus extends Mentorado {
  onboardingStatus?: string;
  temDiagnostico?: boolean;
  ultimoDiagDias?: number;
  qtdDiagnosticos?: number;
  anivSemBrinde?: boolean;
  anivSemWhatsapp?: boolean;
  engajamentoStatus?: 'engajado' | 'nao_engajado' | 'sem_interacao';
  contratosProdutos?: string[];
  contratoStatus?: 'todos_assinados' | 'pendente' | 'sem_contrato';
  primeiraCompra?: string | null;
  mesesBase?: number | null;
}

export default function MentoradosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mentorados, setMentorados] = useState<MentoradoWithStatus[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterOnboarding, setFilterOnboarding] = useState('all');
  const [filterDiag, setFilterDiag] = useState('all');
  const [filterAniv, setFilterAniv] = useState('all');
  const [filterEngajamento, setFilterEngajamento] = useState('all');
  const [filterProduto, setFilterProduto] = useState('all');
  const [filterContrato, setFilterContrato] = useState('all');
  const [filterFaturamento, setFilterFaturamento] = useState('all');
  const [filterSegmento, setFilterSegmento] = useState('all');
  const [filterTempoBase, setFilterTempoBase] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deactivateDialog, setDeactivateDialog] = useState<MentoradoWithStatus | null>(null);
  const [deactivateMotivo, setDeactivateMotivo] = useState('');
  const [deactivateTipo, setDeactivateTipo] = useState('');

  const loadMentorados = async () => {
    if (!user) return;
    const currentYear = new Date().getFullYear();
    const [{ data, error }, { data: onboardings }, { data: diagnosticos }, { data: socios }, { data: registros }, { data: tracionadorInts }, { data: contratos }] = await Promise.all([
      supabase.from('mentorados').select('*').order('created_at', { ascending: false }),
      supabase.from('onboarding').select('mentorado_id, status'),
      supabase.from('diagnosticos').select('mentorado_id, data_diagnostico'),
      supabase.from('socios').select('id, mentorado_id, data_aniversario'),
      supabase.from('aniversariantes_registros').select('socio_id, mentorado_id, brinde_enviado, mensagem_whatsapp').eq('ano', currentYear),
      supabase.from('tracionador_interacoes').select('mentorado_id, engajamento_nivel, data_interacao').order('data_interacao', { ascending: false }),
      supabase.from('contratos').select('mentorado_id, produto_comprado, zapsign_status, data_compra'),
    ]);

    if (error) {
      toast.error('Erro ao carregar mentorados');
      setLoading(false);
      return;
    }

    const obMap = new Map((onboardings || []).map(o => [o.mentorado_id, o.status]));

    const diagMap = new Map<string, { count: number; ultimoDias: number }>();
    const now = new Date();
    (diagnosticos || []).forEach(d => {
      const existing = diagMap.get(d.mentorado_id);
      const dias = Math.floor((now.getTime() - new Date(d.data_diagnostico).getTime()) / (1000 * 60 * 60 * 24));
      if (!existing) {
        diagMap.set(d.mentorado_id, { count: 1, ultimoDias: dias });
      } else {
        existing.count++;
        if (dias < existing.ultimoDias) existing.ultimoDias = dias;
      }
    });

    const registroMap = new Map((registros || []).map(r => [r.socio_id, r]));
    const mentoradoAnivMap = new Map<string, { semBrinde: boolean; semWhatsapp: boolean }>();
    (socios || []).forEach(s => {
      if (!s.data_aniversario) return;
      const reg = registroMap.get(s.id);
      const existing = mentoradoAnivMap.get(s.mentorado_id) || { semBrinde: false, semWhatsapp: false };
      if (!reg?.brinde_enviado) existing.semBrinde = true;
      if (!reg?.mensagem_whatsapp) existing.semWhatsapp = true;
      mentoradoAnivMap.set(s.mentorado_id, existing);
    });

    // Engajamento: latest interaction per mentorado
    const latestNivelMap = new Map<string, number>();
    const mentoradosComInteracao = new Set<string>();
    (tracionadorInts || []).forEach((t: any) => {
      if (!latestNivelMap.has(t.mentorado_id)) {
        latestNivelMap.set(t.mentorado_id, t.engajamento_nivel ?? 0);
      }
      mentoradosComInteracao.add(t.mentorado_id);
    });

    const contratoProdMap = new Map<string, string[]>();
    const contratoStatusMap = new Map<string, 'todos_assinados' | 'pendente' | 'sem_contrato'>();
    const primeiraCompraMap = new Map<string, string>();
    (contratos || []).forEach((c: any) => {
      const existing = contratoProdMap.get(c.mentorado_id) || [];
      if (!existing.includes(c.produto_comprado)) existing.push(c.produto_comprado);
      contratoProdMap.set(c.mentorado_id, existing);
      if (c.data_compra) {
        const prev = primeiraCompraMap.get(c.mentorado_id);
        if (!prev || c.data_compra < prev) primeiraCompraMap.set(c.mentorado_id, c.data_compra);
      }
    });
    // Compute contract signature status per mentorado
    const contratosByMent = new Map<string, any[]>();
    (contratos || []).forEach((c: any) => {
      const arr = contratosByMent.get(c.mentorado_id) || [];
      arr.push(c);
      contratosByMent.set(c.mentorado_id, arr);
    });
    contratosByMent.forEach((cList, mentId) => {
      const assinado = (c: any) => c.zapsign_status === 'signed';
      if (cList.every(assinado)) {
        contratoStatusMap.set(mentId, 'todos_assinados');
      } else {
        contratoStatusMap.set(mentId, 'pendente');
      }
    });

    setMentorados((data || []).map(m => {
      const diag = diagMap.get(m.id);
      const aniv = mentoradoAnivMap.get(m.id);
      const temInteracao = mentoradosComInteracao.has(m.id);
      const nivel = latestNivelMap.get(m.id);
      return {
        ...m,
        onboardingStatus: obMap.get(m.id),
        temDiagnostico: !!diag,
        ultimoDiagDias: diag?.ultimoDias,
        qtdDiagnosticos: diag?.count || 0,
        anivSemBrinde: aniv?.semBrinde || false,
        anivSemWhatsapp: aniv?.semWhatsapp || false,
        engajamentoStatus: !temInteracao ? 'sem_interacao' : (nivel != null && nivel >= 5 ? 'engajado' : 'nao_engajado'),
        contratosProdutos: contratoProdMap.get(m.id) || [],
        contratoStatus: contratoStatusMap.get(m.id) || 'sem_contrato',
        primeiraCompra: primeiraCompraMap.get(m.id) || null,
        mesesBase: primeiraCompraMap.get(m.id)
          ? Math.floor((Date.now() - new Date(primeiraCompraMap.get(m.id) + 'T00:00:00').getTime()) / (1000 * 60 * 60 * 24 * 30.44))
          : null,
      };
    }));
    setLoading(false);
  };

  useEffect(() => { loadMentorados(); }, [user]);

  const filtered = useMemo(() => {
    return mentorados.filter(m => {
      // Search
      const q = search.toLowerCase();
      if (q && !m.nome_empresa.toLowerCase().includes(q) && !m.cnpj.includes(q) && !m.email.toLowerCase().includes(q)) {
        return false;
      }

      // Status
      if (filterStatus === 'ativo' && !m.ativo) return false;
      if (filterStatus === 'inativo' && m.ativo) return false;

      // Onboarding
      if (filterOnboarding === 'em_onboarding' && (m.onboardingStatus === 'concluido' || !m.onboardingStatus)) return false;
      if (filterOnboarding === 'concluido' && m.onboardingStatus !== 'concluido') return false;
      if (filterOnboarding === 'nao_iniciado' && m.onboardingStatus !== 'nao_iniciado') return false;

      // Diagnóstico
      if (filterDiag === 'com_diagnostico' && !m.temDiagnostico) return false;
      if (filterDiag === 'sem_diagnostico' && m.temDiagnostico) return false;
      if (filterDiag === 'acima_90_dias' && (m.ultimoDiagDias === undefined || m.ultimoDiagDias <= 90)) return false;

      // Aniversariantes
      if (filterAniv === 'sem_brinde' && !m.anivSemBrinde) return false;
      if (filterAniv === 'sem_whatsapp' && !m.anivSemWhatsapp) return false;
      if (filterAniv === 'pendentes' && !m.anivSemBrinde && !m.anivSemWhatsapp) return false;

      // Engajamento
      if (filterEngajamento === 'engajado' && m.engajamentoStatus !== 'engajado') return false;
      if (filterEngajamento === 'nao_engajado' && m.engajamentoStatus !== 'nao_engajado') return false;
      if (filterEngajamento === 'sem_interacao' && m.engajamentoStatus !== 'sem_interacao') return false;

      // Produto (contratos)
      if (filterProduto !== 'all' && !(m.contratosProdutos || []).includes(filterProduto)) return false;

      // Contrato status
      if (filterContrato === 'todos_assinados' && m.contratoStatus !== 'todos_assinados') return false;
      if (filterContrato === 'pendente' && m.contratoStatus !== 'pendente') return false;
      if (filterContrato === 'sem_contrato' && m.contratoStatus !== 'sem_contrato') return false;

      // Faturamento anual (faixas)
      if (filterFaturamento !== 'all') {
        const f = m.faturamento_anual ?? null;
        if (filterFaturamento === 'sem_info' && f != null) return false;
        if (filterFaturamento === 'ate_500k' && (f == null || f > 500000)) return false;
        if (filterFaturamento === '500k_2m' && (f == null || f <= 500000 || f > 2000000)) return false;
        if (filterFaturamento === '2m_10m' && (f == null || f <= 2000000 || f > 10000000)) return false;
        if (filterFaturamento === 'acima_10m' && (f == null || f <= 10000000)) return false;
      }

      // Segmento
      if (filterSegmento !== 'all') {
        if (filterSegmento === 'sem_info' && m.segmento) return false;
        if (filterSegmento !== 'sem_info' && m.segmento !== filterSegmento) return false;
      }

      // Tempo de base (meses desde primeira compra)
      if (filterTempoBase !== 'all') {
        const meses = m.mesesBase;
        if (filterTempoBase === 'sem_compra' && meses != null) return false;
        if (filterTempoBase === 'menos_6m' && (meses == null || meses >= 6)) return false;
        if (filterTempoBase === '6m_12m' && (meses == null || meses < 6 || meses >= 12)) return false;
        if (filterTempoBase === '1a_2a' && (meses == null || meses < 12 || meses >= 24)) return false;
        if (filterTempoBase === 'acima_2a' && (meses == null || meses < 24)) return false;
      }

      return true;
    });
  }, [mentorados, search, filterStatus, filterOnboarding, filterDiag, filterAniv, filterEngajamento, filterProduto, filterContrato, filterFaturamento, filterSegmento, filterTempoBase]);

  const handleDeactivate = async () => {
    if (!deactivateDialog || !deactivateMotivo || !deactivateTipo) {
      toast.error('Preencha todos os campos');
      return;
    }
    const { error } = await supabase.from('mentorados').update({
      ativo: false,
      motivo_desativacao: deactivateMotivo,
      tipo_desativacao: deactivateTipo,
      data_desativacao: new Date().toISOString().split('T')[0],
    }).eq('id', deactivateDialog.id);

    if (error) {
      toast.error('Erro ao desativar mentorado');
    } else {
      toast.success('Mentorado desativado');
      setDeactivateDialog(null);
      setDeactivateMotivo('');
      setDeactivateTipo('');
      loadMentorados();
    }
  };

  const produtoColors: Record<string, string> = {
    ACADEMY: 'bg-primary/10 text-primary',
    MXP: 'bg-accent/10 text-accent',
    WORKSHOP: 'bg-warning/10 text-warning',
    ACTION: 'bg-success/10 text-success',
    PAM: 'bg-destructive/10 text-destructive',
    FOUNDER: 'bg-primary/10 text-primary',
    ADVISOR: 'bg-accent/10 text-accent',
    ONE: 'bg-foreground/10 text-foreground',
  };

  const hasActiveFilters = filterStatus !== 'all' || filterOnboarding !== 'all' || filterDiag !== 'all' || filterAniv !== 'all' || filterEngajamento !== 'all' || filterProduto !== 'all' || filterContrato !== 'all' || filterFaturamento !== 'all' || filterSegmento !== 'all' || filterTempoBase !== 'all';

  const clearFilters = () => {
    setFilterStatus('all');
    setFilterOnboarding('all');
    setFilterDiag('all');
    setFilterAniv('all');
    setFilterEngajamento('all');
    setFilterProduto('all');
    setFilterContrato('all');
    setFilterFaturamento('all');
    setFilterSegmento('all');
    setFilterTempoBase('all');
    setSearch('');
  };

  const segmentosUnicos = useMemo(() => {
    const set = new Set<string>();
    mentorados.forEach(m => { if (m.segmento) set.add(m.segmento); });
    return Array.from(set).sort();
  }, [mentorados]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mentorados</h1>
          <p className="text-muted-foreground text-sm mt-1">Gerencie seus mentorados e empresas</p>
        </div>
        <Button onClick={() => navigate('/mentorados/novo')}>
          <Plus className="mr-2 h-4 w-4" /> Novo Mentorado
        </Button>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, CNPJ ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-[hsl(var(--background-card))]"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Status</SelectItem>
              <SelectItem value="ativo">Ativos</SelectItem>
              <SelectItem value="inativo">Inativos</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterOnboarding} onValueChange={setFilterOnboarding}>
            <SelectTrigger className="w-48 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Onboarding: Todos</SelectItem>
              <SelectItem value="em_onboarding">Em Onboarding</SelectItem>
              <SelectItem value="concluido">Onboarding Concluído</SelectItem>
              <SelectItem value="nao_iniciado">Não Iniciado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={filterDiag} onValueChange={setFilterDiag}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Diagnóstico: Todos</SelectItem>
              <SelectItem value="com_diagnostico">Com Diagnóstico</SelectItem>
              <SelectItem value="sem_diagnostico">Sem Diagnóstico</SelectItem>
              <SelectItem value="acima_90_dias">Último +90 dias</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterAniv} onValueChange={setFilterAniv}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Aniversário: Todos</SelectItem>
              <SelectItem value="sem_brinde">Sem Brinde</SelectItem>
              <SelectItem value="sem_whatsapp">Sem WhatsApp</SelectItem>
              <SelectItem value="pendentes">Pendentes</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterEngajamento} onValueChange={setFilterEngajamento}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Engajamento: Todos</SelectItem>
              <SelectItem value="engajado">Engajados</SelectItem>
              <SelectItem value="nao_engajado">Não Engajados</SelectItem>
              <SelectItem value="sem_interacao">Sem Interação</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterProduto} onValueChange={setFilterProduto}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Produto: Todos</SelectItem>
              {PRODUTOS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterContrato} onValueChange={setFilterContrato}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Contrato: Todos</SelectItem>
              <SelectItem value="todos_assinados">Todos Assinados</SelectItem>
              <SelectItem value="pendente">Pendente de Assinatura</SelectItem>
              <SelectItem value="sem_contrato">Sem Contrato</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          <Select value={filterFaturamento} onValueChange={setFilterFaturamento}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Faturamento: Todos</SelectItem>
              <SelectItem value="ate_500k">Até R$ 500 mil</SelectItem>
              <SelectItem value="500k_2m">R$ 500 mil – R$ 2 mi</SelectItem>
              <SelectItem value="2m_10m">R$ 2 mi – R$ 10 mi</SelectItem>
              <SelectItem value="acima_10m">Acima de R$ 10 mi</SelectItem>
              <SelectItem value="sem_info">Sem informação</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterSegmento} onValueChange={setFilterSegmento}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Segmento: Todos</SelectItem>
              {segmentosUnicos.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              <SelectItem value="sem_info">Sem informação</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterTempoBase} onValueChange={setFilterTempoBase}>
            <SelectTrigger className="w-52 bg-[hsl(var(--background-card))]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tempo de base: Todos</SelectItem>
              <SelectItem value="menos_6m">Menos de 6 meses</SelectItem>
              <SelectItem value="6m_12m">6 a 12 meses</SelectItem>
              <SelectItem value="1a_2a">1 a 2 anos</SelectItem>
              <SelectItem value="acima_2a">Mais de 2 anos</SelectItem>
              <SelectItem value="sem_compra">Sem compra registrada</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-muted-foreground">
              Limpar filtros
            </Button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {filtered.length} mentorado{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {search || hasActiveFilters ? 'Nenhum mentorado encontrado com os filtros aplicados' : 'Nenhum mentorado cadastrado ainda'}
            </p>
            {!search && !hasActiveFilters && (
              <Button className="mt-4" onClick={() => navigate('/mentorados/novo')}>
                <Plus className="mr-2 h-4 w-4" /> Cadastrar primeiro mentorado
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((m, i) => (
            <Card
              key={m.id}
              className="hover:shadow-md transition-shadow"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <CardContent className="flex items-center justify-between py-4 px-5">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="h-10 w-10 rounded-lg bg-muted/50 border border-border/50 flex items-center justify-center overflow-hidden shrink-0">
                    {(m as any).logo_url ? (
                      <img src={(m as any).logo_url} alt="" className="h-10 w-10 object-cover rounded-lg" />
                    ) : (
                      <span className="text-xs font-bold text-muted-foreground">{m.nome_empresa.substring(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-semibold text-foreground truncate">{m.nome_empresa}</h3>
                      {m.contratosProdutos && m.contratosProdutos.length > 0 && m.contratosProdutos.map((prod, i) => (
                        <Badge key={i} variant="secondary" className={produtoColors[prod] || ''}>
                          {prod}
                        </Badge>
                      ))}
                      {!m.ativo ? (
                        <Badge variant="destructive">Inativo</Badge>
                      ) : m.onboardingStatus && m.onboardingStatus !== 'concluido' ? (
                        <Badge variant="outline" className="border-warning text-warning">Em Onboarding</Badge>
                      ) : m.onboardingStatus === 'concluido' ? (
                        <Badge variant="outline" className="border-success text-success">Ativo</Badge>
                      ) : null}
                      {m.temDiagnostico && m.ultimoDiagDias !== undefined && m.ultimoDiagDias > 90 && (
                        <Badge variant="outline" className="border-destructive text-destructive text-[10px]">Diag +90d</Badge>
                      )}
                      {!m.temDiagnostico && m.ativo && (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">Sem diagnóstico</Badge>
                      )}
                      {m.contratoStatus === 'todos_assinados' && (
                        <Badge variant="outline" className="border-success text-success text-[10px]">Contratos Assinados</Badge>
                      )}
                      {m.contratoStatus === 'pendente' && (
                        <Badge variant="outline" className="border-destructive text-destructive text-[10px]">Contrato Pendente</Badge>
                      )}
                      {m.contratoStatus === 'sem_contrato' && m.ativo && (
                        <Badge variant="outline" className="border-warning text-warning text-[10px]">Sem Contrato</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {m.cnpj} · {m.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate(`/mentorados/${m.id}`)}
                    title="Visualizar 360"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate(`/mentorados/${m.id}/editar`)}
                    title="Editar"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  {m.ativo && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeactivateDialog(m)}
                      title="Desativar"
                      className="hover:text-destructive"
                    >
                      <UserX className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Deactivate Dialog */}
      <Dialog open={!!deactivateDialog} onOpenChange={() => setDeactivateDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Desativar Mentorado</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Desativar <strong>{deactivateDialog?.nome_empresa}</strong>?
            </p>
            <div className="space-y-2">
              <Label>Tipo de Desativação</Label>
              <Select value={deactivateTipo} onValueChange={setDeactivateTipo}>
                <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cancelamento">Cancelamento</SelectItem>
                  <SelectItem value="Inadimplência">Inadimplência</SelectItem>
                  <SelectItem value="Desistência">Desistência</SelectItem>
                  <SelectItem value="Venda Indevida">Venda Indevida</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Motivo</Label>
              <Textarea
                value={deactivateMotivo}
                onChange={(e) => setDeactivateMotivo(e.target.value)}
                placeholder="Descreva o motivo da desativação..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeactivateDialog(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDeactivate}>Desativar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
