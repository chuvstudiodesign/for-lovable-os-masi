import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, GripVertical, FileCheck, FileClock, FileX, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface OnboardingCard {
  onboarding_id: string;
  mentorado_id: string;
  nome_empresa: string;
  produto_comprado: string;
  status: string;
  atividades_total: number;
  atividades_done: number;
  has_diagnostico: boolean;
  has_mentoria: boolean;
  contrato_status: 'assinado' | 'pendente' | 'sem_contrato';
  dias_onboarding: number | null;
}

const KANBAN_COLUMNS = [
  { key: 'nao_iniciado', label: 'Não Iniciado', color: 'bg-muted-foreground/20' },
  { key: 'boas_vindas_contrato', label: 'Boas-Vindas e Contrato', color: 'bg-blue-500/20' },
  { key: 'ativacao_programa', label: 'Ativação no Programa', color: 'bg-amber-500/20' },
  { key: 'diagnostico_inicial', label: 'Diagnóstico Inicial com Consultor', color: 'bg-purple-500/20' },
  { key: 'mentoria_inicial', label: 'Mentoria Inicial com Mentor', color: 'bg-emerald-500/20' },
  { key: 'concluido', label: 'Concluído', color: 'bg-primary/20' },
];

const COLUMN_BADGE_VARIANTS: Record<string, 'outline' | 'default' | 'secondary' | 'destructive'> = {
  nao_iniciado: 'outline',
  boas_vindas_contrato: 'secondary',
  ativacao_programa: 'secondary',
  diagnostico_inicial: 'secondary',
  mentoria_inicial: 'secondary',
  concluido: 'default',
};

const ONBOARDING_ACTIVITIES_PAGE_SIZE = 1000;

async function fetchOnboardingActivities(onboardingIds: string[]) {
  if (onboardingIds.length === 0) return [] as Array<{ onboarding_id: string; concluida: boolean }>;

  const atividades: Array<{ onboarding_id: string; concluida: boolean }> = [];

  for (let from = 0; ; from += ONBOARDING_ACTIVITIES_PAGE_SIZE) {
    const { data, error } = await supabase
      .from('onboarding_atividades')
      .select('onboarding_id, concluida')
      .in('onboarding_id', onboardingIds)
      .range(from, from + ONBOARDING_ACTIVITIES_PAGE_SIZE - 1);

    if (error) throw error;
    if (!data?.length) break;

    atividades.push(...data);

    if (data.length < ONBOARDING_ACTIVITIES_PAGE_SIZE) break;
  }

  return atividades;
}

export default function OnboardingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cards, setCards] = useState<OnboardingCard[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<string | null>(null);

  const loadData = async () => {
    if (!user) return;

    const [{ data: onboardings }, { data: diagnosticosAll }, { data: contratosData }, { data: profilesData }] = await Promise.all([
      supabase
        .from('onboarding')
        .select('*, mentorados!inner(nome_empresa, id)')
        .order('created_at', { ascending: false }),
      supabase.from('diagnosticos').select('mentorado_id, realizado_por_user_id'),
      supabase.from('contratos').select('mentorado_id, produto_comprado, zapsign_status, data_compra'),
      supabase.from('profiles').select('user_id, is_mentor, is_consultor'),
    ]);

    if (!onboardings) { setLoading(false); return; }

    const allAtividades = await fetchOnboardingActivities(onboardings.map(ob => ob.id));

    const mentorIdsOnb = new Set((profilesData || []).filter((p: any) => p.is_mentor).map((p: any) => p.user_id));
    const consultorIdsOnb = new Set((profilesData || []).filter((p: any) => p.is_consultor).map((p: any) => p.user_id));

    // Group diagnostics by mentorado
    const diagByMentorado = new Map<string, { hasConsultor: boolean; hasMentor: boolean }>();
    (diagnosticosAll || []).forEach((d: any) => {
      const prev = diagByMentorado.get(d.mentorado_id) || { hasConsultor: false, hasMentor: false };
      const uid = d.realizado_por_user_id;
      const isMentor = !!(uid && mentorIdsOnb.has(uid));
      const isConsultor = !!(uid && consultorIdsOnb.has(uid));
      diagByMentorado.set(d.mentorado_id, {
        hasConsultor: prev.hasConsultor || isConsultor,
        hasMentor: prev.hasMentor || isMentor,
      });
    });

    // Group atividades by onboarding_id
    const atividadesByOnboarding = new Map<string, { total: number; done: number }>();
    (allAtividades || []).forEach(a => {
      const prev = atividadesByOnboarding.get(a.onboarding_id) || { total: 0, done: 0 };
      prev.total++;
      if (a.concluida) prev.done++;
      atividadesByOnboarding.set(a.onboarding_id, prev);
    });

    // Build contratos maps for produto, status and data_compra
    const contratosProdMap = new Map<string, string>();
    const contratosStatusMap = new Map<string, 'assinado' | 'pendente' | 'sem_contrato'>();
    const contratosDataCompraMap = new Map<string, string>();
    (contratosData || []).forEach((c: any) => {
      if (!contratosProdMap.has(c.mentorado_id)) contratosProdMap.set(c.mentorado_id, c.produto_comprado);
      // Keep earliest data_compra
      const prevDate = contratosDataCompraMap.get(c.mentorado_id);
      if (!prevDate || c.data_compra < prevDate) contratosDataCompraMap.set(c.mentorado_id, c.data_compra);
      const prev = contratosStatusMap.get(c.mentorado_id);
      if (c.zapsign_status === 'signed') {
        contratosStatusMap.set(c.mentorado_id, 'assinado');
      } else if (prev !== 'assinado') {
        contratosStatusMap.set(c.mentorado_id, 'pendente');
      }
    });

    const today = new Date();
    const result: OnboardingCard[] = onboardings.map(ob => {
      const mentorado = ob.mentorados as any;
      const diagInfo = diagByMentorado.get(mentorado.id) || { hasConsultor: false, hasMentor: false };
      const atInfo = atividadesByOnboarding.get(ob.id) || { total: 0, done: 0 };
      const dataCompra = contratosDataCompraMap.get(mentorado.id);
      let dias: number | null = null;
      if (dataCompra) {
        const compraDate = new Date(dataCompra + 'T00:00:00');
        dias = Math.floor((today.getTime() - compraDate.getTime()) / (1000 * 60 * 60 * 24));
      }

      return {
        onboarding_id: ob.id,
        mentorado_id: mentorado.id,
        nome_empresa: mentorado.nome_empresa,
        produto_comprado: contratosProdMap.get(mentorado.id) || 'N/A',
        status: ob.status,
        atividades_total: atInfo.total,
        atividades_done: atInfo.done,
        has_diagnostico: diagInfo.hasConsultor,
        has_mentoria: diagInfo.hasMentor,
        contrato_status: contratosStatusMap.get(mentorado.id) || 'sem_contrato',
        dias_onboarding: dias,
      };
    });
    setCards(result);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);

  const moveCard = async (onboardingId: string, newStatus: string) => {
    const card = cards.find(c => c.onboarding_id === onboardingId);
    if (!card || card.status === newStatus) return;

    // Optimistic update
    setCards(prev => prev.map(c => c.onboarding_id === onboardingId ? { ...c, status: newStatus } : c));

    const newFase = newStatus === 'concluido' ? 'ativado' : 'onboarding';
    const { error } = await supabase.from('onboarding').update({
      status: newStatus,
      fase: newFase,
    }).eq('id', onboardingId);

    if (error) {
      toast.error('Erro ao mover card');
      setCards(prev => prev.map(c => c.onboarding_id === onboardingId ? { ...c, status: card.status } : c));
    } else {
      toast.success(`Movido para "${KANBAN_COLUMNS.find(c => c.key === newStatus)?.label}"`);
    }
  };

  const filtered = cards.filter(c => c.nome_empresa.toLowerCase().includes(search.toLowerCase()));

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    e.dataTransfer.setData('text/plain', cardId);
    setDragging(cardId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, columnKey: string) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain');
    setDragging(null);
    if (cardId) moveCard(cardId, columnKey);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Onboarding</h1>
        <p className="text-muted-foreground text-sm mt-1">Acompanhe a jornada dos mentorados em formato Kanban</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar mentorado..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-[hsl(var(--background-card))]"
        />
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map(col => (
            <div key={col.key} className="min-w-[260px] flex-1">
              <div className="h-8 bg-muted rounded animate-pulse mb-3" />
              <div className="space-y-2">
                {[1, 2].map(i => <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: 400 }}>
          {KANBAN_COLUMNS.map(col => {
            const colCards = filtered
              .filter(c => c.status === col.key)
              .sort((a, b) => (b.dias_onboarding ?? -1) - (a.dias_onboarding ?? -1));
            return (
              <div
                key={col.key}
                className={cn(
                  "min-w-[240px] flex-1 rounded-xl p-3 transition-colors",
                  col.color,
                  dragging && "border-2 border-dashed border-muted-foreground/30"
                )}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.key)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider leading-tight">
                    {col.label}
                  </h3>
                  <Badge variant={COLUMN_BADGE_VARIANTS[col.key]} className="text-[10px] px-1.5 h-5">
                    {colCards.length}
                  </Badge>
                </div>

                <div className="space-y-2">
                  {colCards.map(card => (
                    <Card
                      key={card.onboarding_id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, card.onboarding_id)}
                      onDragEnd={() => setDragging(null)}
                      className={cn(
                        "cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow",
                        dragging === card.onboarding_id && "opacity-50"
                      )}
                      onClick={() => navigate(`/mentorados/${card.mentorado_id}`)}
                    >
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-start gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{card.nome_empresa}</p>
                            <p className="text-[11px] text-muted-foreground">{card.produto_comprado}</p>
                          </div>
                          {card.status !== 'concluido' && card.dias_onboarding !== null && (
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px] px-1.5 py-0 shrink-0",
                                card.dias_onboarding > 30
                                  ? "border-destructive text-destructive"
                                  : card.dias_onboarding > 14
                                    ? "border-amber-500 text-amber-600"
                                    : "border-muted-foreground/50 text-muted-foreground"
                              )}
                            >
                              <Clock className="h-3 w-3 mr-0.5" />
                              {card.dias_onboarding}d
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-1">
                          {card.atividades_total > 0 && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {card.atividades_done}/{card.atividades_total} tarefas
                            </Badge>
                          )}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {card.has_diagnostico && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Diag. ✓</Badge>
                            )}
                            {card.has_mentoria && (
                              <Badge variant="default" className="text-[10px] px-1.5 py-0">Mentoria ✓</Badge>
                            )}
                            {card.contrato_status === 'assinado' && (
                              <Badge variant="default" className="text-[10px] px-1.5 py-0 bg-emerald-600 hover:bg-emerald-700">
                                <FileCheck className="h-3 w-3 mr-0.5" /> Assinado
                              </Badge>
                            )}
                            {card.contrato_status === 'pendente' && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500 text-amber-600">
                                <FileClock className="h-3 w-3 mr-0.5" /> Pendente
                              </Badge>
                            )}
                            {card.contrato_status === 'sem_contrato' && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-destructive text-destructive">
                                <FileX className="h-3 w-3 mr-0.5" /> S/ Contrato
                              </Badge>
                            )}
                          </div>
                        </div>
                        {card.atividades_total > 0 && (
                          <div className="h-1 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary transition-all"
                              style={{ width: `${(card.atividades_done / card.atividades_total) * 100}%` }}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                  {colCards.length === 0 && (
                    <div className="text-center py-6 text-xs text-muted-foreground/60">
                      Nenhum mentorado
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
