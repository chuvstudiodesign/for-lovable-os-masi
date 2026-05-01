import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, ExternalLink, Plus, Minus, Clock, Edit, Trash2, FileText, Download, Loader2, Eye, Gift, Zap, CalendarIcon, AlertTriangle, RefreshCw, Link2, CheckCircle2, XCircle, Clock3, Circle, ClipboardList, Stethoscope, Send, DollarSign } from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { jsPDF } from 'jspdf';
import { format, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { maskCurrency, unmaskCurrency, numberToCurrencyDisplay } from '@/lib/masks';
import type { Database } from '@/integrations/supabase/types';
import FileAttachments from '@/components/FileAttachments';
import SolicitacoesSection from '@/components/SolicitacoesSection';
import FinanceiroTab from '@/components/mentorados/FinanceiroTab';
import { RichTextEditor, RichTextDisplay } from '@/components/RichTextEditor';
import ContratoBonusSection from '@/components/mentorados/ContratoBonusSection';
import { TRACIONADOR_TEMAS as TEMAS } from '@/lib/tracionador-temas';

type Mentorado = Database['public']['Tables']['mentorados']['Row'];
type Socio = Database['public']['Tables']['socios']['Row'];
type Diagnostico = Database['public']['Tables']['diagnosticos']['Row'];
type Contrato = Database['public']['Tables']['contratos']['Row'];
type AniversarianteRegistro = Database['public']['Tables']['aniversariantes_registros']['Row'];
type TracionadorInteracao = Database['public']['Tables']['tracionador_interacoes']['Row'];

interface OnboardingItem {
  onboarding_id: string;
  fase: string;
  status: string;
  atividades: {
    id: string;
    atividade: string;
    status: string;
    concluida: boolean;
  }[];
}

const STATUS_LABELS: Record<string, string> = {
  nao_iniciado: 'Não Iniciado',
  boas_vindas_contrato: 'Boas-vindas e Contrato',
  ativacao_programa: 'Ativação no Programa',
  diagnostico_inicial: 'Diagnóstico Inicial com Consultor',
  mentoria_inicial: 'Mentoria Inicial com Mentor',
  concluido: 'Concluído',
};

const STATUS_ORDER = ['nao_iniciado', 'boas_vindas_contrato', 'ativacao_programa', 'diagnostico_inicial', 'mentoria_inicial', 'concluido'];

const FASE_LABELS: Record<string, string> = {
  onboarding: 'Onboarding',
  ativado: 'Ativado',
};

const PRODUTOS = ['ACADEMY', 'MXP', 'WORKSHOP', 'ACTION', 'PAM', 'FOUNDER', 'ADVISOR', 'ONE'];
const FORMAS_PAGAMENTO = ['PIX', 'Cartão de Crédito', 'Boleto', 'Transferência Bancária', 'Parcelado'];

const DORES_OPTIONS = [
  'Falta de Planejamento Estratégico', 'Gestão Financeira', 'Vendas e Marketing',
  'Gestão de Pessoas', 'Processos Operacionais', 'Tecnologia e Inovação',
  'Liderança', 'Cultura Organizacional', 'Escalabilidade', 'Governança',
  'Fluxo de Caixa', 'Captação de Clientes', 'Retenção de Talentos',
  'Compliance e Legal', 'Produtividade', 'Comunicação Interna',
  'Relacionamento com Clientes', 'Gestão de Estoque', 'Precificação',
  'Posicionamento de Marca', 'Nova Linha de Receita', 'Novos Produtos', 'Concepção de Produto'
];

interface ProfileRow {
  display_name: string | null;
  user_id: string;
  is_consultor?: boolean;
  is_mentor?: boolean;
}

export default function Mentorado360Page() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [mentorado, setMentorado] = useState<Mentorado | null>(null);
  const [socios, setSocios] = useState<Socio[]>([]);
  const [diagnosticos, setDiagnosticos] = useState<(Diagnostico & { horas_duracao?: number })[]>([]);
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [showDiagForm, setShowDiagForm] = useState(false);
  const [editingDiagId, setEditingDiagId] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const emptyDiagForm = {
    data_diagnostico: '', realizado_por: '', realizado_por_user_id: '', diagnostico: '',
    feedbacks: '', expectativas: '', resultados: '', dores: [] as string[],
    horas_duracao: 1, link_gravacao: '',
  };
  const [diagForm, setDiagForm] = useState(emptyDiagForm);
  const [saving, setSaving] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Contrato form state
  const [showContratoForm, setShowContratoForm] = useState(false);
  const [editingContratoId, setEditingContratoId] = useState<string | null>(null);
  const emptyContratoForm = {
    produto_comprado: '', data_compra: '', valor_pago: '', forma_pagamento: '',
    condicao_comercial: '', condicao_especial: '', condicao_cancelamento: '', observacoes: '',
    zapsign_doc_token: '', link_contrato_assinado: '',
  };
  const [contratoForm, setContratoForm] = useState(emptyContratoForm);

  // ZapSign state
  const [zapsignLoading, setZapsignLoading] = useState<Record<string, boolean>>({});
  const [zapsignData, setZapsignData] = useState<Record<string, any>>({});
  const [showZapsignLink, setShowZapsignLink] = useState<string | null>(null);
  const [zapsignTokenInput, setZapsignTokenInput] = useState('');
  const [zapsignLinking, setZapsignLinking] = useState(false);

  // View-only states
  const [viewingDiag, setViewingDiag] = useState<(Diagnostico & { horas_duracao?: number }) | null>(null);
  const [viewingContrato, setViewingContrato] = useState<Contrato | null>(null);
  const [viewingAniv, setViewingAniv] = useState<(AniversarianteRegistro & { socio_nome?: string }) | null>(null);
  const [viewingTr, setViewingTr] = useState<TracionadorInteracao | null>(null);

  // Aniversariantes state
  const [anivRegistros, setAnivRegistros] = useState<(AniversarianteRegistro & { socio_nome?: string })[]>([]);
  const [editingAnivId, setEditingAnivId] = useState<string | null>(null);
  const [showAnivForm, setShowAnivForm] = useState(false);
  const [anivFormSocioId, setAnivFormSocioId] = useState('');
  const [anivForm, setAnivForm] = useState({ brinde_enviado: false, descricao_brinde: '', valor_brinde: '', mensagem_whatsapp: false, observacoes: '' });

  // Tracionadores state
  const [tracionadorInts, setTracionadorInts] = useState<TracionadorInteracao[]>([]);
  const [showTrForm, setShowTrForm] = useState(false);
  const [editingTrId, setEditingTrId] = useState<string | null>(null);
  const emptyTrForm = { data_interacao: '', hora_interacao: '', tipo: 'acionou', tema: '', tracionador_nome: '', descritivo: '', engajamento_nivel: 5 };
  const [trForm, setTrForm] = useState(emptyTrForm);

  // Onboarding state
  const [onboardingItem, setOnboardingItem] = useState<OnboardingItem | null>(null);

  // Lista compartilhada com a página de Tracionadores
  const TIPOS_ACIONAMENTO = ['acionou', 'foi_acionado', 'encontro_grupo', 'workshop'];

  useEffect(() => {
    if (user) loadData();
  }, [id, user]);

  const loadData = async () => {
    if (!id) return;
    const currentYear = new Date().getFullYear();
    const [{ data: m }, { data: s }, { data: d }, { data: p }, { data: c }, { data: anivRegs }, { data: trInts }] = await Promise.all([
      supabase.from('mentorados').select('*').eq('id', id).single(),
      supabase.from('socios').select('*').eq('mentorado_id', id),
      supabase.from('diagnosticos').select('*').eq('mentorado_id', id).order('data_diagnostico', { ascending: false }),
      supabase.from('profiles').select('display_name, user_id, email, is_consultor, is_mentor'),
      supabase.from('contratos').select('*').eq('mentorado_id', id).order('data_compra', { ascending: false }),
      supabase.from('aniversariantes_registros').select('*').eq('mentorado_id', id).eq('ano', currentYear),
      supabase.from('tracionador_interacoes').select('*').eq('mentorado_id', id).order('data_interacao', { ascending: false }),
    ]);
    setMentorado(m);
    const sociosList = s || [];
    setSocios(sociosList);
    setDiagnosticos(d || []);
    setProfiles((p || []).map(pr => ({ ...pr, display_name: pr.display_name || pr.email || 'Usuário' })));
    setContratos(c || []);
    // Map aniv registros with socio names
    const socioMap = new Map(sociosList.map(sc => [sc.id, sc.nome]));
    setAnivRegistros((anivRegs || []).map(r => ({ ...r, socio_nome: socioMap.get(r.socio_id) || 'Sócio' })));
    // Load onboarding
    const { data: ob } = await supabase.from('onboarding').select('*').eq('mentorado_id', id).maybeSingle();
    if (ob) {
      const { data: atividades } = await supabase.from('onboarding_atividades').select('*').eq('onboarding_id', ob.id);
      const ativList = (atividades || []).map(a => ({ id: a.id, atividade: a.atividade, status: a.status, concluida: a.concluida }));
      setOnboardingItem({
        onboarding_id: ob.id,
        fase: ob.fase,
        status: ob.status,
        atividades: ativList,
      });

      // Auto-sync onboarding status based on current data
      const mentorIds = new Set((p || []).filter((pr: any) => pr.is_mentor).map((pr: any) => pr.user_id));
      const consultorIds = new Set((p || []).filter((pr: any) => pr.is_consultor).map((pr: any) => pr.user_id));
      const diagList = d || [];
      const autoHasConsultorDiag = diagList.some((dg: any) => dg.realizado_por_user_id && consultorIds.has(dg.realizado_por_user_id));
      const autoHasMentorDiag = diagList.some((dg: any) => dg.realizado_por_user_id && mentorIds.has(dg.realizado_por_user_id));

      const bv = ativList.filter(a => a.status === 'boas_vindas_contrato');
      const at = ativList.filter(a => a.status === 'ativacao_programa');
      const allBvDone = bv.length > 0 && bv.every(a => a.concluida);
      const allAtDone = at.length > 0 && at.every(a => a.concluida);
      const anyStarted = ativList.some(a => a.concluida);

      let computedStatus = 'nao_iniciado';
      let computedFase = 'onboarding';
      if (allBvDone && allAtDone && autoHasConsultorDiag && autoHasMentorDiag) { computedStatus = 'concluido'; computedFase = 'ativado'; }
      else if (allBvDone && allAtDone && autoHasConsultorDiag) { computedStatus = 'mentoria_inicial'; }
      else if (allBvDone && allAtDone) { computedStatus = 'diagnostico_inicial'; }
      else if (allBvDone) { computedStatus = 'ativacao_programa'; }
      else if (anyStarted) { computedStatus = 'boas_vindas_contrato'; }

      if (computedStatus !== ob.status) {
        await supabase.from('onboarding').update({ status: computedStatus, fase: computedFase }).eq('id', ob.id);
        setOnboardingItem(prev => prev ? { ...prev, status: computedStatus, fase: computedFase } : prev);
      }
    } else {
      setOnboardingItem(null);
    }
    setTracionadorInts(trInts || []);
  };

  // Aniversariantes handlers
  const startEditAniv = (r: AniversarianteRegistro) => {
    setAnivForm({
      brinde_enviado: r.brinde_enviado,
      descricao_brinde: r.descricao_brinde || '',
      valor_brinde: r.valor_brinde?.toString() || '',
      mensagem_whatsapp: r.mensagem_whatsapp,
      observacoes: r.observacoes || '',
    });
    setEditingAnivId(r.id);
  };

  const handleSaveAniv = async () => {
    setSaving(true);
    if (editingAnivId) {
      const { error } = await supabase.from('aniversariantes_registros').update({
        brinde_enviado: anivForm.brinde_enviado,
        descricao_brinde: anivForm.descricao_brinde || null,
        valor_brinde: anivForm.valor_brinde ? Number(anivForm.valor_brinde) : null,
        mensagem_whatsapp: anivForm.mensagem_whatsapp,
        observacoes: anivForm.observacoes || null,
      }).eq('id', editingAnivId);
      setSaving(false);
      if (error) { toast.error('Erro ao salvar'); } else {
        toast.success('Registro atualizado!');
        setEditingAnivId(null);
        loadData();
      }
    } else {
      // Create new
      if (!anivFormSocioId || !id) { setSaving(false); toast.error('Selecione um sócio'); return; }
      const currentYear = new Date().getFullYear();
      const { error } = await supabase.from('aniversariantes_registros').insert({
        socio_id: anivFormSocioId,
        mentorado_id: id,
        ano: currentYear,
        brinde_enviado: anivForm.brinde_enviado,
        descricao_brinde: anivForm.descricao_brinde || null,
        valor_brinde: anivForm.valor_brinde ? Number(anivForm.valor_brinde) : null,
        mensagem_whatsapp: anivForm.mensagem_whatsapp,
        observacoes: anivForm.observacoes || null,
      });
      setSaving(false);
      if (error) { toast.error('Erro ao criar registro'); } else {
        toast.success('Registro criado!');
        setShowAnivForm(false);
        setAnivFormSocioId('');
        setAnivForm({ brinde_enviado: false, descricao_brinde: '', valor_brinde: '', mensagem_whatsapp: false, observacoes: '' });
        loadData();
      }
    }
  };

  // Tracionadores handlers
  const handleSaveTr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    const payload = {
      mentorado_id: id,
      data_interacao: trForm.data_interacao,
      hora_interacao: trForm.hora_interacao || null,
      tipo: trForm.tipo,
      tema: trForm.tema,
      tracionador_nome: trForm.tracionador_nome,
      descritivo: trForm.descritivo || null,
      engajamento_nivel: trForm.engajamento_nivel,
    } as any;
    let error;
    if (editingTrId) {
      ({ error } = await supabase.from('tracionador_interacoes').update(payload).eq('id', editingTrId));
    } else {
      ({ error } = await supabase.from('tracionador_interacoes').insert(payload));
    }
    setSaving(false);
    if (error) { toast.error('Erro ao salvar interação'); } else {
      toast.success(editingTrId ? 'Interação atualizada!' : 'Interação registrada!');
      setShowTrForm(false);
      setEditingTrId(null);
      setTrForm(emptyTrForm);
      loadData();
    }
  };

  const startEditTr = (t: TracionadorInteracao) => {
    setTrForm({
      data_interacao: t.data_interacao,
      hora_interacao: t.hora_interacao || '',
      tipo: t.tipo,
      tema: t.tema,
      tracionador_nome: t.tracionador_nome,
      descritivo: t.descritivo || '',
      engajamento_nivel: t.engajamento_nivel ?? 5,
    });
    setEditingTrId(t.id);
    setShowTrForm(true);
  };

  const handleSaveDiag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    const payload = {
      mentorado_id: id,
      data_diagnostico: diagForm.data_diagnostico,
      realizado_por: diagForm.realizado_por,
      realizado_por_user_id: diagForm.realizado_por_user_id || null,
      diagnostico: diagForm.diagnostico,
      feedbacks: diagForm.feedbacks || null,
      expectativas: diagForm.expectativas || null,
      resultados: diagForm.resultados || null,
      dores: diagForm.dores,
      horas_duracao: diagForm.horas_duracao,
      link_gravacao: diagForm.link_gravacao || null,
    } as any;

    let error;
    if (editingDiagId) {
      ({ error } = await supabase.from('diagnosticos').update(payload).eq('id', editingDiagId));
    } else {
      ({ error } = await supabase.from('diagnosticos').insert(payload));
    }
    setSaving(false);
    if (error) {
      toast.error('Erro ao salvar diagnóstico');
    } else {
      toast.success(editingDiagId ? 'Diagnóstico atualizado!' : 'Diagnóstico registrado!');
      setShowDiagForm(false);
      setEditingDiagId(null);
      setDiagForm(emptyDiagForm);
      loadData();
    }
  };

  const startEditDiag = (d: Diagnostico & { horas_duracao?: number }) => {
    setDiagForm({
      data_diagnostico: d.data_diagnostico,
      realizado_por: d.realizado_por,
      realizado_por_user_id: (d as any).realizado_por_user_id || '',
      diagnostico: d.diagnostico,
      feedbacks: d.feedbacks || '',
      expectativas: d.expectativas || '',
      resultados: d.resultados || '',
      dores: d.dores || [],
      horas_duracao: Number((d as any).horas_duracao) || 1,
      link_gravacao: (d as any).link_gravacao || '',
    });
    setEditingDiagId(d.id);
    setShowDiagForm(true);
  };

  const handleSaveContrato = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    const payload = {
      mentorado_id: id,
      produto_comprado: contratoForm.produto_comprado,
      data_compra: contratoForm.data_compra,
      valor_pago: Number(contratoForm.valor_pago),
      forma_pagamento: contratoForm.forma_pagamento,
      condicao_comercial: contratoForm.condicao_comercial || null,
      condicao_especial: contratoForm.condicao_especial || null,
      condicao_cancelamento: contratoForm.condicao_cancelamento || null,
      observacoes: contratoForm.observacoes || null,
      zapsign_doc_token: contratoForm.zapsign_doc_token || null,
      link_contrato_assinado: contratoForm.link_contrato_assinado || null,
    } as any;
    let error;
    if (editingContratoId) {
      ({ error } = await supabase.from('contratos').update(payload).eq('id', editingContratoId));
    } else {
      ({ error } = await supabase.from('contratos').insert(payload));
    }
    setSaving(false);
    if (error) {
      toast.error('Erro ao salvar contrato');
    } else {
      toast.success(editingContratoId ? 'Contrato atualizado!' : 'Contrato registrado!');
      setShowContratoForm(false);
      setEditingContratoId(null);
      setContratoForm(emptyContratoForm);
      loadData();
    }
  };

  const startEditContrato = (c: Contrato) => {
    setContratoForm({
      produto_comprado: c.produto_comprado,
      data_compra: c.data_compra,
      valor_pago: c.valor_pago.toString(),
      forma_pagamento: c.forma_pagamento,
      condicao_comercial: c.condicao_comercial || '',
      condicao_especial: c.condicao_especial || '',
      condicao_cancelamento: c.condicao_cancelamento || '',
      observacoes: c.observacoes || '',
      zapsign_doc_token: (c as any).zapsign_doc_token || '',
      link_contrato_assinado: (c as any).link_contrato_assinado || '',
    });
    setEditingContratoId(c.id);
    setShowContratoForm(true);
  };

  // ZapSign handlers
  const fetchZapsignStatus = async (contratoId: string, docToken: string) => {
    setZapsignLoading(prev => ({ ...prev, [contratoId]: true }));
    try {
      // Use GET with query params via direct fetch
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const url = `https://${projectId}.supabase.co/functions/v1/zapsign-status?action=status&doc_token=${encodeURIComponent(docToken)}&contrato_id=${encodeURIComponent(contratoId)}`;
      const session = (await supabase.auth.getSession()).data.session;
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Erro ao consultar');
      setZapsignData(prev => ({ ...prev, [contratoId]: result }));
      loadData();
      toast.success('Status atualizado!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao consultar ZapSign');
    } finally {
      setZapsignLoading(prev => ({ ...prev, [contratoId]: false }));
    }
  };

  const linkZapsignDoc = async (contratoId: string) => {
    if (!zapsignTokenInput.trim()) {
      toast.error('Informe o token do documento');
      return;
    }
    setZapsignLinking(true);
    try {
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const url = `https://${projectId}.supabase.co/functions/v1/zapsign-status?action=link`;
      const session = (await supabase.auth.getSession()).data.session;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contrato_id: contratoId, doc_token: zapsignTokenInput.trim() }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Erro ao vincular');
      toast.success('Documento ZapSign vinculado!');
      setShowZapsignLink(null);
      setZapsignTokenInput('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao vincular documento');
    } finally {
      setZapsignLinking(false);
    }
  };

  const getZapsignStatusBadge = (status: string | null) => {
    if (!status) return null;
    const config: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: any }> = {
      signed: { label: 'Assinado', variant: 'default', icon: CheckCircle2 },
      pending: { label: 'Pendente', variant: 'secondary', icon: Clock3 },
      refused: { label: 'Recusado', variant: 'destructive', icon: XCircle },
      expired: { label: 'Expirado', variant: 'outline', icon: AlertTriangle },
      canceled: { label: 'Cancelado', variant: 'destructive', icon: XCircle },
      link_opened: { label: 'Link Aberto', variant: 'secondary', icon: Eye },
    };
    const c = config[status] || { label: status, variant: 'outline' as const, icon: FileText };
    const Icon = c.icon;
    return <Badge variant={c.variant} className="gap-1"><Icon className="h-3 w-3" />{c.label}</Badge>;
  };

  const deleteContrato = async (contratoId: string) => {
    if (!confirm('Tem certeza que deseja excluir este contrato?')) return;
    const { error } = await supabase.from('contratos').delete().eq('id', contratoId);
    if (error) {
      toast.error('Erro ao excluir contrato');
    } else {
      toast.success('Contrato excluído!');
      loadData();
    }
  };

  const generateDiagnosticoPdf = async () => {
    if (!mentorado || diagnosticos.length === 0) {
      toast.error('Nenhum diagnóstico registrado para gerar relatório.');
      return;
    }
    setGeneratingPdf(true);
    toast.info('Gerando relatório com IA... Isso pode levar alguns segundos.');

    try {
      // Get current user profile name
      const { data: profileData } = await supabase
        .from('profiles')
        .select('display_name, email')
        .eq('user_id', user?.id || '')
        .single();
      const geradoPor = profileData?.display_name || profileData?.email || user?.email || 'Usuário';

      // Call AI edge function
      const { data: aiData, error: aiError } = await supabase.functions.invoke('generate-diagnostico-report', {
        body: { mentorado: { ...mentorado, produto: contratos.length > 0 ? contratos[0].produto_comprado : 'N/A' }, diagnosticos },
      });

      if (aiError) throw aiError;

      const { resumo_executivo, plano_acao } = aiData;

      type PdfBlock =
        | { type: 'paragraph'; text: string }
        | { type: 'list-item'; text: string; marker: string }
        | { type: 'blank' };

      const decodeHtmlEntities = (value: string) => value
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ');

      const normalizeRichTextLine = (value: string) => decodeHtmlEntities(value)
        .replace(/\u00a0/g, ' ')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n[ \t]+/g, '\n')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();

      const extractInlineText = (node: Node): string => {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
        if (!(node instanceof HTMLElement)) return '';
        if (node.tagName === 'BR') return '\n';
        return Array.from(node.childNodes).map(extractInlineText).join('');
      };

      const parseRichTextToPdfBlocks = (html: string): PdfBlock[] => {
        if (!html) return [];

        const parser = new DOMParser();
        const parsed = parser.parseFromString(`<div>${html}</div>`, 'text/html');
        const root = parsed.body.firstElementChild ?? parsed.body;
        const blocks: PdfBlock[] = [];

        const pushBlank = () => {
          if (blocks[blocks.length - 1]?.type !== 'blank') {
            blocks.push({ type: 'blank' });
          }
        };

        const pushParagraph = (text: string) => {
          const normalized = normalizeRichTextLine(text);
          if (!normalized) {
            pushBlank();
            return;
          }

          normalized
            .split('\n')
            .map(line => line.trim())
            .filter(Boolean)
            .forEach(line => blocks.push({ type: 'paragraph', text: line }));
        };

        const processNode = (node: Node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = normalizeRichTextLine(node.textContent ?? '');
            if (text) blocks.push({ type: 'paragraph', text });
            return;
          }

          if (!(node instanceof HTMLElement)) return;

          const tag = node.tagName.toUpperCase();

          if (tag === 'UL' || tag === 'OL') {
            const items = Array.from(node.children).filter(child => child.tagName.toUpperCase() === 'LI');
            items.forEach((item, index) => {
              const text = normalizeRichTextLine(extractInlineText(item));
              if (!text) return;
              blocks.push({
                type: 'list-item',
                text,
                marker: tag === 'OL' ? `${index + 1}.` : '-',
              });
            });
            pushBlank();
            return;
          }

          if (tag === 'P' || /^H[1-6]$/.test(tag)) {
            pushParagraph(extractInlineText(node));
            pushBlank();
            return;
          }

          if (tag === 'BR') {
            pushBlank();
            return;
          }

          if (['DIV', 'SECTION', 'ARTICLE', 'BLOCKQUOTE'].includes(tag)) {
            if (node.children.length > 0) {
              Array.from(node.childNodes).forEach(processNode);
            } else {
              pushParagraph(extractInlineText(node));
            }
            return;
          }

          pushParagraph(extractInlineText(node));
        };

        Array.from(root.childNodes).forEach(processNode);

        return blocks.filter((block, index) => {
          if (block.type !== 'blank') return true;
          const prev = blocks[index - 1];
          const next = blocks[index + 1];
          return !!prev && prev.type !== 'blank' && !!next && next.type !== 'blank';
        });
      };

      // Generate PDF - sanitize text to remove unsupported Unicode chars
      const sanitize = (str: string) => str.replace(/[^\x20-\x7E\xA0-\xFF]/g, (ch) => {
        const map: Record<string, string> = {
          'á':'a','à':'a','ã':'a','â':'a','é':'e','ê':'e','í':'i','ó':'o','ô':'o','õ':'o','ú':'u','ü':'u','ç':'c',
          'Á':'A','À':'A','Ã':'A','Â':'A','É':'E','Ê':'E','Í':'I','Ó':'O','Ô':'O','Õ':'O','Ú':'U','Ü':'U','Ç':'C',
          '–':'-','—':'-','\u200b':'','\ufeff':'','\u00a0':' ',
        };
        return map[ch] ?? '';
      });

      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let y = margin;

      const checkPageBreak = (needed: number) => {
        if (y + needed > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }
      };

      const addWrappedText = (text: string, x: number, maxWidth: number, lineHeight: number) => {
        const paragraphs = sanitize(text).split('\n');
        for (const paragraph of paragraphs) {
          if (paragraph.trim() === '') {
            y += lineHeight * 0.5;
            continue;
          }
          const lines = doc.splitTextToSize(paragraph, maxWidth);
          for (const line of lines) {
            checkPageBreak(lineHeight);
            doc.text(line, x, y);
            y += lineHeight;
          }
        }
      };

      const renderPdfBlocks = (blocks: PdfBlock[], x: number, maxWidth: number, lineHeight: number) => {
        blocks.forEach((block) => {
          if (block.type === 'blank') {
            y += lineHeight * 0.45;
            return;
          }

          const marker = block.type === 'list-item' ? `${block.marker} ` : '';
          const markerWidth = marker ? doc.getTextWidth(sanitize(marker)) + 1.5 : 0;
          const lines = doc.splitTextToSize(sanitize(block.text), maxWidth - markerWidth);

          lines.forEach((line: string, index: number) => {
            checkPageBreak(lineHeight);
            if (marker && index === 0) {
              doc.text(sanitize(marker), x, y);
            }
            doc.text(line, x + markerWidth, y);
            y += lineHeight;
          });
        });
      };

      const renderRichTextSection = (label: string, html: string, lineHeight = 4.5) => {
        const blocks = parseRichTextToPdfBlocks(html);
        if (!blocks.length) return;

        checkPageBreak(10);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text(sanitize(`${label}:`), margin + 3, y);
        y += lineHeight;

        doc.setFont('helvetica', 'normal');
        renderPdfBlocks(blocks, margin + 5, contentWidth - 5, lineHeight);
        y += 2;
      };

      const renderPlainSection = (label: string, text: string, lineHeight = 4.5) => {
        if (!text?.trim()) return;

        checkPageBreak(10);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text(sanitize(`${label}:`), margin + 3, y);
        y += lineHeight;

        doc.setFont('helvetica', 'normal');
        addWrappedText(text, margin + 5, contentWidth - 5, lineHeight);
        y += 2;
      };

      const parseAiTextToPdfBlocks = (text: string, section: 'summary' | 'plan'): PdfBlock[] => {
        const normalized = decodeHtmlEntities(text || '')
          .replace(/\r/g, '')
          .replace(/•/g, '- ')
          .replace(/[ \t]+\n/g, '\n')
          .replace(/\n[ \t]+/g, '\n')
          .replace(/[ \t]{2,}/g, ' ')
          .trim();

        if (!normalized) return [];

        if (section === 'plan') {
          const prepared = normalized
            .replace(/\s+(?=-\s+)/g, '\n')
            .replace(/\s+(?=\d+[.)]\s+)/g, '\n');

          return prepared
            .split('\n')
            .map(line => line.trim())
            .filter(Boolean)
            .map((line) => {
              const numbered = line.match(/^(\d+[.)])\s+(.*)$/);
              if (numbered) {
                return { type: 'list-item', marker: numbered[1], text: numbered[2].trim() } as PdfBlock;
              }
              if (/^[-•]/.test(line)) {
                return { type: 'list-item', marker: '-', text: line.replace(/^[-•]\s*/, '').trim() } as PdfBlock;
              }
              return { type: 'paragraph', text: line } as PdfBlock;
            });
        }

        const explicitParagraphs = normalized.includes('\n')
          ? normalized.split(/\n\s*\n|\n/).map(item => item.trim()).filter(Boolean)
          : (() => {
              const sentences = normalized.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g)?.map(item => item.trim()).filter(Boolean) ?? [normalized];
              if (sentences.length <= 3) return [normalized];
              const grouped: string[] = [];
              for (let i = 0; i < sentences.length; i += 3) {
                grouped.push(sentences.slice(i, i + 3).join(' '));
              }
              return grouped;
            })();

        return explicitParagraphs.flatMap((paragraph, index) => {
          const block: PdfBlock = { type: 'paragraph', text: paragraph };
          return index < explicitParagraphs.length - 1 ? [block, { type: 'blank' }] : [block];
        });
      };

      const renderAiSection = (text: string, section: 'summary' | 'plan', lineHeight = 5) => {
        const blocks = parseAiTextToPdfBlocks(text, section);
        if (!blocks.length) return;
        renderPdfBlocks(blocks, margin, contentWidth, lineHeight);
      };

      // Header
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(sanitize('Relatorio de Diagnosticos'), margin, y);
      y += 10;

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(sanitize(mentorado.nome_empresa), margin, y);
      y += 7;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100);
      doc.text(sanitize(`CNPJ: ${mentorado.cnpj}`), margin, y);
      y += 5;
      doc.text(sanitize(`Produto: ${contratos.length > 0 ? contratos[0].produto_comprado : 'N/A'}`), margin, y);
      y += 5;
      doc.text(sanitize(`Data de Geracao: ${new Date().toLocaleDateString('pt-BR')} as ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`), margin, y);
      y += 5;
      doc.text(sanitize(`Gerado por: ${geradoPor}`), margin, y);
      y += 5;
      doc.text(sanitize(`Total de Diagnosticos: ${diagnosticos.length} | Total de Horas: ${totalHoras}h`), margin, y);
      y += 8;

      // Line separator
      doc.setDrawColor(200);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;
      doc.setTextColor(0);

      // Resumo Executivo
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Resumo Executivo (IA)', margin, y);
      y += 7;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      renderAiSection(resumo_executivo || 'Nao foi possivel gerar o resumo executivo.', 'summary', 5);
      y += 6;

      // Plano de Ação
      checkPageBreak(15);
      doc.setDrawColor(200);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;

      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text(sanitize('Plano de Acao Atualizado (IA)'), margin, y);
      y += 7;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      renderAiSection(plano_acao || 'Nao foi possivel gerar o plano de acao.', 'plan', 5);
      y += 6;

      // Histórico de Diagnósticos
      checkPageBreak(15);
      doc.setDrawColor(200);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;

      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text(sanitize('Historico de Diagnosticos'), margin, y);
      y += 8;

      diagnosticos.forEach((d, i) => {
        checkPageBreak(30);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(sanitize(`${i + 1}. ${new Date(d.data_diagnostico + 'T00:00:00').toLocaleDateString('pt-BR')} - ${d.realizado_por} (${(d as any).horas_duracao || 1}h)`), margin, y);
        y += 6;

        renderRichTextSection('Diagnostico', d.diagnostico);
        if (d.dores && d.dores.length > 0) renderPlainSection('Dores', d.dores.join(', '));
        if (d.feedbacks) renderRichTextSection('Feedbacks', d.feedbacks);
        if (d.expectativas) renderRichTextSection('Expectativas', d.expectativas);
        if (d.resultados) renderRichTextSection('Resultados', d.resultados);
        y += 2;
      });

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(sanitize(`Masi Negocios - Relatorio de Diagnosticos - Pagina ${i}/${totalPages}`), pageWidth / 2, pageHeight - 10, { align: 'center' });
      }

      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      const nomeEmpresa = mentorado.nome_empresa.replace(/\s+/g, '_').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      doc.save(`DIAGNOSTICO_MASINEGOCIOS_${nomeEmpresa}_${dd}${mm}${yyyy}.pdf`);
      toast.success('Relatório PDF gerado com sucesso!');
    } catch (err: any) {
      console.error('Erro ao gerar PDF:', err);
      toast.error(err?.message || 'Erro ao gerar relatório PDF.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  if (!mentorado) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Carregando...</div>;
  }

  // Consolidado de horas por responsável
  const horasPorResponsavel: Record<string, number> = {};
  let totalHoras = 0;
  diagnosticos.forEach(d => {
    const h = Number((d as any).horas_duracao) || 0;
    totalHoras += h;
    const resp = d.realizado_por || 'Não informado';
    horasPorResponsavel[resp] = (horasPorResponsavel[resp] || 0) + h;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/mentorados')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-4 flex-1">
          <ImageUpload
            currentUrl={(mentorado as any).logo_url}
            onUpload={async (url) => {
              await supabase.from('mentorados').update({ logo_url: url } as any).eq('id', mentorado.id);
              setMentorado({ ...mentorado, logo_url: url } as any);
            }}
            onRemove={async () => {
              await supabase.from('mentorados').update({ logo_url: null } as any).eq('id', mentorado.id);
              setMentorado({ ...mentorado, logo_url: null } as any);
            }}
            folder={`logos/${mentorado.id}`}
            size="lg"
            shape="square"
          />
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground">{mentorado.nome_empresa}</h1>
              {!mentorado.ativo ? (
                <Badge variant="destructive">Inativo</Badge>
              ) : onboardingItem ? (
                onboardingItem.status === 'concluido' ? (
                  <Badge variant="default">Ativo</Badge>
                ) : onboardingItem.status === 'nao_iniciado' ? (
                  <Badge variant="outline" className="border-amber-500 text-amber-600">Aguardando Onboarding</Badge>
                ) : (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-300">Em Onboarding</Badge>
                )
              ) : (
                <Badge variant="default">Ativo</Badge>
              )}
              {/* Diagnóstico tags */}
              {diagnosticos.length === 0 && mentorado.ativo && (
                <Badge variant="outline" className="text-[10px] text-muted-foreground">Sem diagnóstico</Badge>
              )}
              {diagnosticos.length > 0 && (() => {
                const lastDiagDate = new Date(diagnosticos[0].data_diagnostico + 'T00:00:00');
                const dias = Math.floor((Date.now() - lastDiagDate.getTime()) / (1000 * 60 * 60 * 24));
                return dias > 90 ? <Badge variant="outline" className="border-destructive text-destructive text-[10px]">Diag +90d</Badge> : null;
              })()}
              {/* Contrato status tag */}
              {(() => {
                if (contratos.length === 0) {
                  return mentorado.ativo ? <Badge variant="outline" className="border-amber-500 text-amber-600 text-[10px]">Sem Contrato</Badge> : null;
                }
                const assinado = (c: Contrato) => (c as any).zapsign_status === 'signed' || !!(c as any).link_contrato_assinado;
                const allSigned = contratos.every(assinado);
                return allSigned 
                  ? <Badge variant="outline" className="border-emerald-500 text-emerald-600 text-[10px]">Contratos Assinados</Badge>
                  : <Badge variant="outline" className="border-destructive text-destructive text-[10px]">Contrato Pendente</Badge>;
              })()}
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">Visão 360 do Mentorado</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => navigate(`/mentorados/${id}/editar`)}>Editar</Button>
      </div>

      {/* Status indicators */}
      {(() => {
        // Get mentor/consultor IDs from profiles
        const mentorIds = new Set(profiles.filter(p => p.is_mentor).map(p => p.user_id));
        const consultorIds = new Set(profiles.filter(p => p.is_consultor).map(p => p.user_id));

        // Mentor diagnostics - PAM: 3, ADVISOR: 12
        const mentorDiags = diagnosticos.filter(d => (d as any).realizado_por_user_id && mentorIds.has((d as any).realizado_por_user_id));
        const produto = (contratos.length > 0 ? contratos[0].produto_comprado : '').toUpperCase();
        const metaMentor = produto === 'PAM' ? 3 : produto === 'ADVISOR' ? 12 : 0;
        const mentorOk = metaMentor > 0 ? mentorDiags.length >= metaMentor : null;

        // Consultant diagnostics - 1 every 90 days
        const consultorDiags = diagnosticos.filter(d => (d as any).realizado_por_user_id && consultorIds.has((d as any).realizado_por_user_id));
        const lastConsultor = consultorDiags.length > 0 ? new Date(consultorDiags[0].data_diagnostico + 'T00:00:00') : null;
        const daysSinceConsultor = lastConsultor ? Math.floor((Date.now() - lastConsultor.getTime()) / (1000 * 60 * 60 * 24)) : null;
        const consultorOk = daysSinceConsultor !== null ? daysSinceConsultor <= 90 : false;
        const produtosConsultor = ['PAM', 'ADVISOR', 'FOUNDER'];
        const showConsultor = produtosConsultor.includes(produto);

        // Engagement - latest interaction
        const latestInt = tracionadorInts.length > 0 ? tracionadorInts[0] : null;
        const engajamento = latestInt?.engajamento_nivel ?? null;
        const engajado = engajamento !== null ? engajamento >= 5 : null;

        // Time remaining - 1 year from most recent contract date (contratos already sorted desc)
        const dataCompraMaisRecente = contratos.length > 0 ? new Date(contratos[0].data_compra) : null;
        const dataFim = dataCompraMaisRecente ? new Date(dataCompraMaisRecente.getTime() + 365 * 24 * 60 * 60 * 1000) : null;
        const diasRestantes = dataFim ? Math.ceil((dataFim.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

        return (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Mentor */}
            <Card className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <Stethoscope className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Mentor</span>
              </div>
              {metaMentor > 0 ? (
                <div className="flex items-center gap-2">
                  {mentorOk ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}
                  <span className="text-sm font-semibold">{mentorDiags.length}/{metaMentor}</span>
                  <span className="text-xs text-muted-foreground">diag.</span>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">N/A para {produto || '—'}</span>
              )}
            </Card>

            {/* Consultor */}
            <Card className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Consultor</span>
              </div>
              {showConsultor ? (
                <div className="flex items-center gap-2">
                  {consultorOk ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <AlertTriangle className="h-4 w-4 text-red-500" />}
                  <span className="text-sm font-semibold">
                    {daysSinceConsultor !== null ? (daysSinceConsultor <= 90 ? `${daysSinceConsultor}d atrás` : `${daysSinceConsultor}d (atrasado)`) : 'Nenhum'}
                  </span>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">N/A para {produto || '—'}</span>
              )}
            </Card>

            {/* Engajamento */}
            <Card className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Engajamento</span>
              </div>
              {engajamento !== null ? (
                <div className="flex items-center gap-2">
                  <span className={cn("text-sm font-semibold", engajado ? "text-green-600" : "text-red-500")}>
                    {engajamento}/10
                  </span>
                  <Badge variant={engajado ? "default" : "destructive"} className="text-[10px] h-5">
                    {engajado ? 'Engajado' : 'Desengajado'}
                  </Badge>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Sem registro</span>
              )}
            </Card>

            {/* Tempo restante */}
            <Card className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Vigência</span>
              </div>
              {diasRestantes !== null ? (
                <div className="flex items-center gap-2">
                  {diasRestantes > 0 ? (
                    <>
                      <span className={cn("text-sm font-semibold", diasRestantes <= 60 ? "text-amber-500" : "text-foreground")}>
                        {diasRestantes} dias
                      </span>
                      <span className="text-xs text-muted-foreground">restantes</span>
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-red-500">Expirado</span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Sem data</span>
              )}
            </Card>
          </div>
        );
      })()}

      <Tabs defaultValue="dados" className="space-y-4">
        <div className="overflow-x-auto pb-2">
          <TabsList className="flex h-auto min-w-max flex-nowrap justify-start gap-2 rounded-base border border-white bg-white/70 p-2">
            <TabsTrigger className="min-h-10 rounded-base px-4" value="dados">Dados</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="socios">Quadro Societário</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="contrato">Contrato</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="onboarding">Onboarding</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="diagnostico">Diagnóstico</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="aniversariantes">Aniversariantes</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="tracionadores">Tracionadores</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="demandas">Demandas</TabsTrigger>
            <TabsTrigger value="financeiro" className="min-h-10 rounded-base px-4 flex items-center gap-1"><DollarSign className="h-3 w-3" />Financeiro</TabsTrigger>
            <TabsTrigger className="min-h-10 rounded-base px-4" value="anexos">Anexos</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="dados" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Informações da Empresa</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <InfoRow label="CNPJ" value={mentorado.cnpj} />
              <InfoRow label="Faturamento Anual" value={mentorado.faturamento_anual ? `R$ ${Number(mentorado.faturamento_anual).toLocaleString('pt-BR')}` : '-'} />
              <InfoRow label="Colaboradores" value={mentorado.quantidade_colaboradores?.toString() || '-'} />
              <InfoRow label="Email" value={mentorado.email} />
              <InfoRow label="Telefone" value={mentorado.telefone} />
              <InfoRow label="Endereço" value={mentorado.endereco} />
              {mentorado.link_drive && (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground w-32 shrink-0">Drive</span>
                  <a href={mentorado.link_drive} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                    Abrir pasta <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {!mentorado.ativo && mentorado.tipo_desativacao && (
            <Card className="border-destructive/30">
              <CardHeader><CardTitle className="text-base text-destructive">Desativação</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <InfoRow label="Tipo" value={mentorado.tipo_desativacao} />
                <InfoRow label="Data" value={mentorado.data_desativacao ? new Date(mentorado.data_desativacao).toLocaleDateString('pt-BR') : '-'} />
                <InfoRow label="Motivo" value={mentorado.motivo_desativacao || '-'} />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="socios" className="space-y-4">
          {socios.length === 0 ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhum sócio cadastrado</CardContent></Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {socios.map(s => (
                <Card key={s.id}>
                  <CardContent className="pt-5 space-y-2">
                    <div className="flex items-start gap-3">
                      <ImageUpload
                        currentUrl={(s as any).foto_url}
                        onUpload={async (url) => {
                          await supabase.from('socios').update({ foto_url: url } as any).eq('id', s.id);
                          setSocios(prev => prev.map(sc => sc.id === s.id ? { ...sc, foto_url: url } as any : sc));
                        }}
                        onRemove={async () => {
                          await supabase.from('socios').update({ foto_url: null } as any).eq('id', s.id);
                          setSocios(prev => prev.map(sc => sc.id === s.id ? { ...sc, foto_url: null } as any : sc));
                        }}
                        folder={`socios/${s.id}`}
                        size="sm"
                        shape="circle"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{s.nome}</h3>
                          {s.tomador_decisao && <Badge variant="secondary">Tomador de Decisão</Badge>}
                          {s.fundador && <Badge variant="outline">Fundador</Badge>}
                        </div>
                        {s.relacao && <p className="text-xs text-muted-foreground">{s.relacao}{s.cargo ? ` · ${s.cargo}` : ''}</p>}
                        <p className="text-sm text-muted-foreground">{s.email} · {s.telefone}</p>
                        {s.data_aniversario && (
                          <p className="text-sm text-muted-foreground">Aniversário: {new Date(s.data_aniversario).toLocaleDateString('pt-BR')}</p>
                        )}
                        {s.hobbies && s.hobbies.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {s.hobbies.map(h => <Badge key={h} variant="outline" className="text-xs">{h}</Badge>)}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="contrato" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setShowContratoForm(!showContratoForm); setEditingContratoId(null); setContratoForm(emptyContratoForm); }}>
              <Plus className="mr-2 h-4 w-4" /> Nova Condição Comercial
            </Button>
          </div>

          {showContratoForm && (
            <Card>
              <CardHeader><CardTitle className="text-base">{editingContratoId ? 'Editar Condição Comercial' : 'Nova Condição Comercial'}</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSaveContrato} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Produto Comprado *</Label>
                      <Select value={contratoForm.produto_comprado} onValueChange={v => setContratoForm(p => ({ ...p, produto_comprado: v }))}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {PRODUTOS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Data da Compra *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !contratoForm.data_compra && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {contratoForm.data_compra ? format(parse(contratoForm.data_compra, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : "Selecione a data"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={contratoForm.data_compra ? parse(contratoForm.data_compra, 'yyyy-MM-dd', new Date()) : undefined} onSelect={d => d && setContratoForm(p => ({ ...p, data_compra: format(d, 'yyyy-MM-dd') }))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Valor Pago (R$) *</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                        <Input className="pl-10" value={contratoForm.valor_pago} onChange={e => { const display = maskCurrency(e.target.value); setContratoForm(p => ({ ...p, valor_pago: unmaskCurrency(e.target.value) })); }} required placeholder="0,00" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Forma de Pagamento *</Label>
                      <Select value={contratoForm.forma_pagamento} onValueChange={v => setContratoForm(p => ({ ...p, forma_pagamento: v }))}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {FORMAS_PAGAMENTO.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Condição Comercial</Label>
                      <Textarea value={contratoForm.condicao_comercial} onChange={e => setContratoForm(p => ({ ...p, condicao_comercial: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Condição Especial</Label>
                      <Input value={contratoForm.condicao_especial} onChange={e => setContratoForm(p => ({ ...p, condicao_especial: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Condição de Cancelamento</Label>
                      <Input value={contratoForm.condicao_cancelamento} onChange={e => setContratoForm(p => ({ ...p, condicao_cancelamento: e.target.value }))} />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Observações</Label>
                      <Textarea value={contratoForm.observacoes} onChange={e => setContratoForm(p => ({ ...p, observacoes: e.target.value }))} />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Link do Contrato Assinado (Drive)</Label>
                      <Input value={contratoForm.link_contrato_assinado} onChange={e => setContratoForm(p => ({ ...p, link_contrato_assinado: e.target.value }))} placeholder="Cole o link do contrato assinado no Drive" />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Token do Documento ZapSign</Label>
                      <Input value={contratoForm.zapsign_doc_token} onChange={e => setContratoForm(p => ({ ...p, zapsign_doc_token: e.target.value }))} placeholder="Cole o token do documento do ZapSign" />
                      <p className="text-xs text-muted-foreground">Encontre o token na URL do documento no ZapSign</p>
                    </div>
                  </div>
                  <div className="flex gap-3 justify-end">
                    <Button type="button" variant="outline" onClick={() => { setShowContratoForm(false); setEditingContratoId(null); setContratoForm(emptyContratoForm); }}>Cancelar</Button>
                    <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : editingContratoId ? 'Atualizar' : 'Salvar'}</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {!showContratoForm && (contratos.length === 0 ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhuma condição comercial registrada</CardContent></Card>
          ) : (
            contratos.map(c => (
              <Card key={c.id}>
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <p className="font-semibold text-foreground">{c.produto_comprado}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Compra em {new Date(c.data_compra).toLocaleDateString('pt-BR')} · R$ {Number(c.valor_pago).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} · {c.forma_pagamento}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setViewingContrato(c)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => startEditContrato(c)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteContrato(c.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    {c.condicao_comercial && <div><strong>Condição Comercial:</strong> {c.condicao_comercial}</div>}
                    {c.condicao_especial && <div><strong>Condição Especial:</strong> {c.condicao_especial}</div>}
                    {c.condicao_cancelamento && <div><strong>Cond. Cancelamento:</strong> {c.condicao_cancelamento}</div>}
                    {c.observacoes && <div><strong>Observações:</strong> {c.observacoes}</div>}
                    {(c as any).link_contrato_assinado && (
                      <div className="flex items-center gap-1">
                        <strong>Contrato Assinado:</strong>
                        <a href={(c as any).link_contrato_assinado} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                          Abrir no Drive <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                    {/* ZapSign Status */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong>ZapSign:</strong>
                      {(c as any).zapsign_doc_token ? (
                        <>
                          {getZapsignStatusBadge((c as any).zapsign_status)}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 gap-1"
                            disabled={zapsignLoading[c.id]}
                            onClick={() => fetchZapsignStatus(c.id, (c as any).zapsign_doc_token)}
                          >
                            <RefreshCw className={cn("h-3 w-3", zapsignLoading[c.id] && "animate-spin")} />
                            Atualizar
                          </Button>
                          {(c as any).zapsign_url && (
                            <a href={(c as any).zapsign_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1 text-xs">
                              Abrir no ZapSign <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Não vinculado</span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 gap-1 text-xs"
                            onClick={() => { setShowZapsignLink(c.id); setZapsignTokenInput(''); }}
                          >
                            <Link2 className="h-3 w-3" /> Vincular
                          </Button>
                        </div>
                      )}
                    </div>
                    {showZapsignLink === c.id && (
                      <div className="flex items-center gap-2 p-2 rounded-md border bg-muted/30">
                        <Input
                          className="h-8 text-xs flex-1"
                          placeholder="Token do documento ZapSign"
                          value={zapsignTokenInput}
                          onChange={e => setZapsignTokenInput(e.target.value)}
                        />
                        <Button size="sm" className="h-8" disabled={zapsignLinking} onClick={() => linkZapsignDoc(c.id)}>
                          {zapsignLinking ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Vincular'}
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8" onClick={() => setShowZapsignLink(null)}>Cancelar</Button>
                      </div>
                    )}
                    {/* Bonus Section */}
                    <ContratoBonusSection contratoId={c.id} mentoradoId={c.mentorado_id} />
                  </div>
                </CardContent>
              </Card>
            ))
          ))}
        </TabsContent>

        <TabsContent value="onboarding" className="space-y-4">
          {!onboardingItem ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">Nenhum onboarding cadastrado para este mentorado</CardContent></Card>
          ) : (() => {
            const item = onboardingItem;
            const boasVindasAtividades = item.atividades.filter(a => a.status === 'boas_vindas_contrato');
            const ativacaoAtividades = item.atividades.filter(a => a.status === 'ativacao_programa');

            // Detect diagnostico_inicial and mentoria_inicial from diagnosticos table using profiles
            const mentorIdsRender = new Set(profiles.filter(pr => pr.is_mentor).map(pr => pr.user_id));
            const consultorIdsRender = new Set(profiles.filter(pr => pr.is_consultor).map(pr => pr.user_id));
            const hasConsultorDiag = diagnosticos.some(d => (d as any).realizado_por_user_id && consultorIdsRender.has((d as any).realizado_por_user_id));
            const hasMentorDiag = diagnosticos.some(d => (d as any).realizado_por_user_id && mentorIdsRender.has((d as any).realizado_por_user_id));

            const phases = [
              { key: 'nao_iniciado', label: 'Não Iniciado', atividades: [] as typeof item.atividades },
              { key: 'boas_vindas_contrato', label: 'Boas-vindas e Contrato', atividades: boasVindasAtividades },
              { key: 'ativacao_programa', label: 'Ativação no Programa', atividades: ativacaoAtividades },
              { key: 'diagnostico_inicial', label: 'Diag. Consultor', atividades: [] as typeof item.atividades },
              { key: 'mentoria_inicial', label: 'Mentoria Mentor', atividades: [] as typeof item.atividades },
              { key: 'concluido', label: 'Concluído', atividades: [] as typeof item.atividades },
            ];

            const currentIdx = STATUS_ORDER.indexOf(item.status);

            const computeStatus = (atividades: typeof item.atividades) => {
              const bv = atividades.filter(a => a.status === 'boas_vindas_contrato');
              const at = atividades.filter(a => a.status === 'ativacao_programa');
              const allBvDone = bv.length > 0 && bv.every(a => a.concluida);
              const allAtDone = at.length > 0 && at.every(a => a.concluida);
              const anyStarted = atividades.some(a => a.concluida);

              if (allBvDone && allAtDone && hasConsultorDiag && hasMentorDiag) return { status: 'concluido', fase: 'ativado' };
              if (allBvDone && allAtDone && hasConsultorDiag) return { status: 'mentoria_inicial', fase: 'onboarding' };
              if (allBvDone && allAtDone) return { status: 'diagnostico_inicial', fase: 'onboarding' };
              if (allBvDone) return { status: 'ativacao_programa', fase: 'onboarding' };
              if (anyStarted) return { status: 'boas_vindas_contrato', fase: 'onboarding' };
              return { status: 'nao_iniciado', fase: 'onboarding' };
            };

            const syncOnboardingStatus = async (atividades: typeof item.atividades) => {
              const { status: newStatus, fase: newFase } = computeStatus(atividades);
              // Always update and reload to ensure UI is in sync
              const { error: syncErr } = await supabase.from('onboarding').update({ status: newStatus, fase: newFase }).eq('id', item.onboarding_id);
              if (syncErr) {
                console.error('Erro ao sincronizar onboarding status:', syncErr);
              }
              // Always reload to reflect the correct stepper state
              loadData();
            };

            const toggleAtividade = async (atividadeId: string, concluida: boolean) => {
              const newAtividades = item.atividades.map(a => a.id === atividadeId ? { ...a, concluida } : a);
              setOnboardingItem(prev => prev ? { ...prev, atividades: newAtividades } : prev);
              const { error } = await supabase.from('onboarding_atividades').update({ concluida, concluida_em: concluida ? new Date().toISOString() : null }).eq('id', atividadeId);
              if (error) {
                toast.error('Erro ao atualizar atividade');
                setOnboardingItem(prev => prev ? { ...prev, atividades: prev.atividades.map(a => a.id === atividadeId ? { ...a, concluida: !concluida } : a) } : prev);
              } else {
                await syncOnboardingStatus(newAtividades);
              }
            };

            const toggleAllAtividades = async (phaseKey: string, marcar: boolean) => {
              if (!onboardingItem) return;
              const ids = onboardingItem.atividades.filter(a => a.status === phaseKey).map(a => a.id);
              if (ids.length === 0) return;
              const newAtividades = onboardingItem.atividades.map(a => ids.includes(a.id) ? { ...a, concluida: marcar } : a);
              setOnboardingItem(prev => prev ? { ...prev, atividades: newAtividades } : prev);
              const { error } = await supabase.from('onboarding_atividades').update({ concluida: marcar, concluida_em: marcar ? new Date().toISOString() : null }).in('id', ids);
              if (error) {
                toast.error('Erro ao atualizar atividades');
                loadData();
              } else {
                await syncOnboardingStatus(newAtividades);
              }
            };

            return (
              <div className="space-y-6">
                {/* Journey Stepper - 6 stages */}
                <Card>
                  <CardContent className="pt-6 pb-4">
                    <div className="flex items-center justify-between mb-2">
                      {phases.map((phase, idx) => {
                        const isCompleted = idx < currentIdx || (idx === currentIdx && item.status === 'concluido');
                        const isCurrent = idx === currentIdx && item.status !== 'concluido';
                        const isFuture = idx > currentIdx;
                        const phaseAtividades = phase.atividades;
                        const doneCount = phaseAtividades.filter(a => a.concluida).length;
                        const totalCount = phaseAtividades.length;

                        // For diagnostic/mentoria phases, show check based on actual data
                        const isDiagPhaseComplete = phase.key === 'diagnostico_inicial' && hasConsultorDiag;
                        const isMentoriaPhaseComplete = phase.key === 'mentoria_inicial' && hasMentorDiag;
                        const phaseComplete = isCompleted || isDiagPhaseComplete || isMentoriaPhaseComplete;

                        return (
                          <div key={phase.key} className="flex items-center flex-1">
                            <div className="flex flex-col items-center flex-1">
                              <div
                                className={cn(
                                  "w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all border-2",
                                  phaseComplete && "bg-primary border-primary text-primary-foreground",
                                  isCurrent && !phaseComplete && "bg-primary/10 border-primary text-primary ring-4 ring-primary/20",
                                  isFuture && !phaseComplete && "bg-muted border-border text-muted-foreground"
                                )}
                              >
                                {phaseComplete ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                              </div>
                              <span className={cn(
                                "text-[10px] mt-1.5 text-center font-medium leading-tight max-w-[80px]",
                                isCurrent ? "text-primary" : phaseComplete ? "text-foreground" : "text-muted-foreground"
                              )}>
                                {phase.label}
                              </span>
                              {totalCount > 0 && (
                                <span className={cn(
                                  "text-[10px] mt-0.5",
                                  doneCount === totalCount ? "text-primary" : "text-muted-foreground"
                                )}>
                                  {doneCount}/{totalCount}
                                </span>
                              )}
                              {(phase.key === 'diagnostico_inicial') && (
                                <span className={cn("text-[10px] mt-0.5", hasConsultorDiag ? "text-primary" : "text-muted-foreground")}>
                                  {hasConsultorDiag ? '✓ Realizado' : 'Pendente'}
                                </span>
                              )}
                              {(phase.key === 'mentoria_inicial') && (
                                <span className={cn("text-[10px] mt-0.5", hasMentorDiag ? "text-primary" : "text-muted-foreground")}>
                                  {hasMentorDiag ? '✓ Realizado' : 'Pendente'}
                                </span>
                              )}
                            </div>
                            {idx < phases.length - 1 && (
                              <div className={cn(
                                "h-0.5 flex-1 mx-1 -mt-6 rounded-full transition-colors",
                                idx < currentIdx ? "bg-primary" : "bg-border"
                              )} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Phase Details Cards - checklist phases */}
                {[
                  { key: 'boas_vindas_contrato', label: 'Boas-vindas e Contrato', atividades: boasVindasAtividades, stepIdx: 2 },
                  { key: 'ativacao_programa', label: 'Ativação no Programa', atividades: ativacaoAtividades, stepIdx: 3 },
                ].map((phase) => {
                  const doneCount = phase.atividades.filter(a => a.concluida).length;
                  const totalCount = phase.atividades.length;
                  const allDone = doneCount === totalCount && totalCount > 0;
                  const currentStatusIdx = STATUS_ORDER.indexOf(item.status);
                  const phaseStatusIdx = STATUS_ORDER.indexOf(phase.key);
                  const isActive = item.status === phase.key || (item.status === 'nao_iniciado' && phase.key === 'boas_vindas_contrato');
                  const isPast = currentStatusIdx > phaseStatusIdx;
                  const isFuture = !isActive && currentStatusIdx < phaseStatusIdx;
                  const progressPct = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

                  return (
                    <Card key={phase.key} className={cn(
                      "transition-all",
                      isActive && "ring-2 ring-primary/30 border-primary/50",
                      isPast && allDone && "opacity-75",
                    )}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold",
                              allDone ? "bg-primary text-primary-foreground" : isActive ? "bg-primary/10 text-primary border-2 border-primary" : "bg-muted text-muted-foreground"
                            )}>
                              {allDone ? <CheckCircle2 className="h-4 w-4" /> : phase.stepIdx}
                            </div>
                            <div>
                              <CardTitle className="text-sm">{phase.label}</CardTitle>
                              <p className="text-xs text-muted-foreground mt-0.5">{doneCount} de {totalCount} atividades concluídas</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {!isFuture && !allDone && (
                              <Button variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => toggleAllAtividades(phase.key, true)}>
                                Marcar todos
                              </Button>
                            )}
                            {!isFuture && allDone && (
                              <Button variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => toggleAllAtividades(phase.key, false)}>
                                Desmarcar todos
                              </Button>
                            )}
                            <Badge variant={allDone ? 'default' : isActive ? 'secondary' : 'outline'} className="text-xs">
                              {allDone ? 'Concluída' : isActive ? 'Em andamento' : isFuture ? 'Pendente' : 'Em andamento'}
                            </Badge>
                          </div>
                        </div>
                        <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-500"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-1">
                          {phase.atividades.map((a) => (
                            <label
                              key={a.id}
                              className={cn(
                                "flex items-center gap-3 py-2 px-3 rounded-lg cursor-pointer transition-colors",
                                a.concluida ? "bg-muted/50" : "hover:bg-muted/30",
                                isFuture && !a.concluida && "opacity-50"
                              )}
                            >
                              <Checkbox
                                checked={a.concluida}
                                onCheckedChange={(v) => toggleAtividade(a.id, !!v)}
                                disabled={isFuture}
                              />
                              <span className={cn(
                                "text-sm flex-1",
                                a.concluida ? "line-through text-muted-foreground" : "text-foreground"
                              )}>
                                {a.atividade}
                              </span>
                              {a.concluida && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                            </label>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}

                {/* Diagnostic & Mentoring status cards */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Card className={cn(hasConsultorDiag && "border-primary/50")}>
                    <CardContent className="pt-5 space-y-2">
                      <div className="flex items-center gap-3">
                        <Stethoscope className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Diagnóstico Inicial com Consultor</p>
                          <p className="text-xs text-muted-foreground">
                            {(() => {
                              const consultorIdsHc = new Set(profiles.filter(p => p.is_consultor).map(p => p.user_id));
                              const cnt = diagnosticos.filter(d => (d as any).realizado_por_user_id && consultorIdsHc.has((d as any).realizado_por_user_id)).length;
                              return hasConsultorDiag ? `✓ Realizado (${cnt} sessão(ões))` : 'Aguardando primeiro diagnóstico com consultor';
                            })()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className={cn(hasMentorDiag && "border-primary/50")}>
                    <CardContent className="pt-5 space-y-2">
                      <div className="flex items-center gap-3">
                        <Stethoscope className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Mentoria Inicial com Mentor</p>
                          <p className="text-xs text-muted-foreground">{(() => {
                            const mentorIdsOnb = new Set(profiles.filter(p => p.is_mentor).map(p => p.user_id));
                            const mentorDiagsOnb = diagnosticos.filter(d => (d as any).realizado_por_user_id && mentorIdsOnb.has((d as any).realizado_por_user_id));
                            return hasMentorDiag
                              ? `✓ Realizado (${mentorDiagsOnb.length} sessão(ões))`
                              : 'Aguardando primeira mentoria com Mentor';
                          })()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            );
          })()}
        </TabsContent>

        <TabsContent value="diagnostico" className="space-y-4">
          {/* Meta de Diagnósticos com Mentor */}
          {(() => {
            const produtosContrato = contratos.map(c => c.produto_comprado);
            const metaProduto = produtosContrato.includes('ADVISOR') ? { produto: 'ADVISOR', meta: 12 }
              : produtosContrato.includes('PAM') ? { produto: 'PAM', meta: 3 } : null;
            if (!metaProduto) return null;
            const mentorIdsLocal = new Set(profiles.filter(p => p.is_mentor).map(p => p.user_id));
            const mentorDiagsLocal = diagnosticos.filter(d => (d as any).realizado_por_user_id && mentorIdsLocal.has((d as any).realizado_por_user_id));
            const mentorCount = mentorDiagsLocal.length;
            const pct = Math.min(100, (mentorCount / metaProduto.meta) * 100);
            const atingiu = mentorCount >= metaProduto.meta;
            return (
              <Card className={atingiu ? 'border-success/30' : 'border-warning/30'}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-primary" />
                      <span className="text-sm font-semibold">Meta de Diagnósticos com Mentor</span>
                      <Badge variant="outline" className="text-xs">{metaProduto.produto}</Badge>
                    </div>
                    <Badge variant={atingiu ? 'default' : 'secondary'} className={atingiu ? 'bg-success text-success-foreground' : ''}>
                      {atingiu ? 'Meta Atingida' : `${mentorCount}/${metaProduto.meta}`}
                    </Badge>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${atingiu ? 'bg-success' : 'bg-warning'}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {mentorCount} de {metaProduto.meta} diagnósticos realizados
                  </p>
                </CardContent>
              </Card>
            );
          })()}

          {/* Meta de Diagnósticos com Consultor */}
          {(() => {
            const produtosContrato = contratos.map(c => c.produto_comprado);
            const hasConsultor = produtosContrato.some(p => ['PAM', 'ADVISOR', 'FOUNDER'].includes(p));
            if (!hasConsultor) return null;
            const consultorIdsLocal = new Set(profiles.filter(p => p.is_consultor).map(p => p.user_id));
            const consultorDiagsLocal = diagnosticos.filter(d => (d as any).realizado_por_user_id && consultorIdsLocal.has((d as any).realizado_por_user_id));
            const lastConsultorLocal = consultorDiagsLocal.length > 0
              ? consultorDiagsLocal.reduce((latest, d) => {
                  const dt = new Date(d.data_diagnostico + 'T00:00:00');
                  return dt > latest ? dt : latest;
                }, new Date(0))
              : null;
            const now = new Date();
            const diasDesdeUltimo = lastConsultorLocal ? Math.floor((now.getTime() - lastConsultorLocal.getTime()) / (1000 * 60 * 60 * 24)) : null;
            const emDia = diasDesdeUltimo !== null && diasDesdeUltimo <= 90;
            const produtoConsultor = produtosContrato.find(p => ['PAM', 'ADVISOR', 'FOUNDER'].includes(p)) || '';
            return (
              <Card className={emDia ? 'border-success/30' : 'border-warning/30'}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-accent-foreground" />
                      <span className="text-sm font-semibold">Meta de Diagnósticos com Consultor</span>
                      <Badge variant="outline" className="text-xs">{produtoConsultor}</Badge>
                    </div>
                    <Badge variant={emDia ? 'default' : 'secondary'} className={emDia ? 'bg-success text-success-foreground' : ''}>
                      {emDia ? 'Em dia' : diasDesdeUltimo !== null ? `Atrasado (${diasDesdeUltimo}d)` : 'Sem diagnóstico'}
                    </Badge>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${emDia ? 'bg-success' : 'bg-warning'}`}
                      style={{ width: emDia ? '100%' : diasDesdeUltimo !== null ? `${Math.max(5, 100 - ((diasDesdeUltimo - 90) / 90) * 100)}%` : '0%' }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {diasDesdeUltimo !== null
                      ? `Último diagnóstico há ${diasDesdeUltimo} dias · Meta: 1 a cada 90 dias`
                      : 'Nenhum diagnóstico realizado · Meta: 1 a cada 90 dias'}
                  </p>
                </CardContent>
              </Card>
            );
          })()}

          {/* Consolidado de horas */}
          {diagnosticos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Consolidado de Horas em Diagnóstico
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-lg bg-muted/50 p-4 text-center">
                    <p className="text-2xl font-bold tabular-nums">{totalHoras}h</p>
                    <p className="text-xs text-muted-foreground mt-1">Total de horas</p>
                  </div>
                  {Object.entries(horasPorResponsavel).sort((a, b) => b[1] - a[1]).map(([resp, horas]) => (
                    <div key={resp} className="rounded-lg border p-4 flex items-center justify-between">
                      <span className="text-sm font-medium truncate">{resp}</span>
                      <span className="text-lg font-bold tabular-nums text-primary shrink-0 ml-2">{horas}h</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}


          <div className="flex justify-end gap-2">
            {diagnosticos.length > 0 && (
              <Button variant="outline" onClick={generateDiagnosticoPdf} disabled={generatingPdf}>
                {generatingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                {generatingPdf ? 'Gerando...' : 'Gerar Relatório PDF'}
              </Button>
            )}
            <Button onClick={() => { setShowDiagForm(!showDiagForm); setEditingDiagId(null); setDiagForm(emptyDiagForm); }}>
              <Plus className="mr-2 h-4 w-4" /> Novo Diagnóstico
            </Button>
          </div>

          {showDiagForm && (
            <Card>
              <CardHeader><CardTitle className="text-base">{editingDiagId ? 'Editar Diagnóstico' : 'Registrar Diagnóstico'}</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSaveDiag} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Data do Diagnóstico *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !diagForm.data_diagnostico && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {diagForm.data_diagnostico ? format(parse(diagForm.data_diagnostico, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : "Selecione a data"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={diagForm.data_diagnostico ? parse(diagForm.data_diagnostico, 'yyyy-MM-dd', new Date()) : undefined} onSelect={d => d && setDiagForm(p => ({ ...p, data_diagnostico: format(d, 'yyyy-MM-dd') }))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Duração (horas) *</Label>
                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="icon" className="h-10 w-10 shrink-0"
                          onClick={() => setDiagForm(p => ({ ...p, horas_duracao: Math.max(0.5, p.horas_duracao - 0.5) }))}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input type="number" min="0.5" step="0.5" className="text-center"
                          value={diagForm.horas_duracao}
                          onChange={e => setDiagForm(p => ({ ...p, horas_duracao: Math.max(0.5, Number(e.target.value) || 0.5) }))} required />
                        <Button type="button" variant="outline" size="icon" className="h-10 w-10 shrink-0"
                          onClick={() => setDiagForm(p => ({ ...p, horas_duracao: p.horas_duracao + 0.5 }))}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Realizado por *</Label>
                      <Select
                        value={diagForm.realizado_por_user_id}
                        onValueChange={v => {
                          const prof = profiles.find(p => p.user_id === v);
                          setDiagForm(p => ({
                            ...p,
                            realizado_por_user_id: v,
                            realizado_por: prof?.display_name || '',
                          }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o responsável" />
                        </SelectTrigger>
                        <SelectContent>
                          {profiles
                            .filter(p => p.is_mentor || p.is_consultor)
                            .map(p => (
                              <SelectItem key={p.user_id} value={p.user_id}>
                                {p.display_name} {p.is_mentor && p.is_consultor ? '(Mentor/Consultor)' : p.is_mentor ? '(Mentor)' : '(Consultor)'}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Diagnóstico *</Label>
                    <RichTextEditor value={diagForm.diagnostico} onChange={v => setDiagForm(p => ({ ...p, diagnostico: v }))} placeholder="Descreva o diagnóstico..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Feedbacks</Label>
                    <RichTextEditor value={diagForm.feedbacks} onChange={v => setDiagForm(p => ({ ...p, feedbacks: v }))} placeholder="Feedbacks recebidos..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Expectativas</Label>
                    <RichTextEditor value={diagForm.expectativas} onChange={v => setDiagForm(p => ({ ...p, expectativas: v }))} placeholder="Expectativas do mentorado..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Resultados no momento</Label>
                    <RichTextEditor value={diagForm.resultados} onChange={v => setDiagForm(p => ({ ...p, resultados: v }))} placeholder="Resultados alcançados..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Link da Gravação / Transcrição</Label>
                    <Input type="url" value={diagForm.link_gravacao} onChange={e => setDiagForm(p => ({ ...p, link_gravacao: e.target.value }))} placeholder="https://..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Dores</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {DORES_OPTIONS.map(d => (
                        <label key={d} className="flex items-center gap-2 text-xs cursor-pointer">
                          <Checkbox
                            checked={diagForm.dores.includes(d)}
                            onCheckedChange={(checked) => {
                              setDiagForm(p => ({
                                ...p,
                                dores: checked ? [...p.dores, d] : p.dores.filter(x => x !== d)
                              }));
                            }}
                          />
                          {d}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3 justify-end">
                    <Button type="button" variant="outline" onClick={() => { setShowDiagForm(false); setEditingDiagId(null); setDiagForm(emptyDiagForm); }}>Cancelar</Button>
                    <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : editingDiagId ? 'Atualizar Diagnóstico' : 'Salvar Diagnóstico'}</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {diagnosticos.length === 0 && !showDiagForm ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhum diagnóstico registrado</CardContent></Card>
          ) : (
            diagnosticos.map(d => (
              <Card key={d.id}>
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">
                        {new Date(d.data_diagnostico + 'T00:00:00').toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Realizado por: {d.realizado_por}
                        {(d as any).horas_duracao ? ` · ${(d as any).horas_duracao}h` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setViewingDiag(d)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => startEditDiag(d)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Registrado em {new Date(d.data_registro).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div><strong>Diagnóstico:</strong> <RichTextDisplay content={d.diagnostico} /></div>
                    {d.feedbacks && <div><strong>Feedbacks:</strong> <RichTextDisplay content={d.feedbacks} /></div>}
                    {d.expectativas && <div><strong>Expectativas:</strong> <RichTextDisplay content={d.expectativas} /></div>}
                    {d.resultados && <div><strong>Resultados:</strong> <RichTextDisplay content={d.resultados} /></div>}
                    {(d as any).link_gravacao && (
                      <div>
                        <strong>Gravação/Transcrição:</strong>{' '}
                        <a href={(d as any).link_gravacao} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                          Abrir link <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                    {d.dores && d.dores.length > 0 && (
                      <div>
                        <strong>Dores:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {d.dores.map(dor => <Badge key={dor} variant="outline" className="text-xs">{dor}</Badge>)}
                        </div>
                      </div>
                     )}
                     {/* Anexos do diagnóstico */}
                     <div className="pt-2 border-t">
                       <FileAttachments mentoradoId={id!} diagnosticoId={d.id} title="Anexos do Diagnóstico" />
                     </div>
                   </div>
                 </CardContent>
               </Card>
             ))
           )}
         </TabsContent>

        <TabsContent value="aniversariantes" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setShowAnivForm(!showAnivForm); setAnivFormSocioId(''); setAnivForm({ brinde_enviado: false, descricao_brinde: '', valor_brinde: '', mensagem_whatsapp: false, observacoes: '' }); }}>
              <Plus className="mr-2 h-4 w-4" /> Novo Registro
            </Button>
          </div>

          {showAnivForm && (
            <Card>
              <CardHeader><CardTitle className="text-base">Novo Registro de Aniversário</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Sócio *</Label>
                  <Select value={anivFormSocioId} onValueChange={setAnivFormSocioId}>
                    <SelectTrigger><SelectValue placeholder="Selecione o sócio..." /></SelectTrigger>
                    <SelectContent>
                      {socios.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox checked={anivForm.brinde_enviado} onCheckedChange={(c) => setAnivForm(p => ({ ...p, brinde_enviado: !!c }))} />
                  <Label>Brinde Enviado</Label>
                </div>
                {anivForm.brinde_enviado && (
                  <>
                    <div className="space-y-2">
                      <Label>Descrição do Brinde</Label>
                      <Input value={anivForm.descricao_brinde} onChange={e => setAnivForm(p => ({ ...p, descricao_brinde: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Valor (R$)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                        <Input className="pl-10" value={anivForm.valor_brinde} onChange={e => { const display = maskCurrency(e.target.value); setAnivForm(p => ({ ...p, valor_brinde: unmaskCurrency(e.target.value) })); }} placeholder="0,00" />
                      </div>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-3">
                  <Checkbox checked={anivForm.mensagem_whatsapp} onCheckedChange={(c) => setAnivForm(p => ({ ...p, mensagem_whatsapp: !!c }))} />
                  <Label>Mensagem WhatsApp Enviada</Label>
                </div>
                <div className="space-y-2">
                  <Label>Observações</Label>
                  <Textarea value={anivForm.observacoes} onChange={e => setAnivForm(p => ({ ...p, observacoes: e.target.value }))} />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setShowAnivForm(false)}>Cancelar</Button>
                  <Button onClick={handleSaveAniv} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {anivRegistros.length === 0 && !showAnivForm ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhum registro de aniversário encontrado para este ano</CardContent></Card>
          ) : (
            anivRegistros.map(r => (
              <Card key={r.id}>
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gift className="h-4 w-4 text-rose-500" />
                      <h3 className="font-semibold text-foreground">{(r as any).socio_nome}</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setViewingAniv(r)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => startEditAniv(r)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant={r.brinde_enviado ? 'default' : 'outline'}>{r.brinde_enviado ? 'Brinde Enviado' : 'Sem Brinde'}</Badge>
                      <Badge variant={r.mensagem_whatsapp ? 'default' : 'outline'}>{r.mensagem_whatsapp ? 'WhatsApp Enviado' : 'Sem WhatsApp'}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="tracionadores" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setShowTrForm(!showTrForm); setEditingTrId(null); setTrForm(emptyTrForm); }}>
              <Plus className="mr-2 h-4 w-4" /> Nova Interação
            </Button>
          </div>

          {showTrForm && (
            <Card>
              <CardHeader><CardTitle className="text-base">{editingTrId ? 'Editar Interação' : 'Nova Interação'}</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSaveTr} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Data *</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !trForm.data_interacao && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {trForm.data_interacao ? format(parse(trForm.data_interacao, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : "Selecione a data"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={trForm.data_interacao ? parse(trForm.data_interacao, 'yyyy-MM-dd', new Date()) : undefined} onSelect={d => d && setTrForm(p => ({ ...p, data_interacao: format(d, 'yyyy-MM-dd') }))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Hora</Label>
                      <Input type="time" value={trForm.hora_interacao} onChange={e => setTrForm(p => ({ ...p, hora_interacao: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Tracionador *</Label>
                      <Select value={trForm.tracionador_nome} onValueChange={v => setTrForm(p => ({ ...p, tracionador_nome: v }))}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {profiles.map(pr => (
                            <SelectItem key={pr.user_id} value={pr.display_name!}>{pr.display_name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tipo *</Label>
                      <Select value={trForm.tipo} onValueChange={v => setTrForm(p => ({ ...p, tipo: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {TIPOS_ACIONAMENTO.map(t => <SelectItem key={t} value={t}>{t === 'acionou' ? 'Acionou' : t === 'foi_acionado' ? 'Foi Acionado' : t === 'encontro_grupo' ? 'Encontro em Grupo' : 'Workshop'}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tema *</Label>
                      <Select value={trForm.tema} onValueChange={v => setTrForm(p => ({ ...p, tema: v }))}>
                        <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                        <SelectContent>
                          {TEMAS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Engajamento: {trForm.engajamento_nivel}</Label>
                      <div className="flex items-center gap-3 pt-1">
                        <span className="text-xs text-muted-foreground">0</span>
                        <Slider min={0} max={10} step={1} value={[trForm.engajamento_nivel]} onValueChange={([v]) => setTrForm(p => ({ ...p, engajamento_nivel: v }))} />
                        <span className="text-xs text-muted-foreground">10</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Descritivo</Label>
                    <Textarea value={trForm.descritivo} onChange={e => setTrForm(p => ({ ...p, descritivo: e.target.value }))} rows={3} />
                  </div>
                  <div className="flex gap-3 justify-end">
                    <Button type="button" variant="outline" onClick={() => { setShowTrForm(false); setEditingTrId(null); setTrForm(emptyTrForm); }}>Cancelar</Button>
                    <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : editingTrId ? 'Atualizar' : 'Salvar'}</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {tracionadorInts.length === 0 && !showTrForm ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">Nenhuma interação registrada</CardContent></Card>
          ) : (
            tracionadorInts.map(t => (
              <Card key={t.id}>
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{new Date(t.data_interacao).toLocaleDateString('pt-BR')}</p>
                      <p className="text-sm text-muted-foreground">{t.tracionador_nome} · {t.tema}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={t.engajamento_nivel != null && t.engajamento_nivel >= 7 ? 'default' : t.engajamento_nivel != null && t.engajamento_nivel >= 4 ? 'secondary' : 'destructive'}>
                        Nível {t.engajamento_nivel ?? 0}
                      </Badge>
                      <Button variant="ghost" size="icon" onClick={() => setViewingTr(t)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => startEditTr(t)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {t.descritivo && <p className="text-sm text-muted-foreground line-clamp-2">{t.descritivo}</p>}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="demandas" className="space-y-4">
          <SolicitacoesSection mentoradoId={id!} />
        </TabsContent>

        <TabsContent value="financeiro" className="space-y-4">
          {mentorado && <FinanceiroTab mentoradoId={mentorado.id} email={mentorado.email} />}
        </TabsContent>

        <TabsContent value="anexos" className="space-y-4">
          <Card>
            <CardContent className="pt-5">
              <FileAttachments mentoradoId={id!} diagnosticoId={null} title="Anexos Gerais do Mentorado" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Aniversariante Dialog */}
      <Dialog open={!!editingAnivId} onOpenChange={(open) => !open && setEditingAnivId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar Registro de Aniversário</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Checkbox checked={anivForm.brinde_enviado} onCheckedChange={(c) => setAnivForm(p => ({ ...p, brinde_enviado: !!c }))} />
              <Label>Brinde Enviado</Label>
            </div>
            {anivForm.brinde_enviado && (
              <>
                <div className="space-y-2">
                  <Label>Descrição do Brinde</Label>
                  <Input value={anivForm.descricao_brinde} onChange={e => setAnivForm(p => ({ ...p, descricao_brinde: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Valor (R$)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                    <Input className="pl-10" value={anivForm.valor_brinde} onChange={e => setAnivForm(p => ({ ...p, valor_brinde: unmaskCurrency(e.target.value) }))} placeholder="0,00" />
                  </div>
                </div>
              </>
            )}
            <div className="flex items-center gap-3">
              <Checkbox checked={anivForm.mensagem_whatsapp} onCheckedChange={(c) => setAnivForm(p => ({ ...p, mensagem_whatsapp: !!c }))} />
              <Label>Mensagem WhatsApp Enviada</Label>
            </div>
            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea value={anivForm.observacoes} onChange={e => setAnivForm(p => ({ ...p, observacoes: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setEditingAnivId(null)}>Cancelar</Button>
              <Button onClick={handleSaveAniv} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Aniversariante Dialog */}
      <Dialog open={!!viewingAniv} onOpenChange={(open) => !open && setViewingAniv(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Detalhes do Registro de Aniversário</DialogTitle></DialogHeader>
          {viewingAniv && (
            <div className="space-y-3 text-sm">
              <InfoRow label="Sócio" value={(viewingAniv as any).socio_nome || '-'} />
              <InfoRow label="Ano" value={viewingAniv.ano.toString()} />
              <InfoRow label="Brinde Enviado" value={viewingAniv.brinde_enviado ? 'Sim' : 'Não'} />
              {viewingAniv.descricao_brinde && <InfoRow label="Descrição Brinde" value={viewingAniv.descricao_brinde} />}
              {viewingAniv.valor_brinde && <InfoRow label="Valor Brinde" value={`R$ ${Number(viewingAniv.valor_brinde).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />}
              <InfoRow label="WhatsApp Enviado" value={viewingAniv.mensagem_whatsapp ? 'Sim' : 'Não'} />
              {viewingAniv.observacoes && <InfoRow label="Observações" value={viewingAniv.observacoes} />}
              <InfoRow label="Registrado em" value={new Date(viewingAniv.created_at).toLocaleDateString('pt-BR')} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Tracionador Dialog */}
      <Dialog open={!!viewingTr} onOpenChange={(open) => !open && setViewingTr(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Detalhes da Interação</DialogTitle></DialogHeader>
          {viewingTr && (
            <div className="space-y-3 text-sm">
              <InfoRow label="Data" value={new Date(viewingTr.data_interacao).toLocaleDateString('pt-BR')} />
              {viewingTr.hora_interacao && <InfoRow label="Hora" value={viewingTr.hora_interacao} />}
              <InfoRow label="Tracionador" value={viewingTr.tracionador_nome} />
              <InfoRow label="Tipo" value={viewingTr.tipo === 'acionou' ? 'Mentorado Acionou' : viewingTr.tipo === 'foi_acionado' ? 'Tracionador Acionou' : viewingTr.tipo === 'encontro_grupo' ? 'Encontro em Grupo' : 'Workshop'} />
              <InfoRow label="Tema" value={viewingTr.tema} />
              <InfoRow label="Engajamento" value={`${viewingTr.engajamento_nivel ?? 0} / 10`} />
              {viewingTr.descritivo && <InfoRow label="Descritivo" value={viewingTr.descritivo} />}
              <InfoRow label="Registrado em" value={new Date(viewingTr.created_at).toLocaleDateString('pt-BR')} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Diagnóstico Dialog */}
      <Dialog open={!!viewingDiag} onOpenChange={(open) => !open && setViewingDiag(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Detalhes do Diagnóstico</DialogTitle>
          </DialogHeader>
          {viewingDiag && (
            <div className="space-y-4 p-6 pt-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Informações Gerais</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <InfoRow label="Data" value={new Date(viewingDiag.data_diagnostico + 'T00:00:00').toLocaleDateString('pt-BR')} />
                  <InfoRow label="Realizado por" value={viewingDiag.realizado_por} />
                  <InfoRow label="Duração" value={`${(viewingDiag as any).horas_duracao || 1}h`} />
                  <InfoRow label="Registrado em" value={new Date(viewingDiag.data_registro).toLocaleDateString('pt-BR')} />
                  {(viewingDiag as any).link_gravacao && (
                    <div className="flex">
                      <span className="text-muted-foreground w-40 shrink-0">Gravação</span>
                      <a href={(viewingDiag as any).link_gravacao} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                        Abrir link <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-base">Diagnóstico</CardTitle></CardHeader>
                <CardContent className="text-sm">
                  <RichTextDisplay content={viewingDiag.diagnostico} />
                </CardContent>
              </Card>

              {(viewingDiag.feedbacks || viewingDiag.expectativas || viewingDiag.resultados) && (
                <Card>
                  <CardHeader><CardTitle className="text-base">Detalhes</CardTitle></CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    {viewingDiag.feedbacks && (
                      <div>
                        <span className="text-muted-foreground font-medium block mb-1">Feedbacks</span>
                        <RichTextDisplay content={viewingDiag.feedbacks} />
                      </div>
                    )}
                    {viewingDiag.expectativas && (
                      <div>
                        <span className="text-muted-foreground font-medium block mb-1">Expectativas</span>
                        <RichTextDisplay content={viewingDiag.expectativas} />
                      </div>
                    )}
                    {viewingDiag.resultados && (
                      <div>
                        <span className="text-muted-foreground font-medium block mb-1">Resultados</span>
                        <RichTextDisplay content={viewingDiag.resultados} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {viewingDiag.dores && viewingDiag.dores.length > 0 && (
                <Card>
                  <CardHeader><CardTitle className="text-base">Dores Identificadas</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1">
                      {viewingDiag.dores.map(dor => <Badge key={dor} variant="outline" className="text-xs">{dor}</Badge>)}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Contrato Dialog */}
      <Dialog open={!!viewingContrato} onOpenChange={(open) => !open && setViewingContrato(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Detalhes da Condição Comercial</DialogTitle>
          </DialogHeader>
          {viewingContrato && (
            <div className="space-y-4 p-6 pt-4">
              <Card>
                <CardHeader><CardTitle className="text-base">Informações do Contrato</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <InfoRow label="Produto" value={viewingContrato.produto_comprado} />
                  <InfoRow label="Data da Compra" value={new Date(viewingContrato.data_compra).toLocaleDateString('pt-BR')} />
                  <InfoRow label="Valor Pago" value={`R$ ${Number(viewingContrato.valor_pago).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} />
                  <InfoRow label="Forma de Pagamento" value={viewingContrato.forma_pagamento} />
                  {(viewingContrato as any).link_contrato_assinado && (
                    <div className="flex">
                      <span className="text-muted-foreground w-40 shrink-0">Contrato Assinado</span>
                      <a href={(viewingContrato as any).link_contrato_assinado} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 text-xs">
                        Abrir no Drive <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                  <div className="flex">
                    <span className="text-muted-foreground w-40 shrink-0">ZapSign</span>
                    {(viewingContrato as any).zapsign_doc_token ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        {getZapsignStatusBadge((viewingContrato as any).zapsign_status)}
                        {(viewingContrato as any).zapsign_url && (
                          <a href={(viewingContrato as any).zapsign_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 text-xs">
                            Abrir no ZapSign <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">Não vinculado</span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {(viewingContrato.condicao_comercial || viewingContrato.condicao_especial || viewingContrato.condicao_cancelamento || viewingContrato.observacoes) && (
                <Card>
                  <CardHeader><CardTitle className="text-base">Condições e Observações</CardTitle></CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    {viewingContrato.condicao_comercial && <InfoRow label="Cond. Comercial" value={viewingContrato.condicao_comercial} />}
                    {viewingContrato.condicao_especial && <InfoRow label="Cond. Especial" value={viewingContrato.condicao_especial} />}
                    {viewingContrato.condicao_cancelamento && <InfoRow label="Cond. Cancelamento" value={viewingContrato.condicao_cancelamento} />}
                    {viewingContrato.observacoes && <InfoRow label="Observações" value={viewingContrato.observacoes} />}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex">
      <span className="text-muted-foreground w-40 shrink-0">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
