import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Trash2, ArrowLeft, CalendarIcon, Gift } from 'lucide-react';
import { format, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { maskCNPJ, unmaskCNPJ, maskPhone, maskCurrency, unmaskCurrency, numberToCurrencyDisplay } from '@/lib/masks';

interface Socio {
  id?: string;
  nome: string;
  email: string;
  telefone: string;
  tomador_decisao: boolean;
  fundador: boolean;
  relacao: string;
  cargo: string;
  data_aniversario?: string;
  hobbies?: string[];
}

const RELACOES = ['Sócio Fundador', 'Sócio Co-Founder', 'Sócio', 'Sócio Investidor'];
const CARGOS = ['CEO', 'VP', 'Diretor', 'Head', 'Gerente', 'Analista', 'Não atua na Operação', 'Conselheiro'];

const PRODUTOS = ['ACADEMY', 'MXP', 'WORKSHOP', 'ACTION', 'PAM', 'FOUNDER', 'ADVISOR', 'ONE'];
const FORMAS_PAGAMENTO = ['PIX', 'Cartão de Crédito', 'Boleto', 'Transferência Bancária', 'Parcelado'];
const SEGMENTOS = [
  'Agronegócio', 'Alimentação e Bebidas', 'Automotivo', 'Beleza e Estética', 'Comércio Varejista',
  'Comércio Atacadista', 'Construção Civil', 'Consultoria', 'Contabilidade', 'Educação',
  'Energia', 'Engenharia', 'Entretenimento', 'Esporte e Lazer', 'Farmacêutico', 'Financeiro',
  'Franquias', 'Imobiliário', 'Indústria', 'Jurídico', 'Logística e Transporte',
  'Marketing e Publicidade', 'Meio Ambiente', 'Mineração', 'Moda e Vestuário',
  'Pet', 'Saúde', 'Segurança', 'Seguros', 'Serviços', 'Tecnologia da Informação',
  'Telecomunicações', 'Terceiro Setor / ONG', 'Turismo e Hotelaria', 'Outro'
];
const HOBBIES_OPTIONS = [
  'Leitura', 'Viagem', 'Esportes', 'Música', 'Cinema', 'Gastronomia', 'Tecnologia',
  'Arte', 'Fotografia', 'Jogos', 'Meditação', 'Corrida', 'Academia', 'Surf',
  'Yoga', 'Dança', 'Voluntariado', 'Empreendedorismo', 'Networking', 'Natureza'
];
const ORIGENS = ['Lead do Marketing', 'Lead do Vendedor', 'Indicação de Mentorado', 'Indicação de Parceiro', 'Evento / Palestra', 'Rede Social', 'Recompra / Upsell', 'Outro'];
const BONUS_TIPOS = [
  { value: 'participacao_podcast', label: 'Participação Podcast' },
  { value: 'ingresso_copa', label: 'Ingresso da Copa do Mundo' },
  { value: 'tour_vale_silicio', label: 'Tour pelo Vale do Silício' },
  { value: 'jantar_fasano', label: 'Jantar no Fasano' },
  { value: 'edicao_workshop', label: 'Ingresso Imersão Presencial' },
  { value: 'cafe_vendas', label: 'Café de Vendas' },
  { value: 'jantar_vendas', label: 'Jantar de Vendas' },
];

const Hint = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs text-muted-foreground">{children}</p>
);

export default function MentoradoFormPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nome_empresa: '', cnpj: '', produto_comprado: '', data_compra: '',
    faturamento_anual: '', quantidade_colaboradores: '', segmento: '', email: '', telefone: '',
    endereco: '', condicao_comercial: '', valor_pago: '', forma_pagamento: '',
    condicao_especial: '', condicao_cancelamento: '', observacoes: '', link_drive: '',
    link_gravacao: '', nome_vendedor: '', origem_relacionamento: '',
  });
  // Display values for masked fields
  const [cnpjDisplay, setCnpjDisplay] = useState('');
  const [telefoneDisplay, setTelefoneDisplay] = useState('');
  const [valorDisplay, setValorDisplay] = useState('');
  const [faturamentoDisplay, setFaturamentoDisplay] = useState('');
  const [selectedBonuses, setSelectedBonuses] = useState<string[]>([]);

  const [socios, setSocios] = useState<Socio[]>([
    { nome: '', email: '', telefone: '', tomador_decisao: false, fundador: false, relacao: '', cargo: '' }
  ]);
  const [socioTelDisplays, setSocioTelDisplays] = useState<string[]>(['']);

  useEffect(() => {
    if (isEditing) loadMentorado();
  }, [id]);

  const loadMentorado = async () => {
    const { data: mentorado } = await supabase.from('mentorados').select('*').eq('id', id!).single();
    if (mentorado) {
      setForm({
        nome_empresa: mentorado.nome_empresa,
        cnpj: mentorado.cnpj,
        produto_comprado: '',
        data_compra: '',
        faturamento_anual: mentorado.faturamento_anual?.toString() || '',
        quantidade_colaboradores: mentorado.quantidade_colaboradores?.toString() || '',
        email: mentorado.email,
        telefone: mentorado.telefone,
        endereco: mentorado.endereco,
        condicao_comercial: '',
        valor_pago: '',
        forma_pagamento: '',
        condicao_especial: '',
        condicao_cancelamento: '',
        observacoes: mentorado.observacoes || '',
        link_drive: mentorado.link_drive || '',
        link_gravacao: '',
        segmento: (mentorado as any).segmento || '',
        nome_vendedor: '',
        origem_relacionamento: (mentorado as any).origem_relacionamento || '',
      });
      setCnpjDisplay(maskCNPJ(mentorado.cnpj));
      setTelefoneDisplay(maskPhone(mentorado.telefone));
      setValorDisplay('');
      setFaturamentoDisplay(mentorado.faturamento_anual ? numberToCurrencyDisplay(mentorado.faturamento_anual) : '');
    }

    const { data: sociosData } = await supabase.from('socios').select('*').eq('mentorado_id', id!);
    if (sociosData && sociosData.length > 0) {
      const mapped = sociosData.map(s => ({
        id: s.id, nome: s.nome, email: s.email, telefone: s.telefone,
        tomador_decisao: s.tomador_decisao, fundador: s.fundador,
        relacao: (s as any).relacao || '', cargo: (s as any).cargo || '',
        data_aniversario: s.data_aniversario || undefined, hobbies: s.hobbies || [],
      }));
      setSocios(mapped);
      setSocioTelDisplays(mapped.map(s => maskPhone(s.telefone)));
    }
  };

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const addSocio = () => {
    setSocios(prev => [...prev, { nome: '', email: '', telefone: '', tomador_decisao: false, fundador: false, relacao: '', cargo: '' }]);
    setSocioTelDisplays(prev => [...prev, '']);
  };

  const removeSocio = (index: number) => {
    if (socios.length <= 1) return;
    setSocios(prev => prev.filter((_, i) => i !== index));
    setSocioTelDisplays(prev => prev.filter((_, i) => i !== index));
  };

  const updateSocio = (index: number, field: keyof Socio, value: any) => {
    setSocios(prev => prev.map((s, i) => i === index ? { ...s, [field]: value } : s));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.segmento) { toast.error('Selecione o segmento da empresa'); return; }
    if (!isEditing && !form.nome_vendedor.trim()) { toast.error('Informe o nome do vendedor'); return; }
    if (!form.origem_relacionamento) { toast.error('Selecione a origem do mentorado'); return; }

    for (const s of socios) {
      if (!s.nome || !s.email || !s.telefone) {
        toast.error('Preencha todos os campos dos sócios');
        return;
      }
    }

    setLoading(true);
    try {
      const mentoradoData: any = {
        user_id: user.id,
        nome_empresa: form.nome_empresa,
        cnpj: unmaskCNPJ(form.cnpj),
        faturamento_anual: form.faturamento_anual ? Number(form.faturamento_anual) : null,
        quantidade_colaboradores: form.quantidade_colaboradores ? Number(form.quantidade_colaboradores) : null,
        email: form.email,
        telefone: form.telefone,
        endereco: form.endereco,
        observacoes: form.observacoes || null,
        link_drive: form.link_drive || null,
        segmento: form.segmento || null,
        origem_relacionamento: form.origem_relacionamento || null,
      };

      // Commercial fields are NOT stored in mentorados anymore - only in contratos

      let mentoradoId = id;

      if (isEditing) {
        const { error } = await supabase.from('mentorados').update(mentoradoData).eq('id', id!);
        if (error) throw error;
        await supabase.from('socios').delete().eq('mentorado_id', id!);
      } else {
        const { data, error } = await supabase.from('mentorados').insert(mentoradoData).select().single();
        if (error) throw error;
        mentoradoId = data.id;
        const { data: contratoData, error: contratoErr } = await supabase.from('contratos').insert({
          mentorado_id: data.id,
          produto_comprado: form.produto_comprado,
          data_compra: form.data_compra,
          valor_pago: Number(form.valor_pago),
          forma_pagamento: form.forma_pagamento,
          condicao_comercial: form.condicao_comercial || null,
          condicao_especial: form.condicao_especial || null,
          condicao_cancelamento: form.condicao_cancelamento || null,
          observacoes: form.observacoes || null,
          nome_vendedor: form.nome_vendedor || null,
          link_gravacao: form.link_gravacao || null,
        } as any).select().single();
        if (contratoErr) throw contratoErr;

        // Insert bonuses
        if (selectedBonuses.length > 0 && contratoData) {
          await supabase.from('contrato_bonus').insert(
            selectedBonuses.map(tipo => ({
              contrato_id: contratoData.id,
              mentorado_id: data.id,
              tipo,
            }) as any)
          );
        }
      }

      const sociosData = socios.map(s => ({
        mentorado_id: mentoradoId!,
        nome: s.nome, email: s.email, telefone: s.telefone,
        tomador_decisao: s.tomador_decisao, fundador: s.fundador,
        relacao: s.relacao || null, cargo: s.cargo || null,
        data_aniversario: s.data_aniversario || null, hobbies: s.hobbies || [],
      }));
      const { error: sociosError } = await supabase.from('socios').insert(sociosData);
      if (sociosError) throw sociosError;

      toast.success(isEditing ? 'Mentorado atualizado!' : 'Mentorado cadastrado!');
      navigate(isEditing && id ? `/mentorados/${id}` : '/mentorados');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  const dataCompraDate = form.data_compra ? parse(form.data_compra, 'yyyy-MM-dd', new Date()) : undefined;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(isEditing && id ? `/mentorados/${id}` : '/mentorados')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {isEditing ? 'Editar Mentorado' : 'Novo Mentorado'}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {isEditing ? 'Atualize os dados do mentorado' : 'Preencha os dados do novo mentorado'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Dados da Empresa */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Dados da Empresa</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Nome da Empresa *</Label>
              <Hint>Razão social ou nome fantasia</Hint>
              <Input value={form.nome_empresa} onChange={e => updateField('nome_empresa', e.target.value)} required placeholder="Ex: Empresa ABC Ltda" />
            </div>
            <div className="space-y-1">
              <Label>CNPJ *</Label>
              <Hint>Cadastro Nacional de Pessoa Jurídica</Hint>
              <Input value={cnpjDisplay} onChange={e => { const masked = maskCNPJ(e.target.value); setCnpjDisplay(masked); updateField('cnpj', masked); }} required placeholder="00.000.000/0000-00" maxLength={18} />
            </div>
            <div className="space-y-1">
              <Label>Faturamento Anual</Label>
              <Hint>Receita bruta anual da empresa em reais</Hint>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                <Input className="pl-10" value={faturamentoDisplay} onChange={e => { const display = maskCurrency(e.target.value); setFaturamentoDisplay(display); updateField('faturamento_anual', unmaskCurrency(e.target.value)); }} placeholder="0,00" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Segmento *</Label>
              <Hint>Área de atuação principal da empresa</Hint>
              <Select value={form.segmento} onValueChange={v => updateField('segmento', v)} required>
                <SelectTrigger><SelectValue placeholder="Selecione o segmento..." /></SelectTrigger>
                <SelectContent>
                  {SEGMENTOS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Quantidade Colaboradores</Label>
              <Hint>Número total de funcionários</Hint>
              <Input type="number" min="0" value={form.quantidade_colaboradores} onChange={e => updateField('quantidade_colaboradores', e.target.value)} placeholder="Ex: 50" />
            </div>
            <div className="space-y-1">
              <Label>Email *</Label>
              <Hint>Email principal de contato da empresa</Hint>
              <Input type="email" value={form.email} onChange={e => updateField('email', e.target.value)} required placeholder="contato@empresa.com" />
            </div>
            <div className="space-y-1">
              <Label>Telefone *</Label>
              <Hint>Telefone ou celular com DDD</Hint>
              <Input value={telefoneDisplay} onChange={e => { const masked = maskPhone(e.target.value); setTelefoneDisplay(masked); updateField('telefone', masked); }} required placeholder="(00) 00000-0000" maxLength={15} />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Endereço *</Label>
              <Hint>Endereço completo com cidade e estado</Hint>
              <Input value={form.endereco} onChange={e => updateField('endereco', e.target.value)} required placeholder="Rua, número, bairro, cidade - UF" />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Link do Drive</Label>
              <Hint>URL da pasta no Google Drive do mentorado</Hint>
              <Input type="url" value={form.link_drive} onChange={e => updateField('link_drive', e.target.value)} placeholder="https://drive.google.com/..." />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Observações Adicionais</Label>
              <Hint>Informações extras relevantes</Hint>
              <Textarea value={form.observacoes} onChange={e => updateField('observacoes', e.target.value)} placeholder="Observações gerais..." />
            </div>
          </CardContent>
        </Card>

        {/* Condições Comerciais - apenas na criação */}
        {!isEditing && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Condições Comerciais</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Produto Comprado *</Label>
                <Hint>Programa de mentoria contratado</Hint>
                <Select value={form.produto_comprado} onValueChange={v => updateField('produto_comprado', v)}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {PRODUTOS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Data da Compra *</Label>
                <Hint>Data em que a venda foi realizada</Hint>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !form.data_compra && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dataCompraDate ? format(dataCompraDate, "dd/MM/yyyy") : "Selecione a data"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={dataCompraDate} onSelect={d => d && updateField('data_compra', format(d, 'yyyy-MM-dd'))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-1">
                <Label>Valor Pago (R$) *</Label>
                <Hint>Valor total do contrato em reais</Hint>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                  <Input className="pl-10" value={valorDisplay} onChange={e => { const display = maskCurrency(e.target.value); setValorDisplay(display); updateField('valor_pago', unmaskCurrency(e.target.value)); }} required placeholder="0,00" />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Forma de Pagamento *</Label>
                <Hint>Como o mentorado pagará</Hint>
                <Select value={form.forma_pagamento} onValueChange={v => updateField('forma_pagamento', v)}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {FORMAS_PAGAMENTO.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Nome do Vendedor *</Label>
                <Hint>Quem realizou a venda</Hint>
                <Input value={form.nome_vendedor} onChange={e => updateField('nome_vendedor', e.target.value)} required placeholder="Nome completo do vendedor" />
              </div>
              <div className="space-y-1">
                <Label>Origem do Mentorado *</Label>
                <Hint>Canal de onde veio o lead (afeta comissão)</Hint>
                <Select value={form.origem_relacionamento} onValueChange={v => updateField('origem_relacionamento', v)} required>
                  <SelectTrigger><SelectValue placeholder="Selecione a origem..." /></SelectTrigger>
                  <SelectContent>
                    {ORIGENS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Condição Comercial *</Label>
                <Hint>Detalhes da proposta e negociação</Hint>
                <Textarea value={form.condicao_comercial} onChange={e => updateField('condicao_comercial', e.target.value)} required placeholder="Descreva as condições negociadas..." />
              </div>
              <div className="space-y-1">
                <Label>Condição Especial *</Label>
                <Hint>Descontos ou benefícios extras</Hint>
                <Input value={form.condicao_especial} onChange={e => updateField('condicao_especial', e.target.value)} required placeholder="Ex: 10% desconto" />
              </div>
              <div className="space-y-1">
                <Label>Condição de Cancelamento *</Label>
                <Hint>Regras para cancelamento do contrato</Hint>
                <Input value={form.condicao_cancelamento} onChange={e => updateField('condicao_cancelamento', e.target.value)} required placeholder="Ex: Multa de 20%" />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Link da Gravação / Transcrição</Label>
                <Hint>URL da gravação da reunião de venda</Hint>
                <Input type="url" value={form.link_gravacao} onChange={e => updateField('link_gravacao', e.target.value)} placeholder="https://..." />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="flex items-center gap-1.5"><Gift className="h-3.5 w-3.5 text-primary" /> Bônus Ofertados</Label>
                <Hint>Selecione os bônus incluídos nesta venda</Hint>
                <div className="grid gap-2 sm:grid-cols-2">
                  {BONUS_TIPOS.map(bt => (
                    <label key={bt.value} className="flex items-center gap-2 p-2 rounded border cursor-pointer hover:bg-muted/50">
                      <Checkbox
                        checked={selectedBonuses.includes(bt.value)}
                        onCheckedChange={(checked) => {
                          setSelectedBonuses(prev => checked ? [...prev, bt.value] : prev.filter(v => v !== bt.value));
                        }}
                      />
                      <span className="text-sm">{bt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quadro Societário */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Quadro Societário</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addSocio}>
              <Plus className="mr-1 h-3 w-3" /> Adicionar Sócio
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {socios.map((socio, index) => (
              <div key={index} className="space-y-4 rounded-lg border border-border p-4 relative">
                {socios.length > 1 && (
                  <button type="button" onClick={() => removeSocio(index)} className="absolute right-3 top-3 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <p className="text-sm font-medium text-muted-foreground">Sócio {index + 1}</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label>Nome *</Label>
                    <Hint>Nome completo do sócio</Hint>
                    <Input value={socio.nome} onChange={e => updateSocio(index, 'nome', e.target.value)} required placeholder="Nome completo" />
                  </div>
                  <div className="space-y-1">
                    <Label>Email *</Label>
                    <Hint>Email pessoal do sócio</Hint>
                    <Input type="email" value={socio.email} onChange={e => updateSocio(index, 'email', e.target.value)} required placeholder="socio@email.com" />
                  </div>
                  <div className="space-y-1">
                    <Label>Telefone *</Label>
                    <Hint>Celular com DDD</Hint>
                    <Input value={socioTelDisplays[index] || ''} onChange={e => {
                      const masked = maskPhone(e.target.value);
                      setSocioTelDisplays(prev => prev.map((v, i) => i === index ? masked : v));
                      updateSocio(index, 'telefone', masked);
                    }} required placeholder="(00) 00000-0000" maxLength={15} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label>Relação *</Label>
                    <Hint>Tipo de relação societária</Hint>
                    <Select value={socio.relacao} onValueChange={v => { updateSocio(index, 'relacao', v); updateSocio(index, 'fundador', v === 'Sócio Fundador'); }}>
                      <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                      <SelectContent>
                        {RELACOES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Cargo *</Label>
                    <Hint>Cargo na empresa</Hint>
                    <Select value={socio.cargo} onValueChange={v => updateSocio(index, 'cargo', v)}>
                      <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                      <SelectContent>
                        {CARGOS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <Checkbox checked={socio.tomador_decisao} onCheckedChange={(v) => updateSocio(index, 'tomador_decisao', !!v)} />
                      Tomador de Decisão
                    </label>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Data de Aniversário</Label>
                    <Hint>Para ações de relacionamento</Hint>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !socio.data_aniversario && "text-muted-foreground")}>
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {socio.data_aniversario ? format(parse(socio.data_aniversario, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : "Selecione a data"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={socio.data_aniversario ? parse(socio.data_aniversario, 'yyyy-MM-dd', new Date()) : undefined} onSelect={d => d && updateSocio(index, 'data_aniversario', format(d, 'yyyy-MM-dd'))} locale={ptBR} initialFocus className="p-3 pointer-events-auto" captionLayout="dropdown-buttons" fromYear={1940} toYear={new Date().getFullYear()} />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-1">
                    <Label>Hobbies</Label>
                    <Hint>Interesses pessoais para rapport</Hint>
                    <div className="flex flex-wrap gap-2">
                      {HOBBIES_OPTIONS.map(h => (
                        <label key={h} className="flex items-center gap-1.5 text-xs cursor-pointer">
                          <Checkbox
                            checked={(socio.hobbies || []).includes(h)}
                            onCheckedChange={(checked) => {
                              const current = socio.hobbies || [];
                              updateSocio(index, 'hobbies', checked ? [...current, h] : current.filter((x: string) => x !== h));
                            }}
                          />
                          {h}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => navigate(isEditing && id ? `/mentorados/${id}` : '/mentorados')}>Cancelar</Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Salvando...' : isEditing ? 'Atualizar' : 'Cadastrar'}
          </Button>
        </div>
      </form>
    </div>
  );
}
