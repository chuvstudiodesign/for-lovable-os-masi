import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Stethoscope, AlertTriangle, Clock, CheckCircle2, Users, Search, ExternalLink } from 'lucide-react';
import { differenceInDays, format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

function renderPieLegend({ payload }: { payload?: { color: string; value: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
      {payload?.map((entry, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: entry.color }} />
          <span className="text-[12px] font-medium text-foreground">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

const PIE_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--chart-6))',
];

interface Mentorado {
  id: string;
  nome_empresa: string;
  ativo: boolean;
}

interface ContratoRow {
  mentorado_id: string;
  produto_comprado: string;
}

const METAS_BRENO: Record<string, number> = { PAM: 3, ADVISOR: 12 };
const PRODUTOS_CONSULTOR = ['PAM', 'ADVISOR', 'FOUNDER'];

interface Diagnostico {
  id: string;
  mentorado_id: string;
  data_diagnostico: string;
  horas_duracao: number;
  realizado_por: string;
  realizado_por_user_id: string | null;
  diagnostico: string;
  dores: string[] | null;
}

interface ProfileRow {
  user_id: string;
  display_name: string | null;
  is_mentor: boolean;
  is_consultor: boolean;
}

export default function DiagnosticosPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mentorados, setMentorados] = useState<Mentorado[]>([]);
  const [diagnosticos, setDiagnosticos] = useState<Diagnostico[]>([]);
  const [contratos, setContratos] = useState<ContratoRow[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const [profiles, setProfiles] = useState<ProfileRow[]>([]);

  async function loadData() {
    setLoading(true);
    const [mRes, dRes, cRes, pRes] = await Promise.all([
      supabase.from('mentorados').select('id, nome_empresa, ativo'),
      supabase.from('diagnosticos').select('id, mentorado_id, data_diagnostico, horas_duracao, realizado_por, realizado_por_user_id, diagnostico, dores'),
      supabase.from('contratos').select('mentorado_id, produto_comprado, data_compra'),
      supabase.from('profiles').select('user_id, display_name, is_mentor, is_consultor'),
    ]);
    setMentorados(mRes.data || []);
    setDiagnosticos((dRes.data || []) as any);
    setContratos(cRes.data || []);
    setProfiles((pRes.data || []) as any);
    setLoading(false);
  }

  // Mentor/Consultor user_id sets
  const mentorIds = new Set(profiles.filter(p => p.is_mentor).map(p => p.user_id));
  const consultorIds = new Set(profiles.filter(p => p.is_consultor).map(p => p.user_id));

  // Compute meta per mentorado based on contratos
  const metaPorMentorado = new Map<string, { produto: string; meta: number }>();
  contratos.forEach(c => {
    const meta = METAS_BRENO[c.produto_comprado];
    if (meta) {
      const existing = metaPorMentorado.get(c.mentorado_id);
      if (!existing || meta > existing.meta) {
        metaPorMentorado.set(c.mentorado_id, { produto: c.produto_comprado, meta });
      }
    }
  });

  // Count Mentor diagnosticos per mentorado
  const brenoCountMap = new Map<string, number>();
  diagnosticos.forEach(d => {
    if (d.realizado_por_user_id && mentorIds.has(d.realizado_por_user_id)) {
      brenoCountMap.set(d.mentorado_id, (brenoCountMap.get(d.mentorado_id) || 0) + 1);
    }
  });

  // Consultor: check if last diagnostic is within 90 days
  const consultorProdutos = new Set<string>();
  contratos.forEach(c => {
    if (PRODUTOS_CONSULTOR.includes(c.produto_comprado)) {
      consultorProdutos.add(c.mentorado_id);
    }
  });
  const rufinoLastMap = new Map<string, Date>();
  diagnosticos.forEach(d => {
    if (d.realizado_por_user_id && consultorIds.has(d.realizado_por_user_id)) {
      const dt = parseISO(d.data_diagnostico);
      const existing = rufinoLastMap.get(d.mentorado_id);
      if (!existing || dt > existing) rufinoLastMap.set(d.mentorado_id, dt);
    }
  });

  const now = new Date();
  const ativos = mentorados.filter(m => m.ativo);

  // Map: mentorado_id -> diagnosticos sorted by date desc
  const diagByMentorado = new Map<string, Diagnostico[]>();
  diagnosticos.forEach(d => {
    const arr = diagByMentorado.get(d.mentorado_id) || [];
    arr.push(d);
    diagByMentorado.set(d.mentorado_id, arr);
  });
  diagByMentorado.forEach((arr) => arr.sort((a, b) => b.data_diagnostico.localeCompare(a.data_diagnostico)));

  // KPIs
  const semNenhum = ativos.filter(m => !diagByMentorado.has(m.id));
  const comDiag = ativos.filter(m => diagByMentorado.has(m.id));
  const semRecente = comDiag.filter(m => {
    const ultimo = diagByMentorado.get(m.id)![0];
    return differenceInDays(now, parseISO(ultimo.data_diagnostico)) > 90;
  });
  const emDia = comDiag.filter(m => {
    const ultimo = diagByMentorado.get(m.id)![0];
    return differenceInDays(now, parseISO(ultimo.data_diagnostico)) <= 90;
  });

  const totalHoras = diagnosticos.reduce((s, d) => s + (d.horas_duracao || 0), 0);

  // Sem primeiro diagnóstico por faixa
  const semPrimeiroPorFaixa = [
    { label: '< 7 dias', min: 0, max: 7 },
    { label: '7–30 dias', min: 7, max: 30 },
    { label: '1–3 meses', min: 30, max: 90 },
    { label: '3+ meses', min: 90, max: Infinity },
  ].map(f => ({
    faixa: f.label,
    empresas: semNenhum.filter(m => {
      const contrM = contratos.filter(c => c.mentorado_id === m.id);
      const dataRef = contrM.length > 0 ? (contrM[0] as any).data_compra : null;
      if (!dataRef) return false;
      const dias = differenceInDays(now, parseISO(dataRef));
      return dias >= f.min && dias < f.max;
    }),
  }));

  // Sem diagnóstico recente por faixa
  const semRecentePorFaixa = [
    { label: '30–60 dias', min: 30, max: 60 },
    { label: '60–90 dias', min: 60, max: 90 },
    { label: '90–180 dias', min: 90, max: 180 },
    { label: '180+ dias', min: 180, max: Infinity },
  ].map(f => ({
    faixa: f.label,
    empresas: comDiag.filter(m => {
      const ultimo = diagByMentorado.get(m.id)![0];
      const dias = differenceInDays(now, parseISO(ultimo.data_diagnostico));
      return dias >= f.min && dias < f.max;
    }),
  }));

  // Horas por responsável
  const horasMap = new Map<string, number>();
  diagnosticos.forEach(d => {
    horasMap.set(d.realizado_por, (horasMap.get(d.realizado_por) || 0) + (d.horas_duracao || 0));
  });
  const horasPorPessoa = Array.from(horasMap.entries())
    .map(([pessoa, horas]) => ({ pessoa, horas }))
    .sort((a, b) => b.horas - a.horas);

  // Horas por empresa com detalhe por responsável
  const horasPorEmpresa = ativos
    .filter(m => diagByMentorado.has(m.id))
    .map(m => {
      const diags = diagByMentorado.get(m.id) || [];
      const totalHorasEmp = diags.reduce((s, d) => s + (d.horas_duracao || 0), 0);
      const porResponsavel = new Map<string, number>();
      diags.forEach(d => porResponsavel.set(d.realizado_por, (porResponsavel.get(d.realizado_por) || 0) + (d.horas_duracao || 0)));
      return { id: m.id, empresa: m.nome_empresa, totalHoras: totalHorasEmp, qtd: diags.length, porResponsavel };
    })
    .sort((a, b) => b.totalHoras - a.totalHoras);


  const doresMap = new Map<string, number>();
  diagnosticos.forEach(d => {
    (d.dores || []).forEach(dor => {
      doresMap.set(dor, (doresMap.get(dor) || 0) + 1);
    });
  });
  const doresChart = Array.from(doresMap.entries())
    .map(([dor, count]) => ({ dor, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // Pie chart: status geral
  const statusPie = [
    { name: 'Em dia (≤90d)', value: emDia.length },
    { name: 'Atrasado (>90d)', value: semRecente.length },
    { name: 'Sem diagnóstico', value: semNenhum.length },
  ].filter(s => s.value > 0);

  // Filtered list for table
  const searchLower = search.toLowerCase();
  const ativosFiltered = ativos.filter(m => m.nome_empresa.toLowerCase().includes(searchLower));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Diagnósticos</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2.5">
              <Stethoscope className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Realizados</p>
              <p className="text-2xl font-bold text-foreground">{diagnosticos.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-destructive/10 p-2.5">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sem Diagnóstico</p>
              <p className="text-2xl font-bold text-foreground">{semNenhum.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-warning/10 p-2.5">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Atrasados (&gt;90d)</p>
              <p className="text-2xl font-bold text-foreground">{semRecente.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="rounded-lg bg-success/10 p-2.5">
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Em Dia (≤90d)</p>
              <p className="text-2xl font-bold text-foreground">{emDia.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total de Horas</p>
            <p className="text-xl font-bold text-foreground">{totalHoras.toFixed(1)}h</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Média por Empresa</p>
            <p className="text-xl font-bold text-foreground">
              {comDiag.length > 0 ? (diagnosticos.length / comDiag.length).toFixed(1) : '0'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Cobertura</p>
            <p className="text-xl font-bold text-foreground">
              {ativos.length > 0 ? Math.round((comDiag.length / ativos.length) * 100) : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Meta de Diagnósticos com Mentor (Breno Masi) */}
      {(() => {
        const pamMentorados = ativos.filter(m => metaPorMentorado.get(m.id)?.produto === 'PAM');
        const advisorMentorados = ativos.filter(m => metaPorMentorado.get(m.id)?.produto === 'ADVISOR');
        const pamAtingidos = pamMentorados.filter(m => (brenoCountMap.get(m.id) || 0) >= 3).length;
        const advisorAtingidos = advisorMentorados.filter(m => (brenoCountMap.get(m.id) || 0) >= 12).length;
        if (pamMentorados.length === 0 && advisorMentorados.length === 0) return null;
        return (
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-primary" />
                Meta de Diagnósticos com Mentor
              </p>
              <div className="grid grid-cols-2 gap-4">
                {pamMentorados.length > 0 && (
                  <div className="rounded-lg border p-3">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline">PAM</Badge>
                      <span className="text-xs text-muted-foreground">Meta: 3 diagnósticos</span>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-foreground">{pamAtingidos}/{pamMentorados.length}</span>
                      <span className="text-xs text-muted-foreground mb-1">atingiram a meta</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${pamAtingidos === pamMentorados.length ? 'bg-success' : 'bg-warning'}`}
                        style={{ width: `${pamMentorados.length > 0 ? (pamAtingidos / pamMentorados.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                )}
                {advisorMentorados.length > 0 && (
                  <div className="rounded-lg border p-3">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline">ADVISOR</Badge>
                      <span className="text-xs text-muted-foreground">Meta: 12 diagnósticos</span>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-foreground">{advisorAtingidos}/{advisorMentorados.length}</span>
                      <span className="text-xs text-muted-foreground mb-1">atingiram a meta</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${advisorAtingidos === advisorMentorados.length ? 'bg-success' : 'bg-warning'}`}
                        style={{ width: `${advisorMentorados.length > 0 ? (advisorAtingidos / advisorMentorados.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Meta de Diagnósticos com Consultor (Andre Rufino) */}
      {(() => {
        const consultorMentorados = ativos.filter(m => consultorProdutos.has(m.id));
        if (consultorMentorados.length === 0) return null;
        const emDiaConsultor = consultorMentorados.filter(m => {
          const last = rufinoLastMap.get(m.id);
          return last && differenceInDays(now, last) <= 90;
        }).length;
        return (
          <Card>
            <CardContent className="p-4">
              <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-accent-foreground" />
                Meta de Diagnósticos com Consultor
              </p>
              <div className="grid grid-cols-3 gap-4">
                {['PAM', 'ADVISOR', 'FOUNDER'].map(prod => {
                  const prodMentorados = consultorMentorados.filter(m => {
                    return contratos.some(c => c.mentorado_id === m.id && c.produto_comprado === prod);
                  });
                  if (prodMentorados.length === 0) return null;
                  const atingidos = prodMentorados.filter(m => {
                    const last = rufinoLastMap.get(m.id);
                    return last && differenceInDays(now, last) <= 90;
                  }).length;
                  return (
                    <div key={prod} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline">{prod}</Badge>
                        <span className="text-xs text-muted-foreground">1 a cada 3 meses</span>
                      </div>
                      <div className="flex items-end gap-2">
                        <span className="text-2xl font-bold text-foreground">{atingidos}/{prodMentorados.length}</span>
                        <span className="text-xs text-muted-foreground mb-1">em dia</span>
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${atingidos === prodMentorados.length ? 'bg-success' : 'bg-warning'}`}
                          style={{ width: `${prodMentorados.length > 0 ? (atingidos / prodMentorados.length) * 100 : 0}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })()}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Status Pie */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Status Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {statusPie.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend content={renderPieLegend} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Horas por responsável */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Horas por Responsável</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={horasPorPessoa} layout="vertical">
                <XAxis type="number" />
                <YAxis dataKey="pessoa" type="category" width={120} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="horas" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Empresa vs Horas vs Realizado Por */}
      {horasPorEmpresa.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Empresa vs Horas vs Realizado Por
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 font-medium text-muted-foreground">Empresa</th>
                    <th className="pb-2 font-medium text-muted-foreground">Qtd Diag.</th>
                    <th className="pb-2 font-medium text-muted-foreground">Total Horas</th>
                    <th className="pb-2 font-medium text-muted-foreground">Realizado Por</th>
                    <th className="pb-2 font-medium text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody>
                  {horasPorEmpresa.map(e => (
                    <tr key={e.id} className="border-b last:border-0">
                      <td className="py-2 font-medium text-foreground">{e.empresa}</td>
                      <td className="py-2 text-muted-foreground">{e.qtd}</td>
                      <td className="py-2 text-foreground font-semibold">{e.totalHoras}h</td>
                      <td className="py-2 text-muted-foreground text-xs">
                        {Array.from(e.porResponsavel.entries()).map(([p, h]) => `${p}: ${h}h`).join(' · ')}
                      </td>
                      <td className="py-2">
                        <Link to={`/mentorados/${e.id}`}>
                          <Button variant="ghost" size="sm"><ExternalLink className="h-3.5 w-3.5" /></Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}


      {doresChart.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Dores Mais Comuns</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={doresChart}>
                <XAxis dataKey="dor" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" height={80} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Alertas: Sem primeiro diagnóstico */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            Sem Primeiro Diagnóstico
          </CardTitle>
        </CardHeader>
        <CardContent>
          {semNenhum.length === 0 ? (
            <p className="text-sm text-muted-foreground">Todos os mentorados ativos possuem pelo menos um diagnóstico.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {semPrimeiroPorFaixa.map(f => (
                <div key={f.faixa} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{f.faixa}</span>
                    <Badge variant={f.empresas.length > 0 ? 'destructive' : 'secondary'}>{f.empresas.length}</Badge>
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {f.empresas.map(e => (
                      <Link key={e.id} to={`/mentorados/${e.id}`} className="block text-xs text-primary hover:underline truncate">
                        {e.nome_empresa}
                      </Link>
                    ))}
                    {f.empresas.length === 0 && <p className="text-xs text-muted-foreground">Nenhum</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alertas: Sem diagnóstico recente */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-warning" />
            Sem Diagnóstico Recente
          </CardTitle>
        </CardHeader>
        <CardContent>
          {semRecente.length === 0 ? (
            <p className="text-sm text-muted-foreground">Todos os mentorados com diagnóstico estão em dia.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {semRecentePorFaixa.map(f => (
                <div key={f.faixa} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{f.faixa}</span>
                    <Badge variant={f.empresas.length > 0 ? 'destructive' : 'secondary'}>{f.empresas.length}</Badge>
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {f.empresas.map(e => {
                      const ultimo = diagByMentorado.get(e.id)![0];
                      const dias = differenceInDays(now, parseISO(ultimo.data_diagnostico));
                      return (
                        <Link key={e.id} to={`/mentorados/${e.id}`} className="flex justify-between text-xs text-primary hover:underline">
                          <span className="truncate">{e.nome_empresa}</span>
                          <span className="text-muted-foreground ml-1 shrink-0">{dias}d</span>
                        </Link>
                      );
                    })}
                    {f.empresas.length === 0 && <p className="text-xs text-muted-foreground">Nenhum</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lista de empresas */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Visão por Empresa</CardTitle>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar empresa..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-[hsl(var(--background-card))]"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-2 font-medium text-muted-foreground">Empresa</th>
                  <th className="pb-2 font-medium text-muted-foreground">Qtd</th>
                  <th className="pb-2 font-medium text-muted-foreground">Horas</th>
                  <th className="pb-2 font-medium text-muted-foreground">Meta Mentor</th>
                  <th className="pb-2 font-medium text-muted-foreground">Meta Consultor</th>
                  <th className="pb-2 font-medium text-muted-foreground">Último</th>
                  <th className="pb-2 font-medium text-muted-foreground">Dias</th>
                  <th className="pb-2 font-medium text-muted-foreground">Status</th>
                  <th className="pb-2 font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {ativosFiltered.map(m => {
                  const diags = diagByMentorado.get(m.id) || [];
                  const ultimo = diags[0];
                  const dias = ultimo ? differenceInDays(now, parseISO(ultimo.data_diagnostico)) : null;
                  let status = 'Sem diagnóstico';
                  let badgeVariant: 'destructive' | 'secondary' | 'default' = 'destructive';
                  if (dias !== null) {
                    if (dias <= 90) { status = 'Em dia'; badgeVariant = 'default'; }
                    else { status = `Atrasado (${dias}d)`; badgeVariant = 'secondary'; }
                  }
                  const horasTotal = diags.reduce((s, d) => s + (d.horas_duracao || 0), 0);
                  const metaInfo = metaPorMentorado.get(m.id);
                  const brenoCount = brenoCountMap.get(m.id) || 0;
                  const hasConsultor = consultorProdutos.has(m.id);
                  const lastRufino = rufinoLastMap.get(m.id);
                  const rufinoDias = lastRufino ? differenceInDays(now, lastRufino) : null;
                  const rufinoEmDia = rufinoDias !== null && rufinoDias <= 90;
                  return (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="py-2 font-medium text-foreground">{m.nome_empresa}</td>
                      <td className="py-2 text-muted-foreground">{diags.length}</td>
                      <td className="py-2 text-muted-foreground">{horasTotal > 0 ? `${horasTotal}h` : '—'}</td>
                      <td className="py-2">
                        {metaInfo ? (
                          <div className="flex items-center gap-1.5">
                            <span className={`text-xs font-semibold tabular-nums ${brenoCount >= metaInfo.meta ? 'text-success' : 'text-warning'}`}>
                              {brenoCount}/{metaInfo.meta}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">{metaInfo.produto}</Badge>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-2">
                        {hasConsultor ? (
                          <Badge variant={rufinoEmDia ? 'default' : 'secondary'} className={`text-[10px] ${rufinoEmDia ? 'bg-success text-success-foreground' : ''}`}>
                            {rufinoDias !== null ? (rufinoEmDia ? `Em dia (${rufinoDias}d)` : `Atrasado (${rufinoDias}d)`) : 'Sem diag.'}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-2 text-muted-foreground">
                        {ultimo ? format(parseISO(ultimo.data_diagnostico), 'dd/MM/yyyy') : '—'}
                      </td>
                      <td className="py-2 text-muted-foreground">{dias !== null ? `${dias}d` : '—'}</td>
                      <td className="py-2">
                        <Badge variant={badgeVariant}>{status}</Badge>
                      </td>
                      <td className="py-2">
                        <Link to={`/mentorados/${m.id}`}>
                          <Button variant="ghost" size="sm"><ExternalLink className="h-3.5 w-3.5" /></Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
