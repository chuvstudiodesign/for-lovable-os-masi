import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { AREAS, SENIORIDADES, VINCULOS, TIPOS_CONTRATO, MOTIVOS_DESLIGAMENTO } from '@/lib/colaboradores-domain';
import { maskCurrency, unmaskCurrency, numberToCurrencyDisplay } from '@/lib/masks';
import { ZAPSIGN_STATUS_LABEL, zapsignBadgeVariant, fetchZapsignStatus } from '@/lib/zapsign-helpers';
import { Badge } from '@/components/ui/badge';
import { RefreshCw } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  colaborador: any | null;
  colaboradoresAll: any[];
  onSaved: () => void;
}

export default function ColaboradorFormDialog({ open, onOpenChange, colaborador, colaboradoresAll, onSaved }: Props) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});
  const [salarioMask, setSalarioMask] = useState('');
  const [syncingContrato, setSyncingContrato] = useState(false);
  const [syncingDistrato, setSyncingDistrato] = useState(false);

  const syncZapsign = async (kind: 'contrato' | 'distrato') => {
    const tokenField = kind === 'contrato' ? 'zapsign_contrato_token' : 'zapsign_distrato_token';
    const statusField = kind === 'contrato' ? 'zapsign_contrato_status' : 'zapsign_distrato_status';
    const docToken = (form[tokenField] || '').trim();
    if (!docToken) {
      toast({ title: 'Informe o token do documento', variant: 'destructive' });
      return;
    }
    const setter = kind === 'contrato' ? setSyncingContrato : setSyncingDistrato;
    setter(true);
    try {
      const { status } = await fetchZapsignStatus(docToken);
      set(statusField, status);
      toast({ title: 'Status atualizado', description: ZAPSIGN_STATUS_LABEL[status] || status });
    } catch (e: any) {
      toast({ title: 'Erro ao consultar ZapSign', description: e.message, variant: 'destructive' });
    } finally {
      setter(false);
    }
  };


  useEffect(() => {
    if (open) {
      const init = colaborador || {
        nome: '', email: '', cpf: '', rg: '', cnpj: '', endereco: '', data_nascimento: '',
        data_entrada: new Date().toISOString().slice(0, 10), data_saida: '',
        status: 'ativo', motivo_desligamento: '',
        tipo_contrato: 'CLT', vinculo: 'Masi Negócios',
        area: '', cargo: '', senioridade: '', lider_id: '', salario_atual: 0, chave_pix: '', observacoes: '',
        zapsign_contrato_token: '', zapsign_contrato_status: '',
        zapsign_distrato_token: '', zapsign_distrato_status: '',
      };
      setForm(init);
      setSalarioMask(numberToCurrencyDisplay(init.salario_atual || 0));
    }
  }, [open, colaborador]);

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.nome || !form.email || !form.data_entrada) {
      toast({ title: 'Preencha nome, email e data de entrada', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const payload: any = {
        ...form,
        salario_atual: parseFloat(unmaskCurrency(salarioMask) || '0'),
        data_nascimento: form.data_nascimento || null,
        data_saida: form.data_saida || null,
        lider_id: form.lider_id || null,
        motivo_desligamento: form.status === 'desligado' ? form.motivo_desligamento : null,
        created_by: colaborador ? undefined : user?.id,
      };
      if (colaborador) {
        const { error } = await supabase.from('colaboradores' as any).update(payload).eq('id', colaborador.id);
        if (error) throw error;
        toast({ title: 'Colaborador atualizado' });
      } else {
        const { data, error } = await supabase.from('colaboradores' as any).insert(payload).select('id').single();
        if (error) throw error;
        // Cria acesso automático ao criar
        try {
          await supabase.functions.invoke('manage-users', {
            body: { action: 'link_colaborador', colaborador_id: (data as any).id },
          });
        } catch { /* não bloqueia */ }
        toast({ title: 'Colaborador criado', description: 'Acesso ao sistema também foi gerado.' });
      }
      onSaved();
    } catch (e: any) {
      toast({ title: 'Erro ao salvar', description: e.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const liderOptions = colaboradoresAll.filter((c) => c.id !== colaborador?.id && c.status === 'ativo');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>{colaborador ? 'Editar' : 'Novo'} Colaborador</DialogTitle></DialogHeader>
        <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><Label>Nome *</Label><Input value={form.nome || ''} onChange={(e) => set('nome', e.target.value)} /></div>
          <div><Label>Email *</Label><Input type="email" value={form.email || ''} onChange={(e) => set('email', e.target.value)} /></div>
          <div><Label>CPF</Label><Input value={form.cpf || ''} onChange={(e) => set('cpf', e.target.value)} /></div>
          <div><Label>RG</Label><Input value={form.rg || ''} onChange={(e) => set('rg', e.target.value)} /></div>
          <div><Label>CNPJ (NF)</Label><Input value={form.cnpj || ''} onChange={(e) => set('cnpj', e.target.value)} /></div>
          <div className="md:col-span-2"><Label>Endereço</Label><Input value={form.endereco || ''} onChange={(e) => set('endereco', e.target.value)} /></div>
          <div><Label>Data de Nascimento</Label><Input type="date" value={form.data_nascimento || ''} onChange={(e) => set('data_nascimento', e.target.value)} /></div>
          <div><Label>Data de Entrada *</Label><Input type="date" value={form.data_entrada || ''} onChange={(e) => set('data_entrada', e.target.value)} /></div>

          <div><Label>Tipo de Contrato</Label>
            <Select value={form.tipo_contrato} onValueChange={(v) => set('tipo_contrato', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TIPOS_CONTRATO.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Vínculo</Label>
            <Select value={form.vinculo} onValueChange={(v) => set('vinculo', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{VINCULOS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Área</Label>
            <Select value={form.area || ''} onValueChange={(v) => set('area', v)}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>{AREAS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Cargo</Label><Input value={form.cargo || ''} onChange={(e) => set('cargo', e.target.value)} /></div>
          <div><Label>Senioridade</Label>
            <Select value={form.senioridade || ''} onValueChange={(v) => set('senioridade', v)}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>{SENIORIDADES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Líder Direto</Label>
            <Select value={form.lider_id || 'none'} onValueChange={(v) => set('lider_id', v === 'none' ? '' : v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {liderOptions.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label>Salário Atual (R$)</Label><Input value={salarioMask} onChange={(e) => setSalarioMask(maskCurrency(e.target.value))} /></div>
          <div className="md:col-span-2"><Label>Chave PIX (usada na folha de pagamento)</Label><Input value={form.chave_pix || ''} onChange={(e) => set('chave_pix', e.target.value)} placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" /></div>

          <div className="md:col-span-2 border rounded-md p-3 space-y-2">
            <Label className="text-sm font-medium">Contrato de Serviço (ZapSign)</Label>
            <div className="flex gap-2">
              <Input
                value={form.zapsign_contrato_token || ''}
                onChange={(e) => set('zapsign_contrato_token', e.target.value)}
                placeholder="Token do documento no ZapSign"
              />
              <Button type="button" variant="outline" disabled={syncingContrato} onClick={() => syncZapsign('contrato')}>
                <RefreshCw className={`h-4 w-4 mr-1 ${syncingContrato ? 'animate-spin' : ''}`} />
                Sincronizar
              </Button>
            </div>
            {form.zapsign_contrato_status && (
              <div className="text-xs">Status atual: <Badge variant={zapsignBadgeVariant(form.zapsign_contrato_status)}>{ZAPSIGN_STATUS_LABEL[form.zapsign_contrato_status] || form.zapsign_contrato_status}</Badge></div>
            )}
          </div>

          <div><Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => set('status', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ativo">Ativo</SelectItem>
                <SelectItem value="desligado">Desligado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {form.status === 'desligado' && (
            <>
              <div><Label>Data de Saída</Label><Input type="date" value={form.data_saida || ''} onChange={(e) => set('data_saida', e.target.value)} /></div>
              <div className="md:col-span-2"><Label>Motivo do Desligamento</Label>
                <Select value={form.motivo_desligamento || ''} onValueChange={(v) => set('motivo_desligamento', v)}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>{MOTIVOS_DESLIGAMENTO.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2 border rounded-md p-3 space-y-2">
                <Label className="text-sm font-medium">Contrato de Distrato (ZapSign)</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.zapsign_distrato_token || ''}
                    onChange={(e) => set('zapsign_distrato_token', e.target.value)}
                    placeholder="Token do documento de distrato no ZapSign"
                  />
                  <Button type="button" variant="outline" disabled={syncingDistrato} onClick={() => syncZapsign('distrato')}>
                    <RefreshCw className={`h-4 w-4 mr-1 ${syncingDistrato ? 'animate-spin' : ''}`} />
                    Sincronizar
                  </Button>
                </div>
                {form.zapsign_distrato_status && (
                  <div className="text-xs">Status atual: <Badge variant={zapsignBadgeVariant(form.zapsign_distrato_status)}>{ZAPSIGN_STATUS_LABEL[form.zapsign_distrato_status] || form.zapsign_distrato_status}</Badge></div>
                )}
              </div>
            </>
          )}

          <div className="md:col-span-2"><Label>Observações</Label><Textarea value={form.observacoes || ''} onChange={(e) => set('observacoes', e.target.value)} /></div>
        </div>
        </div>
        <DialogFooter className="border-t border-white px-5 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
