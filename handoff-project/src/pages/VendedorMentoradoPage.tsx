import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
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
import { Plus, Trash2, CheckCircle2, CalendarIcon, Gift } from 'lucide-react';
import { format, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { maskCNPJ, unmaskCNPJ, maskPhone, maskCurrency, unmaskCurrency } from '@/lib/masks';

interface Socio {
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

export default function VendedorMentoradoPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    nome_empresa: '', cnpj: '', produto_comprado: '', data_compra: '',
    faturamento_anual: '', quantidade_colaboradores: '', segmento: '', email: '', telefone: '',
    endereco: '', condicao_comercial: '', valor_pago: '', forma_pagamento: '',
    condicao_especial: '', condicao_cancelamento: '', observacoes: '', link_drive: '',
    link_gravacao: '', nome_vendedor: '', origem_relacionamento: '',
  });
  const [cnpjDisplay, setCnpjDisplay] = useState('');
  const [telefoneDisplay, setTelefoneDisplay] = useState('');
  const [valorDisplay, setValorDisplay] = useState('');
  const [faturamentoDisplay, setFaturamentoDisplay] = useState('');
  const [selectedBonuses, setSelectedBonuses] = useState<string[]>([]);

  const [socios, setSocios] = useState<Socio[]>([
    { nome: '', email: '', telefone: '', tomador_decisao: false, fundador: false, relacao: '', cargo: '' }
  ]);
  const [socioTelDisplays, setSocioTelDisplays] = useState<string[]>(['']);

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

    if (!form.segmento) { toast.error('Selecione o segmento da empresa'); return; }
    if (!form.nome_vendedor.trim()) { toast.error('Informe o nome do vendedor'); return; }
    if (!form.origem_relacionamento) { toast.error('Selecione a origem do mentorado'); return; }

    for (const s of socios) {
      if (!s.nome || !s.email || !s.telefone) {
        toast.error('Preencha todos os campos obrigatórios dos sócios');
        return;
      }
    }

    setLoading(true);
    try {
      const mentoradoData = {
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
        // Commercial fields passed for contrato creation in edge function
        produto_comprado: form.produto_comprado,
        data_compra: form.data_compra,
        valor_pago: Number(form.valor_pago),
        forma_pagamento: form.forma_pagamento,
        condicao_comercial: form.condicao_comercial || null,
        condicao_especial: form.condicao_especial || null,
        condicao_cancelamento: form.condicao_cancelamento || null,
        nome_vendedor: form.nome_vendedor || null,
        link_gravacao: form.link_gravacao || null,
      };

      const { data, error } = await supabase.functions.invoke('public-mentorado', {
        body: { mentorado: mentoradoData, socios, bonuses: selectedBonuses },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setSubmitted(true);
      toast.success('Mentorado cadastrado com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao cadastrar mentorado');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setForm({
      nome_empresa: '', cnpj: '', produto_comprado: '', data_compra: '',
      faturamento_anual: '', quantidade_colaboradores: '', segmento: '', email: '', telefone: '',
      endereco: '', condicao_comercial: '', valor_pago: '', forma_pagamento: '',
      condicao_especial: '', condicao_cancelamento: '', observacoes: '', link_drive: '',
      link_gravacao: '', nome_vendedor: '', origem_relacionamento: '',
    });
    setCnpjDisplay(''); setTelefoneDisplay(''); setValorDisplay(''); setFaturamentoDisplay('');
    setSocios([{ nome: '', email: '', telefone: '', tomador_decisao: false, fundador: false, relacao: '', cargo: '' }]);
    setSocioTelDisplays(['']);
    setSelectedBonuses([]);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
            <h2 className="text-2xl font-bold text-foreground">Cadastro Realizado!</h2>
            <p className="text-muted-foreground">
              O mentorado foi cadastrado com sucesso no sistema da Masi Negócios.
            </p>
            <Button onClick={handleReset} className="mt-4">
              Cadastrar outro mentorado
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dataCompraDate = form.data_compra ? parse(form.data_compra, 'yyyy-MM-dd', new Date()) : undefined;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 py-4 sm:px-6">
          <h1 className="text-xl font-bold text-foreground">Masi Negócios</h1>
          <p className="text-sm text-muted-foreground">Cadastro de Novo Mentorado</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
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
                <Hint>Receita bruta anual em reais</Hint>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">R$</span>
                  <Input className="pl-10" value={faturamentoDisplay} onChange={e => { const display = maskCurrency(e.target.value); setFaturamentoDisplay(display); updateField('faturamento_anual', unmaskCurrency(e.target.value)); }} placeholder="0,00" />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Segmento *</Label>
                <Hint>Área de atuação principal</Hint>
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
                <Hint>Email principal de contato</Hint>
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
                <Hint>URL da pasta no Google Drive</Hint>
                <Input type="url" value={form.link_drive} onChange={e => updateField('link_drive', e.target.value)} placeholder="https://drive.google.com/..." />
              </div>
            </CardContent>
          </Card>

          {/* Condições Comerciais */}
          <Card>
            <CardHeader><CardTitle className="text-lg">Condições Comerciais</CardTitle></CardHeader>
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
                <Hint>Regras para cancelamento</Hint>
                <Input value={form.condicao_cancelamento} onChange={e => updateField('condicao_cancelamento', e.target.value)} required placeholder="Ex: Multa de 20%" />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Observações Adicionais</Label>
                <Hint>Informações extras relevantes</Hint>
                <Textarea value={form.observacoes} onChange={e => updateField('observacoes', e.target.value)} placeholder="Observações gerais sobre a venda..." />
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
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar Mentorado'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
