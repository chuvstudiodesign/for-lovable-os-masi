import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Plus, Gift, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BONUS_TIPOS = [
  { value: 'participacao_podcast', label: 'Participação Podcast' },
  { value: 'ingresso_copa', label: 'Ingresso da Copa do Mundo' },
  { value: 'tour_vale_silicio', label: 'Tour pelo Vale do Silício' },
  { value: 'jantar_fasano', label: 'Jantar no Fasano' },
  { value: 'edicao_workshop', label: 'Ingresso Imersão Presencial' },
  { value: 'cafe_vendas', label: 'Café de Vendas' },
  { value: 'jantar_vendas', label: 'Jantar de Vendas' },
] as const;

export const BONUS_TIPO_LABELS: Record<string, string> = Object.fromEntries(
  BONUS_TIPOS.map(t => [t.value, t.label])
);

interface Bonus {
  id: string;
  contrato_id: string;
  mentorado_id: string;
  tipo: string;
  descricao: string | null;
  concluido: boolean;
  concluido_em: string | null;
  created_at: string;
}

interface Props {
  contratoId: string;
  mentoradoId: string;
}

export default function ContratoBonusSection({ contratoId, mentoradoId }: Props) {
  const [bonuses, setBonuses] = useState<Bonus[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newTipo, setNewTipo] = useState('');
  const [newDescricao, setNewDescricao] = useState('');
  const [savingAdd, setSavingAdd] = useState(false);

  useEffect(() => {
    loadBonuses();
  }, [contratoId]);

  const loadBonuses = async () => {
    const { data } = await supabase
      .from('contrato_bonus')
      .select('*')
      .eq('contrato_id', contratoId)
      .order('created_at', { ascending: true });
    setBonuses((data as Bonus[]) || []);
    setLoading(false);
  };

  const addBonus = async () => {
    if (!newTipo) { toast.error('Selecione o tipo do bônus'); return; }
    setSavingAdd(true);
    const { error } = await supabase.from('contrato_bonus').insert({
      contrato_id: contratoId,
      mentorado_id: mentoradoId,
      tipo: newTipo,
      descricao: newDescricao || null,
    } as any);
    setSavingAdd(false);
    if (error) { toast.error('Erro ao adicionar bônus'); return; }
    toast.success('Bônus adicionado!');
    setAdding(false);
    setNewTipo('');
    setNewDescricao('');
    loadBonuses();
  };

  const toggleConcluido = async (bonus: Bonus) => {
    const newVal = !bonus.concluido;
    setBonuses(prev => prev.map(b => b.id === bonus.id ? { ...b, concluido: newVal } : b));
    const { error } = await supabase.from('contrato_bonus').update({
      concluido: newVal,
      concluido_em: newVal ? new Date().toISOString() : null,
    }).eq('id', bonus.id);
    if (error) {
      toast.error('Erro ao atualizar');
      setBonuses(prev => prev.map(b => b.id === bonus.id ? { ...b, concluido: !newVal } : b));
    }
  };

  const deleteBonus = async (bonusId: string) => {
    const prev = bonuses;
    setBonuses(b => b.filter(x => x.id !== bonusId));
    const { error } = await supabase.from('contrato_bonus').delete().eq('id', bonusId);
    if (error) {
      toast.error('Erro ao remover');
      setBonuses(prev);
    }
  };

  if (loading) return null;

  return (
    <div className="mt-3 border-t pt-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-sm font-medium">
          <Gift className="h-3.5 w-3.5 text-primary" />
          Bônus ({bonuses.length})
        </div>
        {!adding && (
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1" onClick={() => setAdding(true)}>
            <Plus className="h-3 w-3" /> Adicionar
          </Button>
        )}
      </div>

      {adding && (
        <div className="flex items-center gap-2 mb-2 p-2 rounded-md border bg-muted/30">
          <Select value={newTipo} onValueChange={setNewTipo}>
            <SelectTrigger className="h-8 text-xs flex-1">
              <SelectValue placeholder="Tipo do bônus" />
            </SelectTrigger>
            <SelectContent>
              {BONUS_TIPOS.map(t => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            className="h-8 text-xs flex-1"
            placeholder="Descrição (opcional)"
            value={newDescricao}
            onChange={e => setNewDescricao(e.target.value)}
          />
          <Button size="sm" className="h-8" disabled={savingAdd} onClick={addBonus}>
            {savingAdd ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Salvar'}
          </Button>
          <Button variant="ghost" size="sm" className="h-8" onClick={() => { setAdding(false); setNewTipo(''); setNewDescricao(''); }}>
            Cancelar
          </Button>
        </div>
      )}

      {bonuses.length > 0 && (
        <div className="space-y-1">
          {bonuses.map(b => (
            <div key={b.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 group text-sm">
              <Checkbox
                checked={b.concluido}
                onCheckedChange={() => toggleConcluido(b)}
              />
              <span className={b.concluido ? 'line-through text-muted-foreground' : ''}>
                {BONUS_TIPO_LABELS[b.tipo] || b.tipo}
              </span>
              {b.descricao && <span className="text-xs text-muted-foreground">— {b.descricao}</span>}
              {b.concluido ? (
                <Badge variant="default" className="text-[10px] px-1.5 py-0 bg-green-600 hover:bg-green-600">Entregue</Badge>
              ) : (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">Pendente</Badge>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 ml-auto"
                onClick={() => deleteBonus(b.id)}
              >
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
