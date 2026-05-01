import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Users, UserCheck, UserX, ClipboardList, CheckCircle2, Circle, Loader2, Cake, Gift, DollarSign, PartyPopper, Stethoscope, AlertTriangle, Clock, FileText, FileCheck, FileX, Zap, Building2, TrendingUp, Calendar, UsersRound, Briefcase, RefreshCw, ArrowUpDown, ExternalLink, Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line, ComposedChart } from 'recharts';
import { format, startOfWeek, endOfWeek, parseISO, isWithinInterval, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BONUS_TIPO_LABELS } from '@/components/mentorados/ContratoBonusSection';
import { PageWrapper, Section, SectionInner } from '@/components/design-system';

interface OnboardingRow {
  mentorado_id: string;
  status: string;
  fase: string;
}

const STATUS_LABELS: Record<string, string> = {
  nao_iniciado: 'Não Iniciado',
  boas_vindas_contrato: 'Boas-vindas e Contrato',
  ativacao_programa: 'Ativação no Programa',
  concluido: 'Concluído',
};

const PIE_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--chart-6))',
];

// Cor oficial de cada produto/marca
const PRODUCT_COLORS: Record<string, string> = {
  MXP:      '#FF0055',
  ACADEMY:  '#9E00FF',
  ACTION:   '#0B37F7',
  PAM:      '#002BF5',
  ADVISOR:  '#5C00FF',
  FOUNDER:  '#282828',
  WORKSHOP: '#F54A00',
  WEBINAR:  '#FFEA00',
};
const productColor = (nome: string) =>
  PRODUCT_COLORS[nome.toUpperCase()] ?? 'hsl(var(--chart-1))';

// Legend padrão para todos os PieCharts — círculo colorido + texto preto 12px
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

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 47, ativos: 31, emOnboarding: 12, inativos: 4 });
  const [onboardingByStatus, setOnboardingByStatus] = useState<{ name: string; value: number }[]>([
    { name: 'Não Iniciado', value: 3 }, { name: 'Boas-vindas e Contrato', value: 4 },
    { name: 'Ativação no Programa', value: 5 }, { name: 'Concluído', value: 31 },
  ]);
  const [onboardingByProduto, setOnboardingByProduto] = useState<{ produto: string; total: number }[]>([
    { produto: 'MXP', total: 14 }, { produto: 'ACADEMY', total: 10 }, { produto: 'ACTION', total: 8 },
    { produto: 'PAM', total: 6 }, { produto: 'FOUNDER', total: 5 }, { produto: 'ADVISOR', total: 4 },
  ]);
  const [atividadesStats, setAtividadesStats] = useState({ concluidas: 82, pendentes: 34 });
  const [anivSemana, setAnivSemana] = useState<{ nome: string; empresa: string; data: string }[]>([
    { nome: 'Carlos Mendonça', empresa: 'TechVision Ltda', data: '02/05' },
    { nome: 'Patrícia Souza', empresa: 'GrowFast SA', data: '04/05' },
  ]);
  const [anivMes, setAnivMes] = useState<{ nome: string; empresa: string; data: string }[]>([
    { nome: 'Rafael Lima', empresa: 'Nexum Digital', data: '08/05' },
    { nome: 'Ana Beatriz Costa', empresa: 'Solaris Energia', data: '15/05' },
    { nome: 'Marcos Andrade', empresa: 'Vertice Consultoria', data: '22/05' },
    { nome: 'Juliana Ferreira', empresa: 'Acme Corp', data: '28/05' },
  ]);
  const [brindeStats, setBrindeStats] = useState({ totalGasto: 3840, qtdPresentes: 23, wordCloud: [
    { text: 'Vinho', count: 8 }, { text: 'Chocolate', count: 6 }, { text: 'Flores', count: 4 },
    { text: 'Livro', count: 3 }, { text: 'Whisky', count: 3 }, { text: 'Cesta', count: 2 },
  ] as { text: string; count: number }[] });
  const [diagStats, setDiagStats] = useState({
    doresChart: [
      { dor: 'Gestão de Pessoas', count: 18 }, { dor: 'Vendas e Receita', count: 15 },
      { dor: 'Processos Internos', count: 12 }, { dor: 'Marketing', count: 10 },
      { dor: 'Financeiro', count: 9 }, { dor: 'Tecnologia', count: 7 },
    ] as { dor: string; count: number }[],
    feito: 38, naoFeito: 9,
    consolidado: [
      { label: 'Em dia (< 30 dias)', count: 22 }, { label: '30–60 dias', count: 9 },
      { label: '60–90 dias', count: 7 }, { label: 'Acima 90 dias', count: 5 }, { label: 'Nunca feito', count: 4 },
    ] as { label: string; count: number }[],
    acima90dias: [
      { nome_empresa: 'Acme Soluções', ultimo: '2025-12-10' },
      { nome_empresa: 'BlueSky Tech', ultimo: '2025-11-22' },
    ] as { nome_empresa: string; ultimo: string }[],
    horasPorPessoa: [{ pessoa: 'André Rufino', horas: 142 }, { pessoa: 'Breno Masi', horas: 98 }] as { pessoa: string; horas: number }[],
    empresaVsHoras: [
      { empresa: 'TechVision', horas: 12 }, { empresa: 'GrowFast', horas: 9 },
      { empresa: 'Nexum', horas: 8 }, { empresa: 'Solaris', horas: 7 },
    ] as { empresa: string; horas: number }[],
  });
  const [contratoStats, setContratoStats] = useState({
    comContrato: 41, semContrato: 6,
    atrasados: [{ range: '1–7 dias', count: 3 }, { range: '8–30 dias', count: 2 }] as { range: string; count: number }[],
    empresasSemContrato: [
      { nome_empresa: 'Startup X', data_compra: '2025-03-01', dias: 60, produto: 'MXP' },
      { nome_empresa: 'InovaCo', data_compra: '2025-02-15', dias: 74, produto: 'ACTION' },
    ] as { nome_empresa: string; data_compra: string; dias: number; produto?: string }[],
    porZapSignStatus: [{ status: 'signed', count: 28 }, { status: 'pending', count: 10 }, { status: 'cancelled', count: 3 }] as { status: string; count: number }[],
    totalContratos: 41, comZapSign: 38, semZapSign: 3,
    porProduto: [
      { produto: 'MXP', assinados: 12, pendentes: 2 }, { produto: 'ACADEMY', assinados: 9, pendentes: 1 },
      { produto: 'ACTION', assinados: 7, pendentes: 3 }, { produto: 'PAM', assinados: 6, pendentes: 0 },
    ] as { produto: string; assinados: number; pendentes: number }[],
  });
  const [tracionadorStats, setTracionadorStats] = useState({
    engajados: 24, naoEngajados: 7, totalInteracoes: 186,
    temasTop: [
      { tema: 'Vendas', count: 34 }, { tema: 'Gestão de Pessoas', count: 28 },
      { tema: 'Marketing', count: 22 }, { tema: 'Financeiro', count: 19 }, { tema: 'Processos', count: 15 },
    ] as { tema: string; count: number }[],
    comInteracao: 31, semInteracao: 16, acionouMentorado: 72, acionadoTracionador: 91, outrosTipos: 23,
  });
  const [brindeCobertura, setBrindeCobertura] = useState({ comBrinde: 23, semBrinde: 8 });
  const [mentoradosSoltos, setMentoradosSoltos] = useState<{ range: string; empresas: { nome_empresa: string; dias: number }[] }[]>([
    { range: '7–14 dias', empresas: [{ nome_empresa: 'Acme Corp', dias: 10 }, { nome_empresa: 'BlueSky', dias: 12 }] },
    { range: '15–30 dias', empresas: [{ nome_empresa: 'InovaCo', dias: 18 }] },
  ]);
  const [vendasStats, setVendasStats] = useState({
    porVendedor: [
      { vendedor: 'Lucas Masi', quantidade: 14, valor: 196000 },
      { vendedor: 'Fernanda Alves', quantidade: 11, valor: 154000 },
      { vendedor: 'Ricardo Torres', quantidade: 8, valor: 112000 },
      { vendedor: 'Amanda Costa', quantidade: 7, valor: 98000 },
    ] as { vendedor: string; quantidade: number; valor: number }[],
    porProduto: [
      { produto: 'MXP', quantidade: 14, valor: 196000 }, { produto: 'ACADEMY', quantidade: 10, valor: 120000 },
      { produto: 'ACTION', quantidade: 8, valor: 88000 }, { produto: 'PAM', quantidade: 6, valor: 84000 },
      { produto: 'FOUNDER', quantidade: 5, valor: 75000 }, { produto: 'ADVISOR', quantidade: 4, valor: 56000 },
    ] as { produto: string; quantidade: number; valor: number }[],
    porMes: [
      { mes: 'Nov/24', quantidade: 5, valor: 70000 }, { mes: 'Dez/24', quantidade: 7, valor: 98000 },
      { mes: 'Jan/25', quantidade: 6, valor: 84000 }, { mes: 'Fev/25', quantidade: 9, valor: 126000 },
      { mes: 'Mar/25', quantidade: 8, valor: 112000 }, { mes: 'Abr/25', quantidade: 12, valor: 168000 },
    ] as { mes: string; quantidade: number; valor: number }[],
    porDia: [] as { dia: string; quantidade: number; valor: number }[],
    porMesProduto: [
      { mes: 'Fev/25', MXP: 4, ACADEMY: 2, ACTION: 2, PAM: 1 },
      { mes: 'Mar/25', MXP: 3, ACADEMY: 3, ACTION: 1, PAM: 1 },
      { mes: 'Abr/25', MXP: 5, ACADEMY: 3, ACTION: 3, PAM: 1 },
    ] as { mes: string; [key: string]: string | number }[],
    totalVendas: 47, totalValor: 619000, ticketMedio: 13170,
    produtosKeys: ['MXP', 'ACADEMY', 'ACTION', 'PAM', 'FOUNDER', 'ADVISOR'] as string[],
    detalhadas: [
      { mentorado_id: '1', nome_empresa: 'TechVision Ltda', data_compra: '2025-04-15', produto: 'MXP', vendedor: 'Lucas Masi', forma_pagamento: 'Cartão', valor: 14000, zapsign_status: 'signed' },
      { mentorado_id: '2', nome_empresa: 'GrowFast SA', data_compra: '2025-04-10', produto: 'ACADEMY', vendedor: 'Fernanda Alves', forma_pagamento: 'PIX', valor: 12000, zapsign_status: 'signed' },
      { mentorado_id: '3', nome_empresa: 'Nexum Digital', data_compra: '2025-04-08', produto: 'ACTION', vendedor: 'Ricardo Torres', forma_pagamento: 'Boleto', valor: 11000, zapsign_status: 'pending' },
      { mentorado_id: '4', nome_empresa: 'Solaris Energia', data_compra: '2025-04-02', produto: 'PAM', vendedor: 'Amanda Costa', forma_pagamento: 'Cartão', valor: 14000, zapsign_status: 'signed' },
      { mentorado_id: '5', nome_empresa: 'Vertice Consultoria', data_compra: '2025-03-28', produto: 'FOUNDER', vendedor: 'Lucas Masi', forma_pagamento: 'PIX', valor: 15000, zapsign_status: 'signed' },
    ] as { mentorado_id: string; nome_empresa: string; data_compra: string; produto: string; vendedor: string; forma_pagamento: string; valor: number; zapsign_status: string | null }[],
  });
  const [vendasFilter, setVendasFilter] = useState({ vendedor: 'todos', produto: 'todos', search: '' });
  const [vendasSort, setVendasSort] = useState<{ key: 'data' | 'empresa' | 'valor' | 'vendedor' | 'produto'; dir: 'asc' | 'desc' }>({ key: 'data', dir: 'desc' });

  // Cadastro stats
  const [cadastroStats, setCadastroStats] = useState({
    porProduto: [
      { produto: 'MXP', count: 14 }, { produto: 'ACADEMY', count: 10 }, { produto: 'ACTION', count: 8 },
      { produto: 'PAM', count: 6 }, { produto: 'FOUNDER', count: 5 }, { produto: 'ADVISOR', count: 4 },
    ] as { produto: string; count: number }[],
    faixaFaturamento: [
      { faixa: 'Até R$500k', count: 8 }, { faixa: 'R$500k–1M', count: 11 }, { faixa: 'R$1M–5M', count: 14 },
      { faixa: 'R$5M–10M', count: 6 }, { faixa: 'Acima R$10M', count: 3 }, { faixa: 'Não informado', count: 5 },
    ] as { faixa: string; count: number }[],
    faixaColaboradores: [
      { faixa: '1–10', count: 9 }, { faixa: '11–50', count: 18 }, { faixa: '51–200', count: 12 },
      { faixa: '201–500', count: 4 }, { faixa: 'Não informado', count: 4 },
    ] as { faixa: string; count: number }[],
    entradaPorMes: [
      { mes: 'Nov/24', count: 5 }, { mes: 'Dez/24', count: 7 }, { mes: 'Jan/25', count: 6 },
      { mes: 'Fev/25', count: 9 }, { mes: 'Mar/25', count: 8 }, { mes: 'Abr/25', count: 12 },
    ] as { mes: string; count: number }[],
    empresasVsSocios: [
      { empresa: 'TechVision', socios: 3 }, { empresa: 'GrowFast', socios: 2 },
      { empresa: 'Nexum', socios: 4 }, { empresa: 'Solaris', socios: 2 },
    ] as { empresa: string; socios: number }[],
    totalSocios: 94, mediaSociosPorEmpresa: 2.0, comFaturamento: 42, semFaturamento: 5,
    porSegmento: [
      { segmento: 'Tecnologia', count: 12 }, { segmento: 'Serviços', count: 9 },
      { segmento: 'Varejo', count: 7 }, { segmento: 'Indústria', count: 6 },
      { segmento: 'Saúde', count: 5 }, { segmento: 'Educação', count: 4 },
    ] as { segmento: string; count: number }[],
    porFormaPagamento: [{ forma: 'Cartão', count: 22 }, { forma: 'PIX', count: 15 }, { forma: 'Boleto', count: 10 }] as { forma: string; count: number }[],
    porOrigem: [
      { origem: 'Indicação', count: 18 }, { origem: 'Instagram', count: 12 },
      { origem: 'LinkedIn', count: 9 }, { origem: 'Evento', count: 8 },
    ] as { origem: string; count: number }[],
    porVendedor: [
      { vendedor: 'Lucas Masi', count: 14 }, { vendedor: 'Fernanda Alves', count: 11 },
      { vendedor: 'Ricardo Torres', count: 8 }, { vendedor: 'Amanda Costa', count: 7 },
    ] as { vendedor: string; count: number }[],
    porRelacao: [{ relacao: 'Sócio', count: 32 }, { relacao: 'CEO', count: 28 }, { relacao: 'Diretor', count: 18 }] as { relacao: string; count: number }[],
    porCargo: [{ cargo: 'CEO', count: 28 }, { cargo: 'Diretor', count: 18 }, { cargo: 'Sócio', count: 16 }] as { cargo: string; count: number }[],
    tomadoresDecisao: 38,
  });

  // Diagnóstico extra
  const [diagExtra, setDiagExtra] = useState({
    semPrimeiroDiag: [
      { range: '0–30 dias', empresas: [{ nome_empresa: 'Startup Nova', dias: 15 }] },
      { range: '31–60 dias', empresas: [{ nome_empresa: 'InovaCo', dias: 45 }, { nome_empresa: 'FlexBiz', dias: 52 }] },
    ] as { range: string; empresas: { nome_empresa: string; dias: number }[] }[],
    semDiagRecente: [
      { range: '60–90 dias', empresas: [{ nome_empresa: 'Acme Soluções', dias: 72, ultimo: '2025-02-01' }] },
      { range: 'Acima 90 dias', empresas: [{ nome_empresa: 'BlueSky Tech', dias: 95, ultimo: '2025-01-15' }] },
    ] as { range: string; empresas: { nome_empresa: string; dias: number; ultimo: string }[] }[],
  });

  // Distribuição de empresas por quantidade de diagnósticos por pessoa
  const [diagDistribuicao, setDiagDistribuicao] = useState<{ pessoa: string; buckets: { qtd: number; empresas: string[] }[] }[]>([
    { pessoa: 'André Rufino', buckets: [{ qtd: 1, empresas: ['TechVision', 'GrowFast'] }, { qtd: 2, empresas: ['Solaris', 'Vertice'] }, { qtd: 3, empresas: ['Acme'] }] },
    { pessoa: 'Breno Masi', buckets: [{ qtd: 1, empresas: ['BlueSky', 'InovaCo'] }, { qtd: 2, empresas: ['FlexBiz'] }] },
  ]);

  // Visão 360 aggregated
  const [visao360, setVisao360] = useState<{
    mentor: { range: string; count: number; empresas: string[] }[];
    consultor: { range: string; count: number; empresas: string[] }[];
    engajamento: { range: string; count: number; empresas: string[] }[];
    vigencia: { range: string; count: number; empresas: string[] }[];
  }>({
    mentor: [{ range: '< 30 dias', count: 18, empresas: [] }, { range: '30–60 dias', count: 8, empresas: [] }, { range: '61–90 dias', count: 3, empresas: [] }, { range: '> 90 dias', count: 2, empresas: [] }],
    consultor: [{ range: '< 30 dias', count: 20, empresas: [] }, { range: '30–60 dias', count: 6, empresas: [] }, { range: '> 90 dias', count: 5, empresas: [] }],
    engajamento: [{ range: 'Alto (4–5)', count: 14, empresas: [] }, { range: 'Médio (3)', count: 10, empresas: [] }, { range: 'Baixo (1–2)', count: 7, empresas: [] }],
    vigencia: [{ range: 'Vigente', count: 35, empresas: [] }, { range: 'Vencendo em 30 dias', count: 6, empresas: [] }, { range: 'Vencido', count: 2, empresas: [] }],
  });

  // Renovação stats
  const [renovacaoStats, setRenovacaoStats] = useState<{
    ranges: { label: string; color: string; empresas: { nome_empresa: string; id: string; produto: string; dias_restantes: number; engajamento: number | null; data_vencimento: string }[] }[];
  }>({ ranges: [
    { label: 'Vencendo em 30 dias', color: '#f59e0b', empresas: [
      { nome_empresa: 'TechVision Ltda', id: '1', produto: 'MXP', dias_restantes: 12, engajamento: 4, data_vencimento: '2025-05-12' },
      { nome_empresa: 'GrowFast SA', id: '2', produto: 'ACADEMY', dias_restantes: 25, engajamento: 3, data_vencimento: '2025-05-25' },
    ]},
    { label: 'Vencendo em 60 dias', color: '#6366f1', empresas: [
      { nome_empresa: 'Nexum Digital', id: '3', produto: 'ACTION', dias_restantes: 45, engajamento: 5, data_vencimento: '2025-06-14' },
    ]},
  ]});

  // Meta de diagnósticos por produto (Mentor)
  const [diagMetas, setDiagMetas] = useState<{
    pam: { total: number; atingidos: number; pendentes: { id: string; nome_empresa: string; brenoCount: number }[] };
    advisor: { total: number; atingidos: number; pendentes: { id: string; nome_empresa: string; brenoCount: number }[] };
  }>({
    pam: { total: 6, atingidos: 4, pendentes: [{ id: '1', nome_empresa: 'Acme Corp', brenoCount: 1 }, { id: '2', nome_empresa: 'FlexBiz', brenoCount: 0 }] },
    advisor: { total: 4, atingidos: 3, pendentes: [{ id: '3', nome_empresa: 'InovaCo', brenoCount: 1 }] },
  });

  // Meta de diagnósticos com Consultor (Andre Rufino)
  const [diagMetasConsultor, setDiagMetasConsultor] = useState<{
    total: number; emDia: number;
    porProduto: { produto: string; total: number; emDia: number; pendentes: { id: string; nome_empresa: string; diasDesde: number | null }[] }[];
  }>({ total: 31, emDia: 22, porProduto: [
    { produto: 'MXP', total: 14, emDia: 11, pendentes: [{ id: '1', nome_empresa: 'Acme Corp', diasDesde: 45 }] },
    { produto: 'ACADEMY', total: 10, emDia: 7, pendentes: [{ id: '2', nome_empresa: 'BlueSky', diasDesde: 60 }] },
  ]});

  // Onboarding Kanban
  const [onboardingKanban, setOnboardingKanban] = useState<{
    status: string;
    label: string;
    empresas: { nome_empresa: string; mentorado_id: string; total: number; concluidas: number }[];
  }[]>([
    { status: 'nao_iniciado', label: 'Não Iniciado', empresas: [
      { nome_empresa: 'Startup X', mentorado_id: '1', total: 8, concluidas: 0 },
      { nome_empresa: 'InovaCo', mentorado_id: '2', total: 8, concluidas: 0 },
      { nome_empresa: 'FlexBiz', mentorado_id: '3', total: 8, concluidas: 0 },
    ]},
    { status: 'boas_vindas_contrato', label: 'Boas-vindas e Contrato', empresas: [
      { nome_empresa: 'TechVision', mentorado_id: '4', total: 8, concluidas: 3 },
      { nome_empresa: 'GrowFast', mentorado_id: '5', total: 8, concluidas: 5 },
      { nome_empresa: 'Nexum', mentorado_id: '6', total: 8, concluidas: 2 },
    ]},
    { status: 'ativacao_programa', label: 'Ativação no Programa', empresas: [
      { nome_empresa: 'Vertice', mentorado_id: '8', total: 8, concluidas: 6 },
      { nome_empresa: 'Acme Soluções', mentorado_id: '9', total: 8, concluidas: 7 },
      { nome_empresa: 'BlueSky', mentorado_id: '10', total: 8, concluidas: 5 },
    ]},
    { status: 'concluido', label: 'Concluído', empresas: Array.from({ length: 31 }, (_, i) => ({
      nome_empresa: `Empresa ${i + 1}`, mentorado_id: String(i + 20), total: 8, concluidas: 8,
    }))},
  ]);

  // Bonus stats
  interface BonusRow { id: string; contrato_id: string; mentorado_id: string; tipo: string; descricao: string | null; concluido: boolean; concluido_em: string | null; created_at: string; }
  const [allBonuses, setAllBonuses] = useState<(BonusRow & { nome_empresa: string; produto: string })[]>([
    { id: '1', contrato_id: 'c1', mentorado_id: 'm1', tipo: 'meta_receita', descricao: 'Meta de faturamento Q1', concluido: true, concluido_em: '2025-03-31', created_at: '2025-01-01', nome_empresa: 'TechVision Ltda', produto: 'MXP' },
    { id: '2', contrato_id: 'c2', mentorado_id: 'm2', tipo: 'equity', descricao: 'Participação societária 2%', concluido: false, concluido_em: null, created_at: '2025-02-01', nome_empresa: 'GrowFast SA', produto: 'ACADEMY' },
    { id: '3', contrato_id: 'c3', mentorado_id: 'm3', tipo: 'plr', descricao: 'PLR semestral', concluido: false, concluido_em: null, created_at: '2025-01-15', nome_empresa: 'Nexum Digital', produto: 'ACTION' },
  ]);

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

  const loadData = useCallback(async () => {
    if (!user) return;

    const [{ data: mentorados }, { data: onboardings }, { data: atividades }, { data: socios }, { data: registros }, { data: diagnosticos }, { data: contratos }, { data: tracionadorInts }, { data: profilesData }] = await Promise.all([
      supabase.from('mentorados').select('id, ativo, nome_empresa, faturamento_anual, quantidade_colaboradores, endereco, segmento, origem_relacionamento'),
      supabase.from('onboarding').select('mentorado_id, status, fase'),
      supabase.from('onboarding_atividades').select('onboarding_id, concluida, fase, status, atividade'),
      supabase.from('socios').select('id, nome, data_aniversario, mentorado_id, tomador_decisao, relacao, cargo'),
      supabase.from('aniversariantes_registros').select('socio_id, brinde_enviado, valor_brinde, descricao_brinde').eq('ano', currentYear),
      supabase.from('diagnosticos').select('mentorado_id, data_diagnostico, dores, realizado_por, realizado_por_user_id, horas_duracao'),
      supabase.from('contratos').select('mentorado_id, zapsign_status, zapsign_doc_token, produto_comprado, data_compra, forma_pagamento, valor_pago, nome_vendedor'),
      supabase.from('tracionador_interacoes').select('mentorado_id, tema, engajamento_nivel, data_interacao, tipo').order('data_interacao', { ascending: false }),
      supabase.from('profiles').select('display_name, user_id, is_consultor, is_mentor'),
    ]);

    const mentorNames = (profilesData || []).filter((p: any) => p.is_mentor).map((p: any) => (p.display_name || '').toLowerCase());
    const consultorNamesList = (profilesData || []).filter((p: any) => p.is_consultor).map((p: any) => (p.display_name || '').toLowerCase());
    const mentorIdsSet = new Set((profilesData || []).filter((p: any) => p.is_mentor).map((p: any) => p.user_id));
    const consultorIdsSet = new Set((profilesData || []).filter((p: any) => p.is_consultor).map((p: any) => p.user_id));

    const obMap = new Map<string, OnboardingRow>();
    (onboardings || []).forEach(o => obMap.set(o.mentorado_id, o));

    const total = mentorados?.length || 0;
    let ativos = 0, emOnboarding = 0, inativos = 0;
    const mentoradoMap = new Map((mentorados || []).map(m => [m.id, m]));
    const allMentorados = mentorados || [];

    allMentorados.forEach(m => {
      if (!m.ativo) { inativos++; }
      else {
        const ob = obMap.get(m.id);
        if (!ob || ob.status !== 'concluido') emOnboarding++;
        else ativos++;
      }
    });
    setStats({ total, ativos, emOnboarding, inativos });

    // =================== CADASTRO ===================
    const ativosArr = allMentorados.filter(m => m.ativo);
    const allSocios = socios || [];

    // Por produto (from contratos)
    const prodMap: Record<string, number> = {};
    ativosArr.forEach(m => {
      const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === m.id);
      const prod = contrM.length > 0 ? contrM[0].produto_comprado : 'Sem contrato';
      prodMap[prod] = (prodMap[prod] || 0) + 1;
    });
    const porProduto = Object.entries(prodMap).map(([produto, count]) => ({ produto, count })).sort((a, b) => b.count - a.count);

    // Faixa de faturamento
    const faixaFatMap: Record<string, number> = {
      'Não informado': 0, 'Até R$500k': 0, 'R$500k–1M': 0,
      'R$1M–5M': 0, 'R$5M–10M': 0, 'Acima R$10M': 0,
    };
    let comFat = 0, semFat = 0;
    ativosArr.forEach(m => {
      const fat = Number(m.faturamento_anual) || 0;
      if (!m.faturamento_anual) { faixaFatMap['Não informado']++; semFat++; }
      else if (fat <= 500000) { faixaFatMap['Até R$500k']++; comFat++; }
      else if (fat <= 1000000) { faixaFatMap['R$500k–1M']++; comFat++; }
      else if (fat <= 5000000) { faixaFatMap['R$1M–5M']++; comFat++; }
      else if (fat <= 10000000) { faixaFatMap['R$5M–10M']++; comFat++; }
      else { faixaFatMap['Acima R$10M']++; comFat++; }
    });
    const faixaFaturamento = Object.entries(faixaFatMap).filter(([, c]) => c > 0).map(([faixa, count]) => ({ faixa, count }));

    // Faixa de colaboradores
    const faixaColMap: Record<string, number> = {
      'Não informado': 0, '1–10': 0, '11–50': 0, '51–200': 0, '201–500': 0, '500+': 0,
    };
    ativosArr.forEach(m => {
      const col = m.quantidade_colaboradores;
      if (!col) faixaColMap['Não informado']++;
      else if (col <= 10) faixaColMap['1–10']++;
      else if (col <= 50) faixaColMap['11–50']++;
      else if (col <= 200) faixaColMap['51–200']++;
      else if (col <= 500) faixaColMap['201–500']++;
      else faixaColMap['500+']++;
    });
    const faixaColaboradores = Object.entries(faixaColMap).filter(([, c]) => c > 0).map(([faixa, count]) => ({ faixa, count }));

    // Entrada por mês (from contratos data_compra)
    const entradaMap: Record<string, number> = {};
    allMentorados.forEach(m => {
      const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === m.id);
      if (contrM.length > 0) {
        const d = parseISO(contrM[0].data_compra);
        const key = format(d, 'yyyy-MM');
        entradaMap[key] = (entradaMap[key] || 0) + 1;
      }
    });
    const sortedMonths = Object.keys(entradaMap).sort();
    const entradaPorMes = sortedMonths.map(key => ({
      mes: format(parseISO(key + '-01'), 'MMM/yy', { locale: ptBR }),
      count: entradaMap[key],
    }));

    // Empresas vs Sócios
    const sociosPerEmpresa: Record<string, number> = {};
    allSocios.forEach(s => { sociosPerEmpresa[s.mentorado_id] = (sociosPerEmpresa[s.mentorado_id] || 0) + 1; });
    const empresasVsSocios = ativosArr
      .map(m => ({ empresa: m.nome_empresa, socios: sociosPerEmpresa[m.id] || 0 }))
      .sort((a, b) => b.socios - a.socios)
      .slice(0, 15);

    const totalSocios = allSocios.length;
    const mediaSocios = ativosArr.length > 0 ? totalSocios / ativosArr.length : 0;

    // === NOVOS GRÁFICOS CADASTRO ===
    // Segmento
    const segMap: Record<string, number> = {};
    ativosArr.forEach(m => { const s = (m as any).segmento || 'Não informado'; segMap[s] = (segMap[s] || 0) + 1; });
    const porSegmento = Object.entries(segMap).map(([segmento, count]) => ({ segmento, count })).sort((a, b) => b.count - a.count);

    // Forma pagamento (from contratos)
    const fpMap: Record<string, number> = {};
    ativosArr.forEach(m => {
      const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === m.id);
      const f = contrM.length > 0 ? (contrM[0].forma_pagamento || 'Não informado') : 'Não informado';
      fpMap[f] = (fpMap[f] || 0) + 1;
    });
    const porFormaPagamento = Object.entries(fpMap).map(([forma, count]) => ({ forma, count })).sort((a, b) => b.count - a.count);

    // Origem
    const origemMap: Record<string, number> = {};
    ativosArr.forEach(m => { const o = (m as any).origem_relacionamento || 'Não informado'; origemMap[o] = (origemMap[o] || 0) + 1; });
    const porOrigem = Object.entries(origemMap).map(([origem, count]) => ({ origem, count })).sort((a, b) => b.count - a.count);

    // Vendedor (from contratos)
    const vendedorMap: Record<string, number> = {};
    ((contratos || []) as any[]).forEach((c: any) => { const v = c.nome_vendedor || 'Não informado'; vendedorMap[v] = (vendedorMap[v] || 0) + 1; });
    const porVendedor = Object.entries(vendedorMap).map(([vendedor, count]) => ({ vendedor, count })).sort((a, b) => b.count - a.count);

    // Relação (sócios)
    const relacaoMap: Record<string, number> = {};
    allSocios.forEach(s => { const r = (s as any).relacao || 'Não informado'; relacaoMap[r] = (relacaoMap[r] || 0) + 1; });
    const porRelacao = Object.entries(relacaoMap).map(([relacao, count]) => ({ relacao, count })).sort((a, b) => b.count - a.count);

    // Cargo (sócios)
    const cargoMap: Record<string, number> = {};
    allSocios.forEach(s => { const c = (s as any).cargo || 'Não informado'; cargoMap[c] = (cargoMap[c] || 0) + 1; });
    const porCargo = Object.entries(cargoMap).map(([cargo, count]) => ({ cargo, count })).sort((a, b) => b.count - a.count);

    // Tomadores de decisão
    const tomadoresDecisao = allSocios.filter(s => s.tomador_decisao).length;

    setCadastroStats({
      porProduto, faixaFaturamento, faixaColaboradores, entradaPorMes, empresasVsSocios,
      totalSocios, mediaSociosPorEmpresa: Math.round(mediaSocios * 10) / 10,
      comFaturamento: comFat, semFaturamento: semFat,
      porSegmento, porFormaPagamento, porOrigem, porVendedor, porRelacao, porCargo, tomadoresDecisao,
    });

    // =================== ONBOARDING ===================
    const statusCount: Record<string, number> = { nao_iniciado: 0, boas_vindas_contrato: 0, ativacao_programa: 0, concluido: 0 };
    (onboardings || []).forEach(o => { if (statusCount[o.status] !== undefined) statusCount[o.status]++; });
    setOnboardingByStatus(Object.entries(statusCount).map(([key, value]) => ({ name: STATUS_LABELS[key] || key, value })));

    const produtoObMap: Record<string, number> = {};
    allMentorados.forEach(m => {
      const ob = obMap.get(m.id);
      if (m.ativo && ob && ob.status !== 'concluido') {
        const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === m.id);
        const prod = contrM.length > 0 ? contrM[0].produto_comprado : 'Sem contrato';
        produtoObMap[prod] = (produtoObMap[prod] || 0) + 1;
      }
    });
    setOnboardingByProduto(Object.entries(produtoObMap).map(([produto, total]) => ({ produto, total })).sort((a, b) => b.total - a.total));

    const allAtiv = atividades || [];
    const concluidas = allAtiv.filter(a => a.concluida).length;
    setAtividadesStats({ concluidas, pendentes: allAtiv.length - concluidas });

    // Kanban onboarding
    const onboardingIdToMentorado = new Map<string, string>();
    (onboardings || []).forEach(o => {
      // Need to find onboarding id - we'll use mentorado_id as key
      onboardingIdToMentorado.set(o.mentorado_id, o.mentorado_id);
    });

    // Group atividades by onboarding_id
    const ativByOnboarding = new Map<string, typeof allAtiv>();
    allAtiv.forEach(a => {
      const arr = ativByOnboarding.get(a.onboarding_id) || [];
      arr.push(a);
      ativByOnboarding.set(a.onboarding_id, arr);
    });

    // We need onboarding ids - fetch them
    const obIdToMentoradoId = new Map<string, string>();
    // We already have onboardings with mentorado_id but no id. Let's re-query with id
    const { data: onboardingsWithId } = await supabase.from('onboarding').select('id, mentorado_id, status, fase');
    (onboardingsWithId || []).forEach(o => { obIdToMentoradoId.set(o.id, o.mentorado_id); });

    const kanbanStatuses = ['nao_iniciado', 'boas_vindas_contrato', 'ativacao_programa'];
    const kanbanData = kanbanStatuses.map(statusKey => {
      const label = STATUS_LABELS[statusKey] || statusKey;
      const empresas: { nome_empresa: string; mentorado_id: string; total: number; concluidas: number }[] = [];

      (onboardingsWithId || []).forEach(o => {
        if (o.status !== statusKey) return;
        const m = mentoradoMap.get(o.mentorado_id);
        if (!m || !m.ativo) return;
        const ativs = ativByOnboarding.get(o.id) || [];
        const statusAtivs = ativs.filter(a => a.status === statusKey);
        const totalAtiv = statusAtivs.length;
        const concluidasAtiv = statusAtivs.filter(a => a.concluida).length;
        empresas.push({ nome_empresa: m.nome_empresa, mentorado_id: o.mentorado_id, total: totalAtiv, concluidas: concluidasAtiv });
      });

      return { status: statusKey, label, empresas };
    });
    setOnboardingKanban(kanbanData);

    // =================== ANIVERSARIANTES ===================
    const semana: typeof anivSemana = [];
    const mes: typeof anivMes = [];
    (socios || []).forEach(s => {
      if (!s.data_aniversario) return;
      const d = parseISO(s.data_aniversario);
      const m = mentoradoMap.get(s.mentorado_id);
      if (!m) return;
      const entry = { nome: s.nome, empresa: m.nome_empresa, data: format(d, "dd/MM", { locale: ptBR }) };
      if (d.getMonth() === currentMonth) mes.push(entry);
      const birthdayThisYear = new Date(currentYear, d.getMonth(), d.getDate());
      if (isWithinInterval(birthdayThisYear, { start: weekStart, end: weekEnd })) semana.push(entry);
    });
    setAnivSemana(semana);
    setAnivMes(mes);

    const regs = registros || [];
    const presentesEnviados = regs.filter(r => r.brinde_enviado);
    const totalGasto = presentesEnviados.reduce((sum, r) => sum + (Number(r.valor_brinde) || 0), 0);
    const wordMap: Record<string, number> = {};
    presentesEnviados.forEach(r => {
      if (r.descricao_brinde) {
        const key = r.descricao_brinde.trim().toLowerCase();
        if (key) wordMap[key] = (wordMap[key] || 0) + 1;
      }
    });
    const wordCloud = Object.entries(wordMap).map(([text, count]) => ({ text, count })).sort((a, b) => b.count - a.count).slice(0, 15);
    setBrindeStats({ totalGasto, qtdPresentes: presentesEnviados.length, wordCloud });

    // =================== DIAGNÓSTICOS ===================
    const allDiags = (diagnosticos || []) as any[];

    const doresMap: Record<string, number> = {};
    allDiags.forEach(d => {
      (d.dores || []).forEach((dor: string) => {
        const key = dor.trim();
        if (key) doresMap[key] = (doresMap[key] || 0) + 1;
      });
    });
    const doresChart = Object.entries(doresMap).map(([dor, count]) => ({ dor, count })).sort((a, b) => b.count - a.count).slice(0, 10);

    const mentoradosComDiag = new Set(allDiags.map(d => d.mentorado_id));
    const feito = mentoradosComDiag.size;
    const naoFeito = ativosArr.length - feito;

    const diagCountMap: Record<string, number> = {};
    allDiags.forEach(d => { diagCountMap[d.mentorado_id] = (diagCountMap[d.mentorado_id] || 0) + 1; });
    const buckets: Record<string, number> = { '1 diagnóstico': 0, '2 diagnósticos': 0, '3+ diagnósticos': 0 };
    Object.values(diagCountMap).forEach(c => {
      if (c === 1) buckets['1 diagnóstico']++;
      else if (c === 2) buckets['2 diagnósticos']++;
      else buckets['3+ diagnósticos']++;
    });
    const consolidado = Object.entries(buckets).map(([label, count]) => ({ label, count }));

    const now = new Date();
    const ultimoDiagMap: Record<string, string> = {};
    allDiags.forEach(d => {
      if (!ultimoDiagMap[d.mentorado_id] || d.data_diagnostico > ultimoDiagMap[d.mentorado_id]) {
        ultimoDiagMap[d.mentorado_id] = d.data_diagnostico;
      }
    });
    const acima90dias = Object.entries(ultimoDiagMap)
      .filter(([_, data]) => (now.getTime() - new Date(data).getTime()) / (1000 * 60 * 60 * 24) > 90)
      .map(([mid, data]) => ({ nome_empresa: mentoradoMap.get(mid)?.nome_empresa || 'Desconhecido', ultimo: data }))
      .sort((a, b) => a.ultimo.localeCompare(b.ultimo));

    const horasMapPessoa: Record<string, number> = {};
    allDiags.forEach(d => { horasMapPessoa[d.realizado_por || 'Não informado'] = (horasMapPessoa[d.realizado_por || 'Não informado'] || 0) + (Number(d.horas_duracao) || 0); });
    const horasPorPessoa = Object.entries(horasMapPessoa).map(([pessoa, horas]) => ({ pessoa, horas })).sort((a, b) => b.horas - a.horas);

    const horasMapEmpresa: Record<string, number> = {};
    allDiags.forEach(d => {
      const emp = mentoradoMap.get(d.mentorado_id)?.nome_empresa || 'Desconhecido';
      horasMapEmpresa[emp] = (horasMapEmpresa[emp] || 0) + (Number(d.horas_duracao) || 0);
    });
    const empresaVsHoras = Object.entries(horasMapEmpresa).map(([empresa, horas]) => ({ empresa, horas })).sort((a, b) => b.horas - a.horas).slice(0, 15);

    setDiagStats({ doresChart, feito, naoFeito: Math.max(0, naoFeito), consolidado, acima90dias, horasPorPessoa, empresaVsHoras });

    // === DIAGNÓSTICO EXTRA: Sem primeiro diagnóstico e Sem diagnóstico recente ===
    const semPrimeiroDiagRanges = [
      { label: 'Até 7 dias', min: 0, max: 7 },
      { label: '8–14 dias', min: 8, max: 14 },
      { label: '15–30 dias', min: 15, max: 30 },
      { label: '1–2 meses', min: 31, max: 60 },
      { label: '2–3 meses', min: 61, max: 90 },
      { label: '3+ meses', min: 91, max: Infinity },
    ];
    const semPrimeiroDiag = semPrimeiroDiagRanges.map(range => {
      const empresas: { nome_empresa: string; dias: number }[] = [];
      ativosArr.forEach(m => {
        if (mentoradosComDiag.has(m.id)) return;
        const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === m.id);
        const dataRef = contrM.length > 0 ? contrM[0].data_compra : null;
        if (!dataRef) return;
        const dias = differenceInDays(now, new Date(dataRef));
        if (dias >= range.min && dias <= range.max) {
          empresas.push({ nome_empresa: m.nome_empresa, dias });
        }
      });
      return { range: range.label, empresas: empresas.sort((a, b) => b.dias - a.dias) };
    });

    const semDiagRecenteRanges = [
      { label: '30–60 dias', min: 30, max: 60 },
      { label: '60–90 dias', min: 61, max: 90 },
      { label: '90–180 dias', min: 91, max: 180 },
      { label: '180+ dias', min: 181, max: Infinity },
    ];
    const semDiagRecente = semDiagRecenteRanges.map(range => {
      const empresas: { nome_empresa: string; dias: number; ultimo: string }[] = [];
      Object.entries(ultimoDiagMap).forEach(([mid, data]) => {
        const m = mentoradoMap.get(mid);
        if (!m || !m.ativo) return;
        const dias = differenceInDays(now, new Date(data));
        if (dias >= range.min && dias <= range.max) {
          empresas.push({ nome_empresa: m.nome_empresa, dias, ultimo: data });
        }
      });
      return { range: range.label, empresas: empresas.sort((a, b) => b.dias - a.dias) };
    });

    setDiagExtra({ semPrimeiroDiag, semDiagRecente });

    // Distribuição: por pessoa, quantas empresas tiveram X diagnósticos
    const pessoaEmpresaCount = new Map<string, Map<string, number>>();
    allDiags.forEach((d: any) => {
      const pessoa = d.realizado_por || 'Não informado';
      const empId = d.mentorado_id;
      if (!pessoaEmpresaCount.has(pessoa)) pessoaEmpresaCount.set(pessoa, new Map());
      const empMap = pessoaEmpresaCount.get(pessoa)!;
      empMap.set(empId, (empMap.get(empId) || 0) + 1);
    });
    const distribuicao = Array.from(pessoaEmpresaCount.entries()).map(([pessoa, empMap]) => {
      const countBuckets = new Map<number, string[]>();
      empMap.forEach((count, empId) => {
        if (!countBuckets.has(count)) countBuckets.set(count, []);
        countBuckets.get(count)!.push(mentoradoMap.get(empId)?.nome_empresa || 'Desconhecido');
      });
      const maxCount = Math.max(...Array.from(countBuckets.keys()));
      const buckets: { qtd: number; empresas: string[] }[] = [];
      for (let i = 1; i <= Math.min(maxCount, 20); i++) {
        buckets.push({ qtd: i, empresas: countBuckets.get(i) || [] });
      }
      return { pessoa, buckets };
    }).sort((a, b) => a.pessoa.localeCompare(b.pessoa));
    setDiagDistribuicao(distribuicao);

    // Meta de diagnósticos por produto (PAM=3, ADVISOR=12 com Mentor)
    const mentorCountMap2 = new Map<string, number>();
    allDiags.forEach((d: any) => { if (d.realizado_por_user_id && mentorIdsSet.has(d.realizado_por_user_id)) mentorCountMap2.set(d.mentorado_id, (mentorCountMap2.get(d.mentorado_id) || 0) + 1); });
    const metaContMap = new Map<string, { produto: string; meta: number }>();
    (contratos || []).forEach((c: any) => {
      const meta = c.produto_comprado === 'PAM' ? 3 : c.produto_comprado === 'ADVISOR' ? 12 : 0;
      if (meta > 0) { const ex = metaContMap.get(c.mentorado_id); if (!ex || meta > ex.meta) metaContMap.set(c.mentorado_id, { produto: c.produto_comprado, meta }); }
    });
    const pamList = ativosArr.filter(m => metaContMap.get(m.id)?.produto === 'PAM');
    const advList = ativosArr.filter(m => metaContMap.get(m.id)?.produto === 'ADVISOR');
    setDiagMetas({
      pam: { total: pamList.length, atingidos: pamList.filter(m => (mentorCountMap2.get(m.id) || 0) >= 3).length, pendentes: pamList.filter(m => (mentorCountMap2.get(m.id) || 0) < 3).map(m => ({ id: m.id, nome_empresa: m.nome_empresa, brenoCount: mentorCountMap2.get(m.id) || 0 })) },
      advisor: { total: advList.length, atingidos: advList.filter(m => (mentorCountMap2.get(m.id) || 0) >= 12).length, pendentes: advList.filter(m => (mentorCountMap2.get(m.id) || 0) < 12).map(m => ({ id: m.id, nome_empresa: m.nome_empresa, brenoCount: mentorCountMap2.get(m.id) || 0 })) },
    });

    // Meta de diagnósticos com Consultor - 1 a cada 3 meses
    const consultorProdutos = ['PAM', 'ADVISOR', 'FOUNDER'];
    const consultorLastMap2 = new Map<string, Date>();
    allDiags.forEach((d: any) => {
      if (d.realizado_por_user_id && consultorIdsSet.has(d.realizado_por_user_id)) {
        const dt = new Date(d.data_diagnostico + 'T00:00:00');
        const ex = consultorLastMap2.get(d.mentorado_id);
        if (!ex || dt > ex) consultorLastMap2.set(d.mentorado_id, dt);
      }
    });
    const consultorMentIds = new Set<string>();
    (contratos || []).forEach((c: any) => {
      if (consultorProdutos.includes(c.produto_comprado)) consultorMentIds.add(c.mentorado_id);
    });
    const consultorAtivos = ativosArr.filter(m => consultorMentIds.has(m.id));
    const porProdutoConsultor = consultorProdutos.map(prod => {
      const prodMents = consultorAtivos.filter(m => (contratos || []).some((c: any) => c.mentorado_id === m.id && c.produto_comprado === prod));
      const emDiaProd = prodMents.filter(m => { const l = consultorLastMap2.get(m.id); return l && differenceInDays(now, l) <= 90; }).length;
      const pendentes = prodMents.filter(m => { const l = consultorLastMap2.get(m.id); return !l || differenceInDays(now, l) > 90; }).map(m => ({ id: m.id, nome_empresa: m.nome_empresa, diasDesde: consultorLastMap2.has(m.id) ? differenceInDays(now, consultorLastMap2.get(m.id)!) : null }));
      return { produto: prod, total: prodMents.length, emDia: emDiaProd, pendentes };
    }).filter(p => p.total > 0);
    const totalConsultor = consultorAtivos.length;
    const emDiaConsultor = consultorAtivos.filter(m => { const l = consultorLastMap2.get(m.id); return l && differenceInDays(now, l) <= 90; }).length;
    setDiagMetasConsultor({ total: totalConsultor, emDia: emDiaConsultor, porProduto: porProdutoConsultor });

    // =================== VISÃO 360 ===================
    // Build per-mentorado indicators for active ones
    const allTrInts = tracionadorInts || [];
    // Group tracionador interactions by mentorado (already sorted by date desc)
    const trIntsByMentorado = new Map<string, number | null>();
    allTrInts.forEach((t: any) => {
      if (!trIntsByMentorado.has(t.mentorado_id)) {
        trIntsByMentorado.set(t.mentorado_id, t.engajamento_nivel ?? null);
      }
    });

    // Mentor ranges
    const mentorRanges = [
      { range: 'Meta atingida', filter: (m: any) => { const meta = metaContMap.get(m.id); if (!meta) return false; return (mentorCountMap2.get(m.id) || 0) >= meta.meta; } },
      { range: '75%+ da meta', filter: (m: any) => { const meta = metaContMap.get(m.id); if (!meta) return false; const c = mentorCountMap2.get(m.id) || 0; return c < meta.meta && c >= meta.meta * 0.75; } },
      { range: '50-74% da meta', filter: (m: any) => { const meta = metaContMap.get(m.id); if (!meta) return false; const c = mentorCountMap2.get(m.id) || 0; return c < meta.meta * 0.75 && c >= meta.meta * 0.5; } },
      { range: 'Abaixo de 50%', filter: (m: any) => { const meta = metaContMap.get(m.id); if (!meta) return false; const c = mentorCountMap2.get(m.id) || 0; return c < meta.meta * 0.5; } },
      { range: 'Sem meta (produto)', filter: (m: any) => !metaContMap.has(m.id) },
    ];
    const mentorData = mentorRanges.map(r => {
      const empresas = ativosArr.filter(r.filter).map(m => m.nome_empresa);
      return { range: r.range, count: empresas.length, empresas };
    });

    // Consultor ranges
    const consultorRanges = [
      { range: 'Em dia (≤90d)', filter: (m: any) => { if (!consultorMentIds.has(m.id)) return false; const l = consultorLastMap2.get(m.id); return !!l && differenceInDays(now, l) <= 90; } },
      { range: 'Atrasado (91-180d)', filter: (m: any) => { if (!consultorMentIds.has(m.id)) return false; const l = consultorLastMap2.get(m.id); return !!l && differenceInDays(now, l) > 90 && differenceInDays(now, l) <= 180; } },
      { range: 'Crítico (>180d)', filter: (m: any) => { if (!consultorMentIds.has(m.id)) return false; const l = consultorLastMap2.get(m.id); return !!l && differenceInDays(now, l) > 180; } },
      { range: 'Nunca teve', filter: (m: any) => { if (!consultorMentIds.has(m.id)) return false; return !consultorLastMap2.has(m.id); } },
      { range: 'N/A (produto)', filter: (m: any) => !consultorMentIds.has(m.id) },
    ];
    const consultorData = consultorRanges.map(r => {
      const empresas = ativosArr.filter(r.filter).map(m => m.nome_empresa);
      return { range: r.range, count: empresas.length, empresas };
    });

    // Engajamento ranges
    const engajamentoRanges = [
      { range: 'Alto (8-10)', filter: (m: any) => { const e = trIntsByMentorado.get(m.id); return e !== undefined && e !== null && e >= 8; } },
      { range: 'Bom (5-7)', filter: (m: any) => { const e = trIntsByMentorado.get(m.id); return e !== undefined && e !== null && e >= 5 && e < 8; } },
      { range: 'Baixo (1-4)', filter: (m: any) => { const e = trIntsByMentorado.get(m.id); return e !== undefined && e !== null && e >= 1 && e < 5; } },
      { range: 'Crítico (0)', filter: (m: any) => { const e = trIntsByMentorado.get(m.id); return e !== undefined && e !== null && e === 0; } },
      { range: 'Sem registro', filter: (m: any) => !trIntsByMentorado.has(m.id) || trIntsByMentorado.get(m.id) === null },
    ];
    const engajamentoData = engajamentoRanges.map(r => {
      const empresas = ativosArr.filter(r.filter).map(m => m.nome_empresa);
      return { range: r.range, count: empresas.length, empresas };
    });

    // Build map of most recent contract date per mentorado
    const vigContrats = (contratos || []) as any[];
    const latestContDate = new Map<string, Date>();
    vigContrats.forEach((c: any) => {
      const d = new Date(c.data_compra);
      const existing = latestContDate.get(c.mentorado_id);
      if (!existing || d > existing) latestContDate.set(c.mentorado_id, d);
    });
    const getVigenciaDate = (m: any) => latestContDate.get(m.id) || new Date(m.data_compra);
    const getVigenciaDias = (m: any) => {
      const d = getVigenciaDate(m);
      const fim = new Date(d.getTime() + 365*24*60*60*1000);
      return Math.ceil((fim.getTime() - now.getTime()) / (1000*60*60*24));
    };

    // Vigência ranges
    const vigenciaRanges = [
      { range: 'Expirado', filter: (m: any) => getVigenciaDias(m) <= 0 },
      { range: '≤30 dias', filter: (m: any) => { const dias = getVigenciaDias(m); return dias > 0 && dias <= 30; } },
      { range: '31-90 dias', filter: (m: any) => { const dias = getVigenciaDias(m); return dias > 30 && dias <= 90; } },
      { range: '91-180 dias', filter: (m: any) => { const dias = getVigenciaDias(m); return dias > 90 && dias <= 180; } },
      { range: '180+ dias', filter: (m: any) => getVigenciaDias(m) > 180 },
    ];
    const vigenciaData = vigenciaRanges.map(r => {
      const empresas = ativosArr.filter(r.filter).map(m => m.nome_empresa);
      return { range: r.range, count: empresas.length, empresas };
    });

    setVisao360({ mentor: mentorData, consultor: consultorData, engajamento: engajamentoData, vigencia: vigenciaData });

    // =================== RENOVAÇÃO ===================
    const renovacaoRanges = [
      { label: '1 Semana', minDias: 0, maxDias: 7, color: 'destructive' },
      { label: '2 Semanas', minDias: 8, maxDias: 14, color: 'destructive' },
      { label: '1 Mês', minDias: 15, maxDias: 30, color: 'warning' },
      { label: '2 Meses', minDias: 31, maxDias: 60, color: 'warning' },
      { label: '3 Meses', minDias: 61, maxDias: 90, color: 'accent' },
    ];
    const renovacaoData = renovacaoRanges.map(range => {
      const empresas: { nome_empresa: string; id: string; produto: string; dias_restantes: number; engajamento: number | null; data_vencimento: string }[] = [];
      ativosArr.forEach(m => {
        // Check each contract for this mentorado
        const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === m.id);
        if (contrM.length === 0) {
          // No contracts - skip, can't determine expiry
        } else {
          contrM.forEach((c: any) => {
            const fim = new Date(new Date(c.data_compra).getTime() + 365*24*60*60*1000);
            const diasRestantes = Math.ceil((fim.getTime() - now.getTime()) / (1000*60*60*24));
            if (diasRestantes >= range.minDias && diasRestantes <= range.maxDias) {
              const eng = trIntsByMentorado.get(m.id) ?? null;
              empresas.push({ nome_empresa: m.nome_empresa, id: m.id, produto: c.produto_comprado, dias_restantes: diasRestantes, engajamento: eng, data_vencimento: format(fim, 'dd/MM/yyyy') });
            }
          });
        }
      });
      empresas.sort((a, b) => a.dias_restantes - b.dias_restantes);
      return { label: range.label, color: range.color, empresas };
    });
    setRenovacaoStats({ ranges: renovacaoData });

    const allContratos = (contratos || []) as any[];
    
    // Check which mentorados have ALL contracts signed (for KPI counts)
    const mentoradosTodosAssinados = new Set<string>();
    const mentoradosComAlgumContrato = new Set<string>();
    allContratos.forEach((c: any) => { mentoradosComAlgumContrato.add(c.mentorado_id); });
    ativosArr.forEach(m => {
      const contrM = allContratos.filter((c: any) => c.mentorado_id === m.id);
      if (contrM.length > 0 && contrM.every((c: any) => c.zapsign_status === 'signed' || !!c.link_contrato_assinado)) {
        mentoradosTodosAssinados.add(m.id);
      }
    });
    const ativosIds = ativosArr.map(m => m.id);
    const comContrato = ativosIds.filter(id => mentoradosTodosAssinados.has(id)).length;
    const semContrato = ativosIds.length - comContrato;

    // List companies that have at least one unsigned contract (even if another is signed)
    const empresasSemContrato: { nome_empresa: string; data_compra: string; dias: number; produto?: string }[] = [];
    ativosArr.forEach(m => {
      const contrM = allContratos.filter((c: any) => c.mentorado_id === m.id);
      if (contrM.length === 0) {
        // No contracts at all - skip
      } else {
        // Show each unsigned contract
        contrM.filter((c: any) => c.zapsign_status !== 'signed' && !c.link_contrato_assinado).forEach((c: any) => {
          empresasSemContrato.push({ nome_empresa: m.nome_empresa, data_compra: c.data_compra, dias: differenceInDays(now, new Date(c.data_compra)), produto: c.produto_comprado });
        });
      }
    });
    empresasSemContrato.sort((a, b) => b.dias - a.dias);

    const rangeBuckets: Record<string, number> = { 'Até 7 dias': 0, '8-14 dias': 0, '15-30 dias': 0, '31-60 dias': 0, '60+ dias': 0 };
    empresasSemContrato.forEach(e => {
      if (e.dias <= 7) rangeBuckets['Até 7 dias']++;
      else if (e.dias <= 14) rangeBuckets['8-14 dias']++;
      else if (e.dias <= 30) rangeBuckets['15-30 dias']++;
      else if (e.dias <= 60) rangeBuckets['31-60 dias']++;
      else rangeBuckets['60+ dias']++;
    });

    // ZapSign status breakdown
    const ZAPSIGN_STATUS_LABELS: Record<string, string> = {
      signed: 'Assinado', pending: 'Pendente', refused: 'Recusado',
      expired: 'Expirado', canceled: 'Cancelado', link_opened: 'Link Aberto',
    };
    const zapStatusMap: Record<string, number> = {};
    let comZapSign = 0, semZapSign = 0;
    allContratos.forEach((c: any) => {
      if (c.zapsign_doc_token) {
        comZapSign++;
        const st = c.zapsign_status || 'pending';
        const label = ZAPSIGN_STATUS_LABELS[st] || st;
        zapStatusMap[label] = (zapStatusMap[label] || 0) + 1;
      } else {
        semZapSign++;
      }
    });
    const porZapSignStatus = Object.entries(zapStatusMap).map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count);

    // Contratos por produto
    const produtoContratoMap: Record<string, { assinados: number; pendentes: number }> = {};
    allContratos.forEach((c: any) => {
      const prod = c.produto_comprado || 'Não informado';
      if (!produtoContratoMap[prod]) produtoContratoMap[prod] = { assinados: 0, pendentes: 0 };
      if (c.zapsign_status === 'signed' || !!c.link_contrato_assinado) {
        produtoContratoMap[prod].assinados++;
      } else {
        produtoContratoMap[prod].pendentes++;
      }
    });
    const contratoPorProduto = Object.entries(produtoContratoMap).map(([produto, v]) => ({ produto, ...v })).sort((a, b) => (b.assinados + b.pendentes) - (a.assinados + a.pendentes));

    setContratoStats({
      comContrato, semContrato,
      atrasados: Object.entries(rangeBuckets).map(([range, count]) => ({ range, count })),
      empresasSemContrato,
      porZapSignStatus,
      totalContratos: allContratos.length,
      comZapSign, semZapSign,
      porProduto: contratoPorProduto,
    });

    // =================== VENDAS ===================
    const vendasPorVendedor: Record<string, { quantidade: number; valor: number }> = {};
    const vendasPorProduto: Record<string, { quantidade: number; valor: number }> = {};
    const vendasPorMes: Record<string, { quantidade: number; valor: number }> = {};
    const vendasPorDia: Record<string, { quantidade: number; valor: number }> = {};
    const vendasPorMesProduto: Record<string, Record<string, number>> = {};
    const produtosSet = new Set<string>();
    let totalValorVendas = 0;
    const vendasDetalhadas: { mentorado_id: string; nome_empresa: string; data_compra: string; produto: string; vendedor: string; forma_pagamento: string; valor: number; zapsign_status: string | null }[] = [];

    // Build vendas from contratos instead of mentorados
    ((contratos || []) as any[]).forEach((c: any) => {
      const m = mentoradoMap.get(c.mentorado_id);
      if (!m) return;
      const vendedor = c.nome_vendedor || 'Não informado';
      const produto = c.produto_comprado || 'Não informado';
      const valor = Number(c.valor_pago) || 0;
      const mesKey = format(parseISO(c.data_compra), 'yyyy-MM');

      totalValorVendas += valor;
      produtosSet.add(produto);
      vendasDetalhadas.push({
        mentorado_id: c.mentorado_id,
        nome_empresa: m.nome_empresa,
        data_compra: c.data_compra,
        produto,
        vendedor,
        forma_pagamento: c.forma_pagamento || 'Não informado',
        valor,
        zapsign_status: c.zapsign_status || null,
      });

      if (!vendasPorVendedor[vendedor]) vendasPorVendedor[vendedor] = { quantidade: 0, valor: 0 };
      vendasPorVendedor[vendedor].quantidade++;
      vendasPorVendedor[vendedor].valor += valor;

      if (!vendasPorProduto[produto]) vendasPorProduto[produto] = { quantidade: 0, valor: 0 };
      vendasPorProduto[produto].quantidade++;
      vendasPorProduto[produto].valor += valor;

      if (!vendasPorMes[mesKey]) vendasPorMes[mesKey] = { quantidade: 0, valor: 0 };
      vendasPorMes[mesKey].quantidade++;
      vendasPorMes[mesKey].valor += valor;

      const diaKey = c.data_compra;
      if (!vendasPorDia[diaKey]) vendasPorDia[diaKey] = { quantidade: 0, valor: 0 };
      vendasPorDia[diaKey].quantidade++;
      vendasPorDia[diaKey].valor += valor;

      if (!vendasPorMesProduto[mesKey]) vendasPorMesProduto[mesKey] = {};
      vendasPorMesProduto[mesKey][produto] = (vendasPorMesProduto[mesKey][produto] || 0) + 1;
    });

    const sortedVendasMeses = Object.keys(vendasPorMes).sort();
    const sortedVendasDias = Object.keys(vendasPorDia).sort();
    const produtosKeys = Array.from(produtosSet);

    setVendasStats({
      porVendedor: Object.entries(vendasPorVendedor).map(([vendedor, v]) => ({ vendedor, ...v })).sort((a, b) => b.valor - a.valor),
      porProduto: Object.entries(vendasPorProduto).map(([produto, v]) => ({ produto, ...v })).sort((a, b) => b.valor - a.valor),
      porMes: sortedVendasMeses.map(key => ({
        mes: format(parseISO(key + '-01'), 'MMM/yy', { locale: ptBR }),
        ...vendasPorMes[key],
      })),
      porDia: sortedVendasDias.map(key => ({
        dia: format(parseISO(key), 'dd/MM', { locale: ptBR }),
        ...vendasPorDia[key],
      })),
      porMesProduto: sortedVendasMeses.map(key => ({
        mes: format(parseISO(key + '-01'), 'MMM/yy', { locale: ptBR }),
        ...vendasPorMesProduto[key],
      })),
      totalVendas: vendasDetalhadas.length,
      totalValor: totalValorVendas,
      ticketMedio: vendasDetalhadas.length > 0 ? totalValorVendas / vendasDetalhadas.length : 0,
      produtosKeys,
      detalhadas: vendasDetalhadas,
    });

    // =================== TRACIONADORES ===================
    const allTracionador = (tracionadorInts || []) as any[];
    const latestNivelMap = new Map<string, number>();
    const mentoradosComInteracao = new Set<string>();
    allTracionador.forEach((t: any) => {
      mentoradosComInteracao.add(t.mentorado_id);
      if (!latestNivelMap.has(t.mentorado_id)) latestNivelMap.set(t.mentorado_id, t.engajamento_nivel ?? 0);
    });
    const trEngajados = ativosIds.filter(id => (latestNivelMap.get(id) ?? 0) >= 5).length;
    const comInteracao = ativosIds.filter(id => mentoradosComInteracao.has(id)).length;
    const temasMapTr: Record<string, number> = {};
    allTracionador.forEach((t: any) => { temasMapTr[t.tema] = (temasMapTr[t.tema] || 0) + 1; });
    const temasTop = Object.entries(temasMapTr).map(([tema, count]) => ({ tema, count })).sort((a, b) => b.count - a.count).slice(0, 8);
    const acionouMentorado = allTracionador.filter((t: any) => t.tipo === 'acionou').length;
    const acionadoTracionador = allTracionador.filter((t: any) => t.tipo === 'foi_acionado').length;
    const outrosTipos = allTracionador.length - acionouMentorado - acionadoTracionador;
    setTracionadorStats({ engajados: trEngajados, naoEngajados: ativosIds.length - trEngajados, totalInteracoes: allTracionador.length, temasTop, comInteracao, semInteracao: ativosIds.length - comInteracao, acionouMentorado, acionadoTracionador, outrosTipos });

    // Mentorados "soltos"
    const ultimaInteracaoMap = new Map<string, string>();
    allTracionador.forEach((t: any) => { if (!ultimaInteracaoMap.has(t.mentorado_id)) ultimaInteracaoMap.set(t.mentorado_id, t.data_interacao); });
    const soltosRanges = [
      { label: '1 semana', minDias: 7, maxDias: 13 },
      { label: '2 semanas', minDias: 14, maxDias: 20 },
      { label: '3 semanas', minDias: 21, maxDias: 29 },
      { label: '1 mês', minDias: 30, maxDias: 59 },
      { label: '2+ meses', minDias: 60, maxDias: Infinity },
    ];
    setMentoradosSoltos(soltosRanges.map(range => {
      const empresas: { nome_empresa: string; dias: number }[] = [];
      ativosIds.forEach(id => {
        const ultima = ultimaInteracaoMap.get(id);
        const contrM = ((contratos || []) as any[]).filter((c: any) => c.mentorado_id === id);
        const dataRef = contrM.length > 0 ? contrM[0].data_compra : null;
        const dias = ultima ? differenceInDays(now, new Date(ultima)) : (dataRef ? differenceInDays(now, new Date(dataRef)) : 999);
        if (dias >= range.minDias && dias <= range.maxDias) empresas.push({ nome_empresa: mentoradoMap.get(id)?.nome_empresa || 'Desconhecido', dias });
      });
      return { range: range.label, empresas: empresas.sort((a, b) => b.dias - a.dias) };
    }));

    // Brindes cobertura
    const sociosComAniversario = allSocios.filter(s => s.data_aniversario);
    const socioIds = sociosComAniversario.map(s => s.id);
    const regsMap = new Map(regs.map((r: any) => [r.socio_id || r.id, r]));
    const comBrinde = socioIds.filter(sid => { const reg = regsMap.get(sid); return reg && reg.brinde_enviado; }).length;
    setBrindeCobertura({ comBrinde, semBrinde: socioIds.length - comBrinde });

    // Bonus
    const { data: bonusData } = await supabase.from('contrato_bonus').select('*');
    const allBonusList = (bonusData || []).map((b: any) => {
      const m = mentoradoMap.get(b.mentorado_id);
      const ct = (contratos || []).find((c: any) => c.mentorado_id === b.mentorado_id);
      return { ...b, nome_empresa: m?.nome_empresa || '—', produto: ct?.produto_comprado || '—' };
    });
    setAllBonuses(allBonusList);

    setLoading(false);
  }, [user]);

  // useEffect(() => { if (user) loadData(); }, [user, loadData]);
  // useEffect(() => {
  //   const handleFocus = () => loadData();
  //   window.addEventListener('focus', handleFocus);
  //   return () => window.removeEventListener('focus', handleFocus);
  // }, [loadData]);

  const cards = [
    { title: 'Total Mentorados', value: stats.total, icon: Users, color: 'text-primary', link: '/mentorados' },
    { title: 'Ativos', value: stats.ativos, icon: UserCheck, color: 'text-success', link: '/mentorados' },
    { title: 'Em Onboarding', value: stats.emOnboarding, icon: ClipboardList, color: 'text-warning', link: '/onboarding' },
    { title: 'Inativos', value: stats.inativos, icon: UserX, color: 'text-destructive', link: '/mentorados' },
  ];

  if (loading) {
    return (
      <PageWrapper>
        <Section chamfered>
          <SectionInner className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </SectionInner>
        </Section>
      </PageWrapper>
    );
  }

  const maxWordCount = brindeStats.wordCloud.length > 0 ? brindeStats.wordCloud[0].count : 1;
  const totalSoltos = mentoradosSoltos.reduce((sum, r) => sum + r.empresas.length, 0);
  const totalSemPrimeiroDiag = diagExtra.semPrimeiroDiag.reduce((sum, r) => sum + r.empresas.length, 0);
  const totalSemDiagRecente = diagExtra.semDiagRecente.reduce((sum, r) => sum + r.empresas.length, 0);

  return (
    <PageWrapper className="animate-fade-in">
      <Section chamfered>
        <SectionInner className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Visão geral dos seus mentorados</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.title} to={card.link}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold tabular-nums">{card.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="cadastro" className="w-full">
        <div className="overflow-x-auto pb-2">
          <TabsList className="flex h-auto min-w-max flex-nowrap justify-start gap-2 rounded-base border border-white bg-white/70 p-2">
            <TabsTrigger className="min-h-10 rounded-base px-4" value="visao360">Visão 360</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="cadastro">Cadastro</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="vendas">Vendas</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="contratos">Contratos</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="bonus">Bônus</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="renovacao">Renovação</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="onboarding">Onboarding</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="diagnostico">Diagnóstico</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="tracionadores">Tracionadores</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="aniversariantes">Aniversariantes</TabsTrigger>
          </TabsList>
        </div>

        {/* =================== ABA: VISÃO 360 =================== */}
        <TabsContent value="visao360" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Mentor */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  Status Mentor (Meta de Diagnósticos)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {visao360.mentor.filter(r => r.count > 0).map(r => (
                    <Collapsible key={r.range}>
                      <CollapsibleTrigger className="w-full">
                        <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                          <span className="text-sm">{r.range}</span>
                          <Badge variant={r.range === 'Meta atingida' ? 'default' : r.range.includes('75') ? 'secondary' : 'destructive'}>{r.count}</Badge>
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="pl-4 pb-2 space-y-1">
                          {r.empresas.map((e, i) => <div key={i} className="text-xs text-muted-foreground">• {e}</div>)}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                  {visao360.mentor.every(r => r.count === 0) && <p className="text-sm text-muted-foreground">Sem dados</p>}
                </div>
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={visao360.mentor.filter(r => r.count > 0)} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="range" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Consultor */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-primary" />
                  Status Consultor (Recorrência 90 dias)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {visao360.consultor.filter(r => r.count > 0).map(r => (
                    <Collapsible key={r.range}>
                      <CollapsibleTrigger className="w-full">
                        <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                          <span className="text-sm">{r.range}</span>
                          <Badge variant={r.range.includes('Em dia') ? 'default' : r.range.includes('N/A') ? 'secondary' : 'destructive'}>{r.count}</Badge>
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="pl-4 pb-2 space-y-1">
                          {r.empresas.map((e, i) => <div key={i} className="text-xs text-muted-foreground">• {e}</div>)}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                  {visao360.consultor.every(r => r.count === 0) && <p className="text-sm text-muted-foreground">Sem dados</p>}
                </div>
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={visao360.consultor.filter(r => r.count > 0)} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="range" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Engajamento */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Nível de Engajamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {visao360.engajamento.filter(r => r.count > 0).map(r => (
                    <Collapsible key={r.range}>
                      <CollapsibleTrigger className="w-full">
                        <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                          <span className="text-sm">{r.range}</span>
                          <Badge variant={r.range.includes('Alto') || r.range.includes('Bom') ? 'default' : r.range.includes('Sem') ? 'secondary' : 'destructive'}>{r.count}</Badge>
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="pl-4 pb-2 space-y-1">
                          {r.empresas.map((e, i) => <div key={i} className="text-xs text-muted-foreground">• {e}</div>)}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                  {visao360.engajamento.every(r => r.count === 0) && <p className="text-sm text-muted-foreground">Sem dados</p>}
                </div>
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={visao360.engajamento.filter(r => r.count > 0)} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="range" width={100} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Vigência */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Tempo de Vigência
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {visao360.vigencia.filter(r => r.count > 0).map(r => (
                    <Collapsible key={r.range}>
                      <CollapsibleTrigger className="w-full">
                        <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                          <span className="text-sm">{r.range}</span>
                          <Badge variant={r.range.includes('180+') ? 'default' : r.range.includes('Expirado') ? 'destructive' : 'secondary'}>{r.count}</Badge>
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="pl-4 pb-2 space-y-1">
                          {r.empresas.map((e, i) => <div key={i} className="text-xs text-muted-foreground">• {e}</div>)}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                  {visao360.vigencia.every(r => r.count === 0) && <p className="text-sm text-muted-foreground">Sem dados</p>}
                </div>
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={visao360.vigencia.filter(r => r.count > 0)} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="range" width={100} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* =================== ABA: CADASTRO =================== */}
        <TabsContent value="cadastro" className="space-y-6 mt-6">
          {/* KPIs de cadastro */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Empresas Ativas</CardTitle>
                <Building2 className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{stats.ativos}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Sócios</CardTitle>
                <UsersRound className="h-4 w-4 text-accent-foreground" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{cadastroStats.totalSocios}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Média Sócios/Empresa</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{cadastroStats.mediaSociosPorEmpresa}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Tomadores de Decisão</CardTitle>
                <UserCheck className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{cadastroStats.tomadoresDecisao}</div></CardContent>
            </Card>
          </div>

          {/* Produtos + Faturamento */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Mentorados por Produto
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porProduto.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.porProduto.length * 48)}>
                    <BarChart data={cadastroStats.porProduto} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="produto" width={120} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Mentorados" radius={[0, 4, 4, 0]} barSize={24}>
                          {cadastroStats.porProduto.map((entry) => (
                            <Cell key={entry.produto} fill={productColor(entry.produto)} />
                          ))}
                        </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Faixa de Faturamento Anual
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.faixaFaturamento.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart margin={{ top: 20, right: 16, bottom: 8, left: 16 }}>
                      <Pie data={cadastroStats.faixaFaturamento} dataKey="count" nameKey="faixa" cx="50%" cy="48%" outerRadius={82} innerRadius={46} paddingAngle={2} label={({ count }) => count > 0 ? `${count}` : ''}>
                        {cadastroStats.faixaFaturamento.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend content={renderPieLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Segmento + Forma de Pagamento */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  Mentorados por Segmento
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porSegmento.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.porSegmento.length * 36)}>
                    <BarChart data={cadastroStats.porSegmento} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="segmento" width={160} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Empresas" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-primary" />
                  Forma de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porFormaPagamento.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart margin={{ top: 20, right: 16, bottom: 8, left: 16 }}>
                      <Pie data={cadastroStats.porFormaPagamento} dataKey="count" nameKey="forma" cx="50%" cy="52%" outerRadius={86} innerRadius={50} paddingAngle={2} label={({ count }) => count > 0 ? `${count}` : ''}>
                        {cadastroStats.porFormaPagamento.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend content={renderPieLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Origem + Vendedor */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Origem do Mentorado
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porOrigem.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.porOrigem.length * 40)}>
                    <BarChart data={cadastroStats.porOrigem} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="origem" width={160} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Mentorados" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} barSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Mentorados por Vendedor
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porVendedor.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.porVendedor.length * 40)}>
                    <BarChart data={cadastroStats.porVendedor} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="vendedor" width={140} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Mentorados" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tamanho empresa + Timeline de entrada */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Tamanho da Empresa (Colaboradores)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.faixaColaboradores.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.faixaColaboradores.length * 48)}>
                    <BarChart data={cadastroStats.faixaColaboradores} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="faixa" width={110} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Empresas" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  Entrada de Mentorados por Mês
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.entradaPorMes.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={cadastroStats.entradaPorMes} margin={{ top: 20, left: 10, right: 20, bottom: 8 }}>
                      <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" name="Novos" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Relação + Cargo dos Sócios */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <UsersRound className="h-4 w-4 text-primary" />
                  Sócios por Relação
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porRelacao.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={cadastroStats.porRelacao} dataKey="count" nameKey="relacao" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2} label={({ count }) => count > 0 ? `${count}` : ''}>
                        {cadastroStats.porRelacao.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend content={renderPieLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Sócios por Cargo
                </CardTitle>
              </CardHeader>
              <CardContent>
                {cadastroStats.porCargo.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.porCargo.length * 40)}>
                    <BarChart data={cadastroStats.porCargo} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="cargo" width={120} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Sócios" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Empresas vs Sócios */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <UsersRound className="h-4 w-4 text-primary" />
                Empresas vs Quantidade de Sócios
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cadastroStats.empresasVsSocios.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
              ) : (
                <ResponsiveContainer width="100%" height={Math.max(200, cadastroStats.empresasVsSocios.length * 36)}>
                  <BarChart data={cadastroStats.empresasVsSocios} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="empresa" width={150} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="socios" name="Sócios" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* =================== ABA: VENDAS =================== */}
        <TabsContent value="vendas" className="space-y-6 mt-6">
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Vendas</CardTitle>
                <TrendingUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{vendasStats.totalVendas}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">R$ {vendasStats.totalValor.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Ticket Médio</CardTitle>
                <DollarSign className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">R$ {vendasStats.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Produtos Vendidos</CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{vendasStats.produtosKeys.length}</div></CardContent>
            </Card>
          </div>

          {/* Vendas por Vendedor + Vendas por Produto */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Vendas por Vendedor</CardTitle></CardHeader>
              <CardContent>
                {vendasStats.porVendedor.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendasStats.porVendedor} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="vendedor" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(value: number, name: string) => [name === 'valor' ? `R$ ${value.toLocaleString('pt-BR')}` : value, name === 'valor' ? 'Valor' : 'Quantidade']} />
                      <Bar dataKey="quantidade" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Quantidade" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Briefcase className="h-4 w-4" /> Vendas por Produto</CardTitle></CardHeader>
              <CardContent>
                {vendasStats.porProduto.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendasStats.porProduto} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="produto" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(value: number, name: string) => [name === 'valor' ? `R$ ${value.toLocaleString('pt-BR')}` : value, name === 'valor' ? 'Valor' : 'Quantidade']} />
                      <Bar dataKey="quantidade" radius={[0, 4, 4, 0]} name="Quantidade">
                          {vendasStats.porProduto.map((entry) => (
                            <Cell key={entry.produto} fill={productColor(entry.produto)} />
                          ))}
                        </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
              </CardContent>
            </Card>
          </div>

          {/* Valor por Vendedor + Valor por Produto */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><DollarSign className="h-4 w-4" /> Receita por Vendedor</CardTitle></CardHeader>
              <CardContent>
                {vendasStats.porVendedor.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendasStats.porVendedor} layout="vertical">
                      <XAxis type="number" tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                      <YAxis type="category" dataKey="vendedor" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Valor']} />
                      <Bar dataKey="valor" fill="hsl(var(--success))" radius={[0, 4, 4, 0]} name="Valor" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><DollarSign className="h-4 w-4" /> Receita por Produto</CardTitle></CardHeader>
              <CardContent>
                {vendasStats.porProduto.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendasStats.porProduto} layout="vertical">
                      <XAxis type="number" tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                      <YAxis type="category" dataKey="produto" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Valor']} />
                      <Bar dataKey="valor" radius={[0, 4, 4, 0]} name="Valor">
                          {vendasStats.porProduto.map((entry) => (
                            <Cell key={entry.produto} fill={productColor(entry.produto)} />
                          ))}
                        </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
              </CardContent>
            </Card>
          </div>

          {/* Vendas por Mês - Quantidade e Valor */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Calendar className="h-4 w-4" /> Vendas por Mês (Quantidade)</CardTitle></CardHeader>
              <CardContent>
                {vendasStats.porMes.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={vendasStats.porMes}>
                      <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="quantidade" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Quantidade" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Calendar className="h-4 w-4" /> Vendas por Mês (Valor)</CardTitle></CardHeader>
              <CardContent>
                {vendasStats.porMes.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={vendasStats.porMes}>
                      <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR')}`, 'Valor']} />
                      <Line type="monotone" dataKey="valor" stroke="hsl(var(--success))" strokeWidth={2} dot={{ r: 4 }} name="Valor" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
              </CardContent>
            </Card>
          </div>

          {/* Vendas por Dia */}
          <Card>
            <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Calendar className="h-4 w-4" /> Vendas por Dia</CardTitle></CardHeader>
            <CardContent>
              {vendasStats.porDia.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={vendasStats.porDia}>
                    <XAxis dataKey="dia" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value: number, name: string) => {
                      if (name === 'Valor') return [`R$ ${value.toLocaleString('pt-BR')}`, 'Valor'];
                      return [value, 'Quantidade'];
                    }} />
                    <Bar yAxisId="left" dataKey="quantidade" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Quantidade" />
                    <Line yAxisId="right" type="monotone" dataKey="valor" stroke="hsl(var(--success))" strokeWidth={2} dot={{ r: 3 }} name="Valor" />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
            </CardContent>
          </Card>

          {/* Vendas por Mês x Produto */}
          <Card>
            <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Vendas por Mês x Produto</CardTitle></CardHeader>
            <CardContent>
              {vendasStats.porMesProduto.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={vendasStats.porMesProduto}>
                    <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {vendasStats.produtosKeys.map((produto) => (
                      <Bar key={produto} dataKey={produto} stackId="a" fill={productColor(produto)} name={produto} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>}
            </CardContent>
          </Card>

          {/* Tabela detalhada por vendedor */}
          <Card>
            <CardHeader><CardTitle className="text-base font-semibold flex items-center gap-2"><Users className="h-4 w-4" /> Detalhamento por Vendedor</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">Vendedor</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">Qtd. Vendas</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">Valor Total</th>
                      <th className="text-right py-2 px-3 font-medium text-muted-foreground">Ticket Médio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendasStats.porVendedor.map(v => (
                      <tr key={v.vendedor} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-2 px-3 font-medium">{v.vendedor}</td>
                        <td className="py-2 px-3 text-right tabular-nums">{v.quantidade}</td>
                        <td className="py-2 px-3 text-right tabular-nums">R$ {v.valor.toLocaleString('pt-BR')}</td>
                        <td className="py-2 px-3 text-right tabular-nums">R$ {(v.quantidade > 0 ? v.valor / v.quantidade : 0).toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Tabela detalhada de Vendas - cada linha clicável para o mentorado */}
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Vendas Detalhadas
                  <Badge variant="secondary" className="ml-2 tabular-nums">{vendasStats.detalhadas.length}</Badge>
                </CardTitle>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar empresa..."
                      value={vendasFilter.search}
                      onChange={(e) => setVendasFilter(f => ({ ...f, search: e.target.value }))}
                      className="h-9 w-full pl-8 sm:w-56 bg-[hsl(var(--background-card))]"
                    />
                  </div>
                  <Select value={vendasFilter.vendedor} onValueChange={(v) => setVendasFilter(f => ({ ...f, vendedor: v }))}>
                    <SelectTrigger className="h-9 w-full sm:w-44 bg-[hsl(var(--background-card))]"><SelectValue placeholder="Vendedor" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos vendedores</SelectItem>
                      {vendasStats.porVendedor.map(v => (
                        <SelectItem key={v.vendedor} value={v.vendedor}>{v.vendedor}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={vendasFilter.produto} onValueChange={(v) => setVendasFilter(f => ({ ...f, produto: v }))}>
                    <SelectTrigger className="h-9 w-full sm:w-44 bg-[hsl(var(--background-card))]"><SelectValue placeholder="Produto" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos produtos</SelectItem>
                      {vendasStats.produtosKeys.map(p => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {(() => {
                const filtered = vendasStats.detalhadas.filter(v => {
                  if (vendasFilter.vendedor !== 'todos' && v.vendedor !== vendasFilter.vendedor) return false;
                  if (vendasFilter.produto !== 'todos' && v.produto !== vendasFilter.produto) return false;
                  if (vendasFilter.search && !v.nome_empresa.toLowerCase().includes(vendasFilter.search.toLowerCase())) return false;
                  return true;
                });
                const sorted = [...filtered].sort((a, b) => {
                  const dir = vendasSort.dir === 'asc' ? 1 : -1;
                  switch (vendasSort.key) {
                    case 'data': return (a.data_compra > b.data_compra ? 1 : -1) * dir;
                    case 'empresa': return a.nome_empresa.localeCompare(b.nome_empresa) * dir;
                    case 'valor': return (a.valor - b.valor) * dir;
                    case 'vendedor': return a.vendedor.localeCompare(b.vendedor) * dir;
                    case 'produto': return a.produto.localeCompare(b.produto) * dir;
                    default: return 0;
                  }
                });
                const totalFiltrado = sorted.reduce((s, v) => s + v.valor, 0);
                const toggleSort = (key: typeof vendasSort.key) =>
                  setVendasSort(s => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));
                const SortHeader = ({ k, label, align = 'left' }: { k: typeof vendasSort.key; label: string; align?: 'left' | 'right' }) => (
                  <th className={`py-2 px-3 font-medium text-muted-foreground ${align === 'right' ? 'text-right' : 'text-left'}`}>
                    <button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                      {label} <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  </th>
                );

                if (sorted.length === 0) {
                  return <div className="py-8 text-center text-sm text-muted-foreground">Nenhuma venda encontrada com os filtros atuais.</div>;
                }

                return (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <SortHeader k="data" label="Data" />
                          <SortHeader k="empresa" label="Empresa" />
                          <SortHeader k="produto" label="Produto" />
                          <SortHeader k="vendedor" label="Vendedor" />
                          <th className="py-2 px-3 font-medium text-muted-foreground text-left">Pagamento</th>
                          <th className="py-2 px-3 font-medium text-muted-foreground text-left">Status</th>
                          <SortHeader k="valor" label="Valor" align="right" />
                          <th className="py-2 px-3 font-medium text-muted-foreground text-right w-12">Ver</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sorted.map((v, idx) => (
                          <tr
                            key={`${v.mentorado_id}-${idx}`}
                            className="border-b border-border/50 hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => window.location.assign(`/mentorados/${v.mentorado_id}`)}
                          >
                            <td className="py-2 px-3 tabular-nums whitespace-nowrap">{format(parseISO(v.data_compra), 'dd/MM/yyyy')}</td>
                            <td className="py-2 px-3 font-medium">{v.nome_empresa}</td>
                            <td className="py-2 px-3"><Badge variant="outline" className="font-normal">{v.produto}</Badge></td>
                            <td className="py-2 px-3 text-muted-foreground">{v.vendedor}</td>
                            <td className="py-2 px-3 text-muted-foreground">{v.forma_pagamento}</td>
                            <td className="py-2 px-3">
                              {v.zapsign_status === 'signed' ? (
                                <Badge className="bg-success/15 text-success hover:bg-success/20 border-success/30 font-normal">Assinado</Badge>
                              ) : v.zapsign_status ? (
                                <Badge variant="outline" className="font-normal">{v.zapsign_status}</Badge>
                              ) : (
                                <Badge variant="outline" className="font-normal text-muted-foreground">—</Badge>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right tabular-nums font-medium">R$ {v.valor.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</td>
                            <td className="py-2 px-3 text-right">
                              <Link
                                to={`/mentorados/${v.mentorado_id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center justify-center text-muted-foreground hover:text-primary"
                                aria-label="Abrir mentorado"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 font-semibold">
                          <td className="py-2 px-3" colSpan={6}>Total filtrado ({sorted.length})</td>
                          <td className="py-2 px-3 text-right tabular-nums">R$ {totalFiltrado.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        {/* =================== ABA: CONTRATOS =================== */}
        <TabsContent value="contratos" className="space-y-6 mt-6">
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Contratos</CardTitle>
                <FileText className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{contratoStats.totalContratos}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Vinculados ao ZapSign</CardTitle>
                <Zap className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{contratoStats.comZapSign}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Mentorados c/ Contrato</CardTitle>
                <FileCheck className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{contratoStats.comContrato}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Mentorados s/ Contrato</CardTitle>
                <FileX className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent><div className="text-2xl font-bold tabular-nums">{contratoStats.semContrato}</div></CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* ZapSign Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-warning" />
                  Status ZapSign
                </CardTitle>
              </CardHeader>
              <CardContent>
                {contratoStats.porZapSignStatus.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Nenhum contrato vinculado ao ZapSign</p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={contratoStats.porZapSignStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2} label={({ count }) => count > 0 ? `${count}` : ''}>
                        {contratoStats.porZapSignStatus.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend content={renderPieLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Contratos Assinados vs Pendentes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Assinatura de Contratos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Mentorados ativos</span>
                  <span className="text-2xl font-bold tabular-nums">{contratoStats.comContrato + contratoStats.semContrato}</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><FileCheck className="h-4 w-4 text-success" /> Com contrato assinado</span>
                    <span className="font-semibold tabular-nums">{contratoStats.comContrato}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5">
                    <div className="bg-success h-2.5 rounded-full transition-all duration-500" style={{ width: `${contratoStats.comContrato + contratoStats.semContrato > 0 ? (contratoStats.comContrato / (contratoStats.comContrato + contratoStats.semContrato)) * 100 : 0}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><FileX className="h-4 w-4 text-destructive" /> Sem contrato assinado</span>
                    <span className="font-semibold tabular-nums">{contratoStats.semContrato}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contratos por Produto */}
          {contratoStats.porProduto.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Contratos por Produto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={Math.max(200, contratoStats.porProduto.length * 48)}>
                  <BarChart data={contratoStats.porProduto} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="produto" width={140} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="assinados" name="Assinados" fill="hsl(var(--success))" stackId="a" radius={[0, 0, 0, 0]} barSize={22} />
                    <Bar dataKey="pendentes" name="Pendentes" fill="hsl(var(--warning))" stackId="a" radius={[0, 4, 4, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Tempo sem contrato */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  Tempo sem Contrato Assinado
                </CardTitle>
              </CardHeader>
              <CardContent>
                {contratoStats.atrasados.every(a => a.count === 0) ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Todos os mentorados possuem contrato assinado</p>
                ) : (
                  <div className="space-y-3">
                    {contratoStats.atrasados.map(a => (
                      <div key={a.range} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{a.range}</span>
                        <span className={`font-semibold tabular-nums ${a.range === '60+ dias' ? 'text-destructive' : a.range === '31-60 dias' ? 'text-warning' : ''}`}>{a.count} {a.count === 1 ? 'empresa' : 'empresas'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Detalhamento empresas sem contrato */}
            {contratoStats.empresasSemContrato.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <FileX className="h-4 w-4 text-destructive" />
                    Empresas sem Contrato Assinado
                  </CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="space-y-2 max-h-80 overflow-y-auto">
                     {contratoStats.empresasSemContrato.map((e, i) => (
                       <div key={`${e.nome_empresa}-${i}`} className="flex items-center justify-between text-sm">
                         <span className="truncate mr-2">
                           {e.nome_empresa}
                           {e.produto && <span className="text-xs text-muted-foreground ml-1">({e.produto})</span>}
                         </span>
                         <span className={`text-xs shrink-0 ${e.dias > 60 ? 'text-destructive' : e.dias > 30 ? 'text-warning' : 'text-muted-foreground'}`}>{e.dias} dias</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* =================== ABA: ONBOARDING =================== */}
        <TabsContent value="onboarding" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Onboarding por Status</CardTitle>
              </CardHeader>
              <CardContent>
                {onboardingByStatus.every(s => s.value === 0) ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados de onboarding</p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={onboardingByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2} label={({ value }) => value > 0 ? `${value}` : ''}>
                        {onboardingByStatus.map((_, index) => (
                          <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend content={renderPieLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Atividades de Onboarding</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total de atividades</span>
                  <span className="text-2xl font-bold tabular-nums">{atividadesStats.concluidas + atividadesStats.pendentes}</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Concluídas</span>
                    <span className="font-semibold tabular-nums">{atividadesStats.concluidas}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5">
                    <div className="bg-success h-2.5 rounded-full transition-all duration-500" style={{ width: `${atividadesStats.concluidas + atividadesStats.pendentes > 0 ? (atividadesStats.concluidas / (atividadesStats.concluidas + atividadesStats.pendentes)) * 100 : 0}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><Circle className="h-4 w-4 text-muted-foreground" /> Pendentes</span>
                    <span className="font-semibold tabular-nums">{atividadesStats.pendentes}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {onboardingByProduto.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Em Onboarding por Produto</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={Math.max(200, onboardingByProduto.length * 48)}>
                  <BarChart data={onboardingByProduto} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis type="category" dataKey="produto" width={100} tick={{ fontSize: 13 }} />
                    <Tooltip />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Kanban Onboarding */}
          {onboardingKanban.some(k => k.empresas.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-primary" />
                  Kanban — Empresas em Onboarding
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 lg:grid-cols-3">
                  {onboardingKanban.map(col => (
                    <div key={col.status} className="rounded-lg border bg-muted/30 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold">{col.label}</h3>
                        <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">{col.empresas.length}</span>
                      </div>
                      {col.empresas.length === 0 ? (
                        <p className="text-xs text-muted-foreground text-center py-4">Nenhuma empresa nesta fase</p>
                      ) : (
                        <div className="space-y-2">
                          {col.empresas.map((e, i) => (
                            <Link key={i} to={`/mentorados/${e.mentorado_id}`} className="block">
                              <div className="rounded-md border bg-card p-3 hover:shadow-sm transition-shadow cursor-pointer">
                                <p className="text-sm font-medium truncate">{e.nome_empresa}</p>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <div className="flex-1 bg-muted rounded-full h-1.5">
                                    <div className="bg-primary h-1.5 rounded-full transition-all duration-500" style={{ width: `${e.total > 0 ? (e.concluidas / e.total) * 100 : 0}%` }} />
                                  </div>
                                  <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">{e.concluidas}/{e.total}</span>
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* =================== ABA: DIAGNÓSTICO =================== */}
        <TabsContent value="diagnostico" className="space-y-6 mt-6">
          {/* Meta de Diagnósticos por Produto */}
          {(diagMetas.pam.total > 0 || diagMetas.advisor.total > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  Meta de Diagnósticos com Mentor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 lg:grid-cols-2">
                  {diagMetas.pam.total > 0 && (
                    <div className="rounded-lg border p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-bold">PAM</Badge>
                          <span className="text-xs text-muted-foreground">Meta: 3 diagnósticos</span>
                        </div>
                        <span className="text-lg font-bold tabular-nums">{diagMetas.pam.atingidos}/{diagMetas.pam.total}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
                        <div className={`h-full rounded-full transition-all ${diagMetas.pam.atingidos === diagMetas.pam.total ? 'bg-success' : 'bg-warning'}`}
                          style={{ width: `${(diagMetas.pam.atingidos / diagMetas.pam.total) * 100}%` }} />
                      </div>
                      {diagMetas.pam.pendentes.length > 0 && (
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          <p className="text-xs font-medium text-muted-foreground mb-1">Pendentes:</p>
                          {diagMetas.pam.pendentes.map(m => (
                            <Link key={m.id} to={`/mentorados/${m.id}`} className="flex justify-between text-xs text-primary hover:underline">
                              <span className="truncate">{m.nome_empresa}</span>
                              <span className="text-muted-foreground ml-1 shrink-0 tabular-nums">{m.brenoCount}/3</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {diagMetas.advisor.total > 0 && (
                    <div className="rounded-lg border p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-bold">ADVISOR</Badge>
                          <span className="text-xs text-muted-foreground">Meta: 12 diagnósticos</span>
                        </div>
                        <span className="text-lg font-bold tabular-nums">{diagMetas.advisor.atingidos}/{diagMetas.advisor.total}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
                        <div className={`h-full rounded-full transition-all ${diagMetas.advisor.atingidos === diagMetas.advisor.total ? 'bg-success' : 'bg-warning'}`}
                          style={{ width: `${(diagMetas.advisor.atingidos / diagMetas.advisor.total) * 100}%` }} />
                      </div>
                      {diagMetas.advisor.pendentes.length > 0 && (
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          <p className="text-xs font-medium text-muted-foreground mb-1">Pendentes:</p>
                          {diagMetas.advisor.pendentes.map(m => (
                            <Link key={m.id} to={`/mentorados/${m.id}`} className="flex justify-between text-xs text-primary hover:underline">
                              <span className="truncate">{m.nome_empresa}</span>
                              <span className="text-muted-foreground ml-1 shrink-0 tabular-nums">{m.brenoCount}/12</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Meta de Diagnósticos com Consultor (Andre Rufino) */}
          {diagMetasConsultor.porProduto.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-accent-foreground" />
                  Meta de Diagnósticos com Consultor
                  <Badge variant="outline" className="text-xs font-normal">1 a cada 3 meses</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 lg:grid-cols-3">
                  {diagMetasConsultor.porProduto.map(p => (
                    <div key={p.produto} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="outline" className="font-bold">{p.produto}</Badge>
                        <span className="text-lg font-bold tabular-nums">{p.emDia}/{p.total}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
                        <div className={`h-full rounded-full transition-all ${p.emDia === p.total ? 'bg-success' : 'bg-warning'}`}
                          style={{ width: `${p.total > 0 ? (p.emDia / p.total) * 100 : 0}%` }} />
                      </div>
                      {p.pendentes.length > 0 && (
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          <p className="text-xs font-medium text-muted-foreground mb-1">Pendentes:</p>
                          {p.pendentes.map(m => (
                            <Link key={m.id} to={`/mentorados/${m.id}`} className="flex justify-between text-xs text-primary hover:underline">
                              <span className="truncate">{m.nome_empresa}</span>
                              <span className="text-muted-foreground ml-1 shrink-0">{m.diasDesde !== null ? `${m.diasDesde}d` : 'Sem diag.'}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Distribuição de empresas por qtd de diagnósticos por pessoa */}
          {diagDistribuicao.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  Empresas por Quantidade de Diagnósticos — por Responsável
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-5">
                  {diagDistribuicao.map(({ pessoa, buckets }) => {
                    const totalEmpresas = buckets.reduce((s, b) => s + b.empresas.length, 0);
                    return (
                      <div key={pessoa} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-semibold text-foreground">{pessoa}</span>
                          <span className="text-xs text-muted-foreground">{totalEmpresas} empresas</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {buckets.map(b => (
                            <div key={b.qtd} className="relative group">
                              <div className={`rounded-lg px-3 py-2 text-center min-w-[56px] transition-colors ${b.empresas.length > 0 ? 'bg-primary/10 text-primary cursor-pointer hover:bg-primary/20' : 'bg-muted/40 text-muted-foreground'}`}>
                                <p className="text-lg font-bold tabular-nums">{b.empresas.length}</p>
                                <p className="text-[10px] whitespace-nowrap">{b.qtd} diag{b.qtd > 1 ? 's' : ''}</p>
                              </div>
                              {b.empresas.length > 0 && (
                                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block">
                                  <div className="bg-popover border rounded-lg shadow-lg p-3 min-w-[180px] max-w-[260px]">
                                    <p className="text-xs font-semibold text-foreground mb-1.5">{b.qtd} diagnóstico{b.qtd > 1 ? 's' : ''}</p>
                                    <div className="space-y-0.5 max-h-[200px] overflow-y-auto">
                                      {b.empresas.map((emp, i) => (
                                        <p key={i} className="text-xs text-muted-foreground truncate">{emp}</p>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  Dores Mais Frequentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {diagStats.doresChart.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados de diagnósticos</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, diagStats.doresChart.length * 36)}>
                    <BarChart data={diagStats.doresChart} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="dor" width={140} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Frequência" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  Diagnósticos — Feito vs Não Feito
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total de mentorados ativos</span>
                  <span className="text-2xl font-bold tabular-nums">{diagStats.feito + diagStats.naoFeito}</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Com diagnóstico</span>
                    <span className="font-semibold tabular-nums">{diagStats.feito}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5">
                    <div className="bg-success h-2.5 rounded-full transition-all duration-500" style={{ width: `${diagStats.feito + diagStats.naoFeito > 0 ? (diagStats.feito / (diagStats.feito + diagStats.naoFeito)) * 100 : 0}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><Circle className="h-4 w-4 text-muted-foreground" /> Sem diagnóstico</span>
                    <span className="font-semibold tabular-nums">{diagStats.naoFeito}</span>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Diagnósticos por mentorado</p>
                  <div className="grid grid-cols-3 gap-3">
                    {diagStats.consolidado.map(c => (
                      <div key={c.label} className="rounded-lg bg-muted/50 p-3 text-center">
                        <p className="text-xl font-bold tabular-nums">{c.count}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{c.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sem primeiro diagnóstico */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                Sem Primeiro Diagnóstico
                <span className="text-sm font-normal text-muted-foreground">({totalSemPrimeiroDiag} empresas)</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {totalSemPrimeiroDiag === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Todos os mentorados ativos já fizeram pelo menos um diagnóstico 🎉</p>
              ) : (
                <div className="space-y-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={diagExtra.semPrimeiroDiag.map(r => ({ range: r.range, quantidade: r.empresas.length }))} margin={{ left: 10, right: 20 }}>
                      <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="quantidade" name="Empresas" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="space-y-3">
                    {diagExtra.semPrimeiroDiag.filter(r => r.empresas.length > 0).map(r => (
                      <div key={r.range} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{r.range}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.range === '3+ meses' ? 'bg-destructive/10 text-destructive' : r.range === '2–3 meses' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{r.empresas.length}</span>
                        </div>
                        <div className="space-y-1">
                          {r.empresas.slice(0, 5).map((e, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                              <span className="truncate mr-2">{e.nome_empresa}</span>
                              <span className="text-xs text-muted-foreground shrink-0 tabular-nums">{e.dias} dias</span>
                            </div>
                          ))}
                          {r.empresas.length > 5 && <p className="text-xs text-muted-foreground">+{r.empresas.length - 5} mais</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sem diagnóstico recente */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-warning" />
                Sem Diagnóstico Recente (ideal: 1–3 meses)
                <span className="text-sm font-normal text-muted-foreground">({totalSemDiagRecente} empresas)</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {totalSemDiagRecente === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Todos os mentorados estão em dia com diagnósticos 🎉</p>
              ) : (
                <div className="space-y-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={diagExtra.semDiagRecente.map(r => ({ range: r.range, quantidade: r.empresas.length }))} margin={{ left: 10, right: 20 }}>
                      <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="quantidade" name="Empresas" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="space-y-3">
                    {diagExtra.semDiagRecente.filter(r => r.empresas.length > 0).map(r => (
                      <div key={r.range} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{r.range}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.range === '180+ dias' ? 'bg-destructive/10 text-destructive' : r.range === '90–180 dias' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{r.empresas.length}</span>
                        </div>
                        <div className="space-y-1">
                          {r.empresas.slice(0, 5).map((e, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                              <span className="truncate mr-2">{e.nome_empresa}</span>
                              <span className="text-xs text-muted-foreground shrink-0 tabular-nums">{e.dias} dias atrás</span>
                            </div>
                          ))}
                          {r.empresas.length > 5 && <p className="text-xs text-muted-foreground">+{r.empresas.length - 5} mais</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Horas */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Horas por Responsável
                </CardTitle>
              </CardHeader>
              <CardContent>
                {diagStats.horasPorPessoa.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados de horas</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, diagStats.horasPorPessoa.length * 48)}>
                    <BarChart data={diagStats.horasPorPessoa} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} unit="h" />
                      <YAxis type="category" dataKey="pessoa" width={120} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(value: number) => [`${value}h`, 'Horas']} />
                      <Bar dataKey="horas" name="Horas" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Empresas vs Horas de Diagnóstico
                </CardTitle>
              </CardHeader>
              <CardContent>
                {diagStats.empresaVsHoras.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem dados de horas</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, diagStats.empresaVsHoras.length * 36)}>
                    <BarChart data={diagStats.empresaVsHoras} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} unit="h" />
                      <YAxis type="category" dataKey="empresa" width={140} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(value: number) => [`${value}h`, 'Horas']} />
                      <Bar dataKey="horas" name="Horas" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {diagStats.acima90dias.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  Último Diagnóstico há mais de 90 dias
                  <span className="text-sm font-normal text-muted-foreground">({diagStats.acima90dias.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {diagStats.acima90dias.map((m, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                      <span className="font-medium truncate">{m.nome_empresa}</span>
                      <span className="text-xs text-muted-foreground tabular-nums shrink-0 ml-2">
                        {format(parseISO(m.ultimo), "dd/MM/yyyy")}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

        </TabsContent>

        {/* =================== ABA: TRACIONADORES =================== */}
        <TabsContent value="tracionadores" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Link to="/tracionadores" className="block">
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Zap className="h-4 w-4 text-primary" />
                    Engajamento com Tracionadores
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total de mentorados ativos</span>
                    <span className="text-2xl font-bold tabular-nums">{tracionadorStats.engajados + tracionadorStats.naoEngajados}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2"><UserCheck className="h-4 w-4 text-success" /> Engajados</span>
                      <span className="font-semibold tabular-nums">{tracionadorStats.engajados}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2.5">
                      <div className="bg-success h-2.5 rounded-full transition-all duration-500" style={{ width: `${tracionadorStats.engajados + tracionadorStats.naoEngajados > 0 ? (tracionadorStats.engajados / (tracionadorStats.engajados + tracionadorStats.naoEngajados)) * 100 : 0}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2"><UserX className="h-4 w-4 text-destructive" /> Não engajados</span>
                      <span className="font-semibold tabular-nums">{tracionadorStats.naoEngajados}</span>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <div className="rounded-lg bg-muted/50 p-3 text-center">
                      <p className="text-xl font-bold tabular-nums">{tracionadorStats.totalInteracoes}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Total de interações</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Temas Mais Procurados
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tracionadorStats.temasTop.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sem interações registradas</p>
                ) : (
                  <ResponsiveContainer width="100%" height={Math.max(200, tracionadorStats.temasTop.length * 36)}>
                    <BarChart data={tracionadorStats.temasTop} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="tema" width={160} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Interações" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Acionou vs Acionado */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Quem Acionou — Mentorado vs Tracionador
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tracionadorStats.totalInteracoes === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Sem interações registradas</p>
              ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Mentorado Acionou', value: tracionadorStats.acionouMentorado },
                          { name: 'Tracionador Acionou', value: tracionadorStats.acionadoTracionador },
                          ...(tracionadorStats.outrosTipos > 0 ? [{ name: 'Outros (Grupo/Workshop)', value: tracionadorStats.outrosTipos }] : []),
                        ]}
                        dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2}
                        label={({ value }) => value > 0 ? `${value}` : ''}
                      >
                        <Cell fill="hsl(var(--primary))" />
                        <Cell fill="hsl(var(--accent))" />
                        {tracionadorStats.outrosTipos > 0 && <Cell fill="hsl(var(--muted-foreground))" />}
                      </Pie>
                      <Tooltip />
                      <Legend content={renderPieLegend} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-col justify-center space-y-4">
                    <div className="rounded-lg bg-muted/50 p-4 text-center">
                      <p className="text-2xl font-bold tabular-nums">{tracionadorStats.acionouMentorado}</p>
                      <p className="text-xs text-muted-foreground mt-1">Mentorado procurou o tracionador</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-4 text-center">
                      <p className="text-2xl font-bold tabular-nums">{tracionadorStats.acionadoTracionador}</p>
                      <p className="text-xs text-muted-foreground mt-1">Tracionador acionou o mentorado</p>
                    </div>
                    {tracionadorStats.outrosTipos > 0 && (
                      <div className="rounded-lg bg-muted/50 p-4 text-center">
                        <p className="text-2xl font-bold tabular-nums">{tracionadorStats.outrosTipos}</p>
                        <p className="text-xs text-muted-foreground mt-1">Encontros em grupo / Workshop</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mentorados com/sem interação */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Mentorados com/sem Interações
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tracionadorStats.comInteracao + tracionadorStats.semInteracao === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Com Interação', value: tracionadorStats.comInteracao },
                        { name: 'Sem Interação', value: tracionadorStats.semInteracao },
                      ]}
                      dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2}
                      label={({ value }) => value > 0 ? `${value}` : ''}
                    >
                      <Cell fill="hsl(var(--success))" />
                      <Cell fill="hsl(var(--muted-foreground))" />
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Mentorados "soltos" */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Mentorados "Soltos" — Sem Contato com Tracionadores
                <span className="text-sm font-normal text-muted-foreground">({totalSoltos})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {totalSoltos === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Todos os mentorados tiveram contato recente</p>
              ) : (
                <div className="space-y-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={mentoradosSoltos.map(r => ({ range: r.range, quantidade: r.empresas.length }))} margin={{ left: 10, right: 20 }}>
                      <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="quantidade" name="Empresas" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="space-y-3">
                    {mentoradosSoltos.filter(r => r.empresas.length > 0).map(r => (
                      <div key={r.range} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{r.range}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.range === '2+ meses' ? 'bg-destructive/10 text-destructive' : r.range === '1 mês' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{r.empresas.length}</span>
                        </div>
                        <div className="space-y-1">
                          {r.empresas.slice(0, 5).map((e, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                              <span className="truncate mr-2">{e.nome_empresa}</span>
                              <span className="text-xs text-muted-foreground shrink-0 tabular-nums">{e.dias} dias</span>
                            </div>
                          ))}
                          {r.empresas.length > 5 && <p className="text-xs text-muted-foreground">+{r.empresas.length - 5} mais</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* =================== ABA: ANIVERSARIANTES =================== */}
        <TabsContent value="aniversariantes" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Link to="/aniversariantes" className="block">
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Cake className="h-4 w-4 text-rose-500" />
                    Aniversariantes
                  </CardTitle>
                  <span className="text-xs text-muted-foreground">{format(today, "MMMM/yyyy", { locale: ptBR })}</span>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <PartyPopper className="h-4 w-4 text-amber-500" />
                      <span className="text-sm font-medium">Esta semana</span>
                      <span className="ml-auto text-lg font-bold tabular-nums">{anivSemana.length}</span>
                    </div>
                    {anivSemana.length > 0 ? (
                      <div className="space-y-1.5 pl-6">
                        {anivSemana.slice(0, 3).map((a, i) => (
                          <div key={i} className="text-xs text-muted-foreground flex items-center justify-between">
                            <span className="truncate">{a.nome} <span className="text-foreground/50">· {a.empresa}</span></span>
                            <span className="tabular-nums shrink-0 ml-2">{a.data}</span>
                          </div>
                        ))}
                        {anivSemana.length > 3 && <p className="text-xs text-muted-foreground">+{anivSemana.length - 3} mais</p>}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground pl-6">Nenhum esta semana</p>
                    )}
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Cake className="h-4 w-4 text-rose-400" />
                      <span className="text-sm font-medium">Este mês</span>
                      <span className="ml-auto text-lg font-bold tabular-nums">{anivMes.length}</span>
                    </div>
                    {anivMes.length > 0 ? (
                      <div className="space-y-1.5 pl-6">
                        {anivMes.slice(0, 4).map((a, i) => (
                          <div key={i} className="text-xs text-muted-foreground flex items-center justify-between">
                            <span className="truncate">{a.nome} <span className="text-foreground/50">· {a.empresa}</span></span>
                            <span className="tabular-nums shrink-0 ml-2">{a.data}</span>
                          </div>
                        ))}
                        {anivMes.length > 4 && <p className="text-xs text-muted-foreground">+{anivMes.length - 4} mais</p>}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground pl-6">Nenhum este mês</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Gift className="h-4 w-4 text-primary" />
                  Brindes — {currentYear}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-muted/50 p-3 text-center">
                    <DollarSign className="h-5 w-5 mx-auto text-emerald-600 mb-1" />
                    <p className="text-xl font-bold tabular-nums">R$ {brindeStats.totalGasto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Total gasto</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3 text-center">
                    <Gift className="h-5 w-5 mx-auto text-primary mb-1" />
                    <p className="text-xl font-bold tabular-nums">{brindeStats.qtdPresentes}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Presentes enviados</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-3">O que estamos dando</p>
                  {brindeStats.wordCloud.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">Nenhum brinde registrado ainda</p>
                  ) : (
                    <div className="flex flex-wrap gap-2 items-center justify-center py-2">
                      {brindeStats.wordCloud.map((w, i) => {
                        const ratio = w.count / maxWordCount;
                        const size = 0.7 + ratio * 0.8;
                        const opacity = 0.5 + ratio * 0.5;
                        return (
                          <span key={i} className="inline-block text-primary font-medium capitalize leading-tight" style={{ fontSize: `${size}rem`, opacity }} title={`${w.text}: ${w.count}x`}>
                            {w.text}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Gift className="h-4 w-4 text-primary" />
                Sócios com/sem Brinde de Aniversário
              </CardTitle>
            </CardHeader>
            <CardContent>
              {brindeCobertura.comBrinde + brindeCobertura.semBrinde === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Sem sócios com aniversário cadastrado</p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Com Brinde', value: brindeCobertura.comBrinde },
                        { name: 'Sem Brinde', value: brindeCobertura.semBrinde },
                      ]}
                      dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2}
                      label={({ value }) => value > 0 ? `${value}` : ''}
                    >
                      <Cell fill="hsl(var(--success))" />
                      <Cell fill="hsl(var(--destructive))" />
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* =================== ABA: BÔNUS =================== */}
        <TabsContent value="bonus" className="space-y-6 mt-6">
          {(() => {
            const totalBonus = allBonuses.length;
            const entregues = allBonuses.filter(b => b.concluido).length;
            const pendentes = totalBonus - entregues;
            const porTipo = Object.entries(
              allBonuses.reduce((acc, b) => { acc[b.tipo] = (acc[b.tipo] || 0) + 1; return acc; }, {} as Record<string, number>)
            ).sort((a, b) => b[1] - a[1]);
            const porTipoPendente = Object.entries(
              allBonuses.filter(b => !b.concluido).reduce((acc, b) => { acc[b.tipo] = (acc[b.tipo] || 0) + 1; return acc; }, {} as Record<string, number>)
            ).sort((a, b) => b[1] - a[1]);

            const toggleBonus = async (bonusId: string, newVal: boolean) => {
              setAllBonuses(prev => prev.map(b => b.id === bonusId ? { ...b, concluido: newVal, concluido_em: newVal ? new Date().toISOString() : null } : b));
              const { error } = await supabase.from('contrato_bonus').update({ concluido: newVal, concluido_em: newVal ? new Date().toISOString() : null }).eq('id', bonusId);
              if (error) { loadData(); }
            };

            return (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <Gift className="h-8 w-8 mx-auto text-primary mb-2" />
                      <p className="text-3xl font-bold">{totalBonus}</p>
                      <p className="text-sm text-muted-foreground">Total de Bônus</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <CheckCircle2 className="h-8 w-8 mx-auto text-success mb-2" />
                      <p className="text-3xl font-bold">{entregues}</p>
                      <p className="text-sm text-muted-foreground">Entregues</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <Clock className="h-8 w-8 mx-auto text-warning mb-2" />
                      <p className="text-3xl font-bold">{pendentes}</p>
                      <p className="text-sm text-muted-foreground">Pendentes</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader><CardTitle className="text-base font-semibold">Distribuição por Tipo</CardTitle></CardHeader>
                    <CardContent>
                      {porTipo.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhum bônus registrado</p> : (
                        <ResponsiveContainer width="100%" height={250}>
                          <BarChart data={porTipo.map(([tipo, count]) => ({ tipo: BONUS_TIPO_LABELS[tipo] || tipo, total: count }))}>
                            <XAxis dataKey="tipo" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" height={60} />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="text-base font-semibold">Pendentes por Tipo</CardTitle></CardHeader>
                    <CardContent>
                      {porTipoPendente.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Todos os bônus foram entregues 🎉</p> : (
                        <ResponsiveContainer width="100%" height={250}>
                          <PieChart>
                            <Pie data={porTipoPendente.map(([tipo, count]) => ({ name: BONUS_TIPO_LABELS[tipo] || tipo, value: count }))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={2} label={({ value }) => `${value}`}>
                              {porTipoPendente.map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend content={renderPieLegend} />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader><CardTitle className="text-base font-semibold">Todos os Bônus</CardTitle></CardHeader>
                  <CardContent>
                    {allBonuses.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">Nenhum bônus registrado</p> : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b text-left text-muted-foreground">
                              <th className="pb-2 pr-4">Status</th>
                              <th className="pb-2 pr-4">Empresa</th>
                              <th className="pb-2 pr-4">Produto</th>
                              <th className="pb-2 pr-4">Tipo</th>
                              <th className="pb-2 pr-4">Descrição</th>
                              <th className="pb-2">Entregue em</th>
                            </tr>
                          </thead>
                          <tbody>
                            {allBonuses.map(b => (
                              <tr key={b.id} className="border-b last:border-0 hover:bg-muted/50">
                                <td className="py-2 pr-4">
                                  <Checkbox checked={b.concluido} onCheckedChange={(v) => toggleBonus(b.id, !!v)} />
                                </td>
                                <td className="py-2 pr-4 font-medium">
                                  <Link to={`/mentorados/${b.mentorado_id}`} className="text-primary hover:underline">{b.nome_empresa}</Link>
                                </td>
                                <td className="py-2 pr-4">{b.produto}</td>
                                <td className="py-2 pr-4">{BONUS_TIPO_LABELS[b.tipo] || b.tipo}</td>
                                <td className="py-2 pr-4 text-muted-foreground">{b.descricao || '—'}</td>
                                <td className="py-2">
                                  {b.concluido ? (
                                    <Badge variant="default" className="bg-green-600 hover:bg-green-600 text-[10px]">
                                      {b.concluido_em ? new Date(b.concluido_em).toLocaleDateString('pt-BR') : 'Sim'}
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-[10px]">Pendente</Badge>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            );
          })()}
        </TabsContent>

        {/* =================== ABA: RENOVAÇÃO =================== */}
        <TabsContent value="renovacao" className="space-y-6 mt-6">
          {/* KPIs */}
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {renovacaoStats.ranges.map(range => (
              <Card key={range.label}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Vence em {range.label}</CardTitle>
                  <RefreshCw className={`h-4 w-4 ${range.color === 'destructive' ? 'text-destructive' : range.color === 'warning' ? 'text-warning' : 'text-accent'}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tabular-nums">{range.empresas.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">contratos</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quadros por faixa */}
          {renovacaoStats.ranges.map(range => (
            <Card key={range.label}>
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className={`h-4 w-4 ${range.color === 'destructive' ? 'text-destructive' : range.color === 'warning' ? 'text-warning' : 'text-accent'}`} />
                  Vence em {range.label}
                  <Badge variant={range.color === 'destructive' ? 'destructive' : 'secondary'} className="ml-2">{range.empresas.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {range.empresas.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">Nenhum contrato nesta faixa</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3 font-medium text-muted-foreground">Empresa</th>
                          <th className="text-left py-2 px-3 font-medium text-muted-foreground">Produto</th>
                          <th className="text-left py-2 px-3 font-medium text-muted-foreground">Vencimento</th>
                          <th className="text-center py-2 px-3 font-medium text-muted-foreground">Dias Restantes</th>
                          <th className="text-center py-2 px-3 font-medium text-muted-foreground">Engajamento</th>
                        </tr>
                      </thead>
                      <tbody>
                        {range.empresas.map((emp, i) => (
                          <tr key={`${emp.id}-${emp.produto}-${i}`} className="border-b last:border-0 hover:bg-muted/50">
                            <td className="py-2 px-3">
                              <Link to={`/mentorados/${emp.id}`} className="text-primary hover:underline font-medium">{emp.nome_empresa}</Link>
                            </td>
                            <td className="py-2 px-3">{emp.produto}</td>
                            <td className="py-2 px-3">{emp.data_vencimento}</td>
                            <td className="py-2 px-3 text-center">
                              <Badge variant={emp.dias_restantes <= 14 ? 'destructive' : 'secondary'}>{emp.dias_restantes}d</Badge>
                            </td>
                            <td className="py-2 px-3 text-center">
                              {emp.engajamento === null ? (
                                <span className="text-xs text-muted-foreground">Sem registro</span>
                              ) : (
                                <Badge variant={emp.engajamento >= 8 ? 'default' : emp.engajamento >= 5 ? 'secondary' : 'destructive'}>
                                  {emp.engajamento}/10
                                </Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Resumo de engajamento dos que vencem em até 3 meses */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Engajamento dos Contratos Próximos ao Vencimento
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const todos = renovacaoStats.ranges.flatMap(r => r.empresas);
                if (todos.length === 0) return <p className="text-sm text-muted-foreground text-center py-6">Nenhum contrato próximo ao vencimento</p>;
                const alto = todos.filter(e => e.engajamento !== null && e.engajamento >= 8).length;
                const bom = todos.filter(e => e.engajamento !== null && e.engajamento >= 5 && e.engajamento < 8).length;
                const baixo = todos.filter(e => e.engajamento !== null && e.engajamento >= 1 && e.engajamento < 5).length;
                const critico = todos.filter(e => e.engajamento !== null && e.engajamento === 0).length;
                const sem = todos.filter(e => e.engajamento === null).length;
                const chartData = [
                  { name: 'Alto (8-10)', value: alto },
                  { name: 'Bom (5-7)', value: bom },
                  { name: 'Baixo (1-4)', value: baixo },
                  { name: 'Crítico (0)', value: critico },
                  { name: 'Sem registro', value: sem },
                ].filter(d => d.value > 0);
                const engColors = ['hsl(var(--success))', 'hsl(var(--primary))', 'hsl(var(--warning))', 'hsl(var(--destructive))', 'hsl(var(--muted-foreground))'];
                return (
                  <div className="grid gap-6 lg:grid-cols-2">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={55} paddingAngle={2} label={({ value }) => value > 0 ? `${value}` : ''}>
                          {chartData.map((_, idx) => <Cell key={idx} fill={engColors[idx % engColors.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend content={renderPieLegend} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-muted-foreground">Atenção prioritária (engajamento baixo + vencimento próximo):</p>
                      {todos.filter(e => (e.engajamento === null || e.engajamento < 5) && e.dias_restantes <= 30).length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhum caso crítico no momento 🎉</p>
                      ) : (
                        <div className="space-y-1 max-h-[220px] overflow-y-auto">
                          {todos.filter(e => (e.engajamento === null || e.engajamento < 5) && e.dias_restantes <= 30).sort((a, b) => a.dias_restantes - b.dias_restantes).map((e, i) => (
                            <div key={i} className="flex items-center justify-between p-2 rounded bg-destructive/10 text-sm">
                              <Link to={`/mentorados/${e.id}`} className="text-primary hover:underline font-medium">{e.nome_empresa}</Link>
                              <div className="flex items-center gap-2">
                                <Badge variant="destructive">{e.dias_restantes}d</Badge>
                                <Badge variant="outline">Eng: {e.engajamento ?? '?'}/10</Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
