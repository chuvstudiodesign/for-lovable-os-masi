import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const TIPOS = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'cafe_da_manha', label: 'Café da Manhã' },
  { value: 'jantar', label: 'Jantar' },
  { value: 'live', label: 'Live' },
  { value: 'outro', label: 'Outro' },
];

interface Template {
  id: string;
  nome: string;
  tipo: string;
}

export default function EventoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const isEditing = !!id;

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('none');

  const [form, setForm] = useState({
    nome: '',
    tipo: 'workshop',
    status: 'planejamento',
    objetivo: '',
    data_inicio: '',
    data_fim: '',
    local: '',
    observacoes: '',
  });

  useEffect(() => {
    loadTemplates();
    if (isEditing) loadEvento();
  }, [id]);

  async function loadTemplates() {
    const { data } = await supabase.from('evento_templates').select('id, nome, tipo').order('nome');
    setTemplates(data || []);
  }

  async function loadEvento() {
    const { data } = await supabase.from('eventos').select('*').eq('id', id).single();
    if (data) {
      setForm({
        nome: data.nome,
        tipo: data.tipo,
        status: data.status,
        objetivo: data.objetivo || '',
        data_inicio: data.data_inicio,
        data_fim: data.data_fim || '',
        local: data.local || '',
        observacoes: data.observacoes || '',
      });
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nome || !form.data_inicio) {
      toast({ title: 'Preencha os campos obrigatórios', variant: 'destructive' });
      return;
    }
    setSaving(true);

    const payload = {
      nome: form.nome,
      tipo: form.tipo,
      status: form.status,
      objetivo: form.objetivo || null,
      data_inicio: form.data_inicio,
      data_fim: form.data_fim || null,
      local: form.local || null,
      observacoes: form.observacoes || null,
      created_by: user!.id,
      template_id: selectedTemplate !== 'none' ? selectedTemplate : null,
    };

    if (isEditing) {
      const { error } = await supabase.from('eventos').update(payload).eq('id', id);
      if (error) {
        toast({ title: 'Erro ao salvar', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Evento atualizado!' });
        navigate(`/eventos/${id}`);
      }
    } else {
      const { data, error } = await supabase.from('eventos').insert(payload).select('id').single();
      if (error) {
        toast({ title: 'Erro ao criar evento', description: error.message, variant: 'destructive' });
      } else {
        // Copy template activities and materials if selected
        if (selectedTemplate !== 'none') {
          const [atvRes, matRes] = await Promise.all([
            supabase.from('evento_template_atividades').select('fase, atividade, ordem').eq('template_id', selectedTemplate).order('ordem'),
            supabase.from('evento_template_materiais').select('nome').eq('template_id', selectedTemplate),
          ]);
          if (atvRes.data && atvRes.data.length > 0) {
            await supabase.from('evento_atividades').insert(
              atvRes.data.map(a => ({ evento_id: data.id, fase: a.fase, atividade: a.atividade, ordem: a.ordem }))
            );
          }
          if (matRes.data && matRes.data.length > 0) {
            await supabase.from('evento_materiais').insert(
              matRes.data.map(m => ({ evento_id: data.id, nome: m.nome }))
            );
          }
        }
        toast({ title: 'Evento criado!' });
        navigate(`/eventos/${data.id}`);
      }
    }
    setSaving(false);
  }

  if (loading) return <div className="flex items-center justify-center py-20 text-muted-foreground">Carregando...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate('/eventos')} className="gap-2">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? 'Editar Evento' : 'Novo Evento'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isEditing && (
              <div className="space-y-2">
                <Label>Template (opcional)</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger><SelectValue placeholder="Selecione um template" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sem template</SelectItem>
                    {templates.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.nome} ({t.tipo})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Nome do Evento *</Label>
              <Input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Ex: Workshop de Vendas 2026" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo *</Label>
                <Select value={form.tipo} onValueChange={v => setForm(f => ({ ...f, tipo: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TIPOS.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {isEditing && (
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planejamento">Planejamento</SelectItem>
                      <SelectItem value="em_andamento">Em Andamento</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                      <SelectItem value="cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data Início *</Label>
                <Input type="date" value={form.data_inicio} onChange={e => setForm(f => ({ ...f, data_inicio: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Data Fim</Label>
                <Input type="date" value={form.data_fim} onChange={e => setForm(f => ({ ...f, data_fim: e.target.value }))} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Local</Label>
              <Input value={form.local} onChange={e => setForm(f => ({ ...f, local: e.target.value }))} placeholder="Ex: Hotel Grand Hyatt, São Paulo" />
            </div>

            <div className="space-y-2">
              <Label>Objetivo</Label>
              <Textarea value={form.objetivo} onChange={e => setForm(f => ({ ...f, objetivo: e.target.value }))} placeholder="Qual o objetivo principal deste evento?" rows={3} />
            </div>

            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea value={form.observacoes} onChange={e => setForm(f => ({ ...f, observacoes: e.target.value }))} placeholder="Notas adicionais..." rows={3} />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={saving} className="flex-1">
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {isEditing ? 'Salvar Alterações' : 'Criar Evento'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
