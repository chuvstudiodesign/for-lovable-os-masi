import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, Plus, Trash2, Edit, ChevronDown, ChevronUp, FileText, Copy, GripVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const TIPOS = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'cafe_da_manha', label: 'Café da Manhã' },
  { value: 'jantar', label: 'Jantar' },
  { value: 'live', label: 'Live' },
  { value: 'outro', label: 'Outro' },
];

const FASE_LABELS: Record<string, string> = { lancamento: 'Lançamento', pre_evento: 'Pré-Evento', durante_evento: 'Durante o Evento', pos_evento: 'Pós-Evento' };
const FASES_ORDER = ['lancamento', 'pre_evento', 'durante_evento', 'pos_evento'] as const;

interface Template {
  id: string;
  nome: string;
  tipo: string;
  descricao: string | null;
}

interface TemplateAtividade {
  id: string;
  template_id: string;
  fase: string;
  atividade: string;
  ordem: number;
}

export default function EventoTemplatesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [atividades, setAtividades] = useState<TemplateAtividade[]>([]);
  const [templateMateriais, setTemplateMateriais] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openTemplate, setOpenTemplate] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState({ nome: '', tipo: 'workshop', descricao: '' });

  // Add activity form
  const [openAtv, setOpenAtv] = useState(false);
  const [atvTargetId, setAtvTargetId] = useState('');
  const [atvForm, setAtvForm] = useState({ fase: 'lancamento', atividade: '' });

  // Add material form
  const [openMat, setOpenMat] = useState(false);
  const [matTargetId, setMatTargetId] = useState('');
  const [matForm, setMatForm] = useState({ nome: '' });

  useEffect(() => {
    if (user) loadAll();
  }, [user]);

  async function loadAll(showLoading = true) {
    if (showLoading) setLoading(true);
    const [t, a, m] = await Promise.all([
      supabase.from('evento_templates').select('*').order('nome'),
      supabase.from('evento_template_atividades').select('*').order('ordem'),
      supabase.from('evento_template_materiais').select('*').order('created_at'),
    ]);
    setTemplates(t.data || []);
    setAtividades(a.data || []);
    setTemplateMateriais(m.data || []);
    setLoading(false);
  }

  async function handleSaveTemplate() {
    if (!templateForm.nome) return;
    if (editingTemplate) {
      await supabase.from('evento_templates').update({ nome: templateForm.nome, tipo: templateForm.tipo, descricao: templateForm.descricao || null }).eq('id', editingTemplate.id);
      toast({ title: 'Template atualizado!' });
    } else {
      await supabase.from('evento_templates').insert({ nome: templateForm.nome, tipo: templateForm.tipo, descricao: templateForm.descricao || null });
      toast({ title: 'Template criado!' });
    }
    setOpenTemplate(false);
    setEditingTemplate(null);
    setTemplateForm({ nome: '', tipo: 'workshop', descricao: '' });
    loadAll();
  }

  async function handleDeleteTemplate(tId: string) {
    await supabase.from('evento_templates').delete().eq('id', tId);
    toast({ title: 'Template removido' });
    loadAll();
  }

  async function handleDuplicateTemplate(t: Template) {
    const { data: newT } = await supabase.from('evento_templates').insert({ nome: `${t.nome} (cópia)`, tipo: t.tipo, descricao: t.descricao }).select().single();
    if (!newT) return;
    const tAtvs = atividades.filter(a => a.template_id === t.id);
    const tMats = templateMateriais.filter(m => m.template_id === t.id);
    if (tAtvs.length > 0) {
      await supabase.from('evento_template_atividades').insert(tAtvs.map(a => ({ template_id: newT.id, fase: a.fase, atividade: a.atividade, ordem: a.ordem })));
    }
    if (tMats.length > 0) {
      await supabase.from('evento_template_materiais').insert(tMats.map((m: any) => ({ template_id: newT.id, nome: m.nome })));
    }
    toast({ title: 'Template duplicado!' });
    loadAll();
  }

  const [dragItem, setDragItem] = useState<TemplateAtividade | null>(null);
  const [dropTarget, setDropTarget] = useState<{ templateId: string; fase: string; index: number } | null>(null);

  async function handleDropTemplateAtv(templateId: string, targetFase: string, targetIndex: number) {
    if (!dragItem || dragItem.template_id !== templateId) { setDragItem(null); setDropTarget(null); return; }
    const sourceFase = dragItem.fase;
    const sourceItems = atividades.filter(a => a.template_id === templateId && a.fase === sourceFase).sort((a, b) => a.ordem - b.ordem);
    const targetItems = sourceFase === targetFase ? sourceItems : atividades.filter(a => a.template_id === templateId && a.fase === targetFase).sort((a, b) => a.ordem - b.ordem);

    if (sourceFase === targetFase) {
      const oldIdx = sourceItems.findIndex(a => a.id === dragItem.id);
      if (oldIdx === targetIndex) { setDragItem(null); setDropTarget(null); return; }
      const reordered = [...sourceItems];
      const [moved] = reordered.splice(oldIdx, 1);
      reordered.splice(targetIndex > oldIdx ? targetIndex - 1 : targetIndex, 0, moved);
      await Promise.all(reordered.map((item, i) =>
        supabase.from('evento_template_atividades').update({ ordem: i } as any).eq('id', item.id)
      ));
    } else {
      const newSource = sourceItems.filter(a => a.id !== dragItem.id);
      const newTarget = [...targetItems];
      newTarget.splice(targetIndex, 0, dragItem);
      await Promise.all([
        supabase.from('evento_template_atividades').update({ fase: targetFase, ordem: targetIndex } as any).eq('id', dragItem.id),
        ...newSource.map((item, i) =>
          supabase.from('evento_template_atividades').update({ ordem: i } as any).eq('id', item.id)
        ),
        ...newTarget.filter(item => item.id !== dragItem.id).map((item, i) =>
          supabase.from('evento_template_atividades').update({ ordem: i >= targetIndex ? i + 1 : i } as any).eq('id', item.id)
        ),
      ]);
    }
    setDragItem(null);
    setDropTarget(null);
    loadAll(false);
  }

  function openEditTemplate(t: Template) {
    setEditingTemplate(t);
    setTemplateForm({ nome: t.nome, tipo: t.tipo, descricao: t.descricao || '' });
    setOpenTemplate(true);
  }

  async function handleAddAtividade() {
    if (!atvForm.atividade || !atvTargetId) return;
    const maxOrdem = atividades.filter(a => a.template_id === atvTargetId && a.fase === atvForm.fase).length;
    await supabase.from('evento_template_atividades').insert({ template_id: atvTargetId, fase: atvForm.fase, atividade: atvForm.atividade, ordem: maxOrdem });
    setAtvForm({ fase: 'lancamento', atividade: '' });
    setOpenAtv(false);
    loadAll();
  }

  async function handleDeleteAtividade(aId: string) {
    await supabase.from('evento_template_atividades').delete().eq('id', aId);
    loadAll();
  }

  async function handleAddMaterial() {
    if (!matForm.nome || !matTargetId) return;
    await supabase.from('evento_template_materiais').insert({ template_id: matTargetId, nome: matForm.nome });
    setMatForm({ nome: '' });
    setOpenMat(false);
    loadAll();
  }

  async function handleDeleteMaterial(mId: string) {
    await supabase.from('evento_template_materiais').delete().eq('id', mId);
    loadAll();
  }

  if (loading) return <div className="flex items-center justify-center py-20 text-muted-foreground">Carregando...</div>;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/eventos')}><ArrowLeft className="h-4 w-4 mr-2" />Voltar</Button>
        <h1 className="text-2xl font-bold text-foreground flex-1">Templates de Evento</h1>
        <Dialog open={openTemplate} onOpenChange={o => { setOpenTemplate(o); if (!o) { setEditingTemplate(null); setTemplateForm({ nome: '', tipo: 'workshop', descricao: '' }); } }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Novo Template</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingTemplate ? 'Editar Template' : 'Novo Template'}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Nome *</Label><Input value={templateForm.nome} onChange={e => setTemplateForm(f => ({ ...f, nome: e.target.value }))} /></div>
              <div><Label>Tipo</Label>
                <Select value={templateForm.tipo} onValueChange={v => setTemplateForm(f => ({ ...f, tipo: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TIPOS.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Descrição</Label><Textarea value={templateForm.descricao} onChange={e => setTemplateForm(f => ({ ...f, descricao: e.target.value }))} rows={2} /></div>
              <Button onClick={handleSaveTemplate} className="w-full">{editingTemplate ? 'Salvar' : 'Criar'}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {templates.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">Nenhum template criado ainda.</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {templates.map(template => {
            const tAtividades = atividades.filter(a => a.template_id === template.id);
            const tMateriais = templateMateriais.filter(m => m.template_id === template.id);
            const isExpanded = expandedId === template.id;
            return (
              <Card key={template.id}>
                <CardHeader className="flex-row items-center justify-between cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : template.id)}>
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-base">{template.nome}</CardTitle>
                    <Badge variant="secondary">{TIPOS.find(t => t.value === template.tipo)?.label || template.tipo}</Badge>
                    <span className="text-xs text-muted-foreground">{tAtividades.length} atividade(s) · {tMateriais.length} material(is)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); handleDuplicateTemplate(template); }} title="Duplicar"><Copy className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); openEditTemplate(template); }}><Edit className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); handleDeleteTemplate(template.id); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent>
                    {template.descricao && <p className="text-sm text-muted-foreground mb-4">{template.descricao}</p>}
                    {FASES_ORDER.map(fase => {
                      const items = tAtividades.filter(a => a.fase === fase).sort((a, b) => a.ordem - b.ordem);
                      return (
                        <div key={fase} className="mb-4 last:mb-0">
                          <h4 className="text-xs font-semibold text-foreground mb-1.5">{FASE_LABELS[fase]}</h4>
                          {items.length === 0 ? (
                            <div
                              className={cn("min-h-[30px] rounded-lg p-2 text-xs text-muted-foreground italic transition-colors", dropTarget?.templateId === template.id && dropTarget?.fase === fase ? "bg-primary/10" : "")}
                              onDragOver={e => { e.preventDefault(); setDropTarget({ templateId: template.id, fase, index: 0 }); }}
                              onDrop={() => handleDropTemplateAtv(template.id, fase, 0)}
                            >Sem atividades — arraste para cá</div>
                          ) : (
                            <div
                              className="space-y-1 min-h-[30px]"
                              onDragOver={e => { e.preventDefault(); if (items.length === 0) setDropTarget({ templateId: template.id, fase, index: 0 }); }}
                              onDrop={() => { if (items.length === 0) handleDropTemplateAtv(template.id, fase, 0); }}
                            >
                              {items.map((atv, idx) => (
                                <div key={atv.id}>
                                  <div
                                    className={cn("h-0.5 rounded transition-colors", dropTarget?.templateId === template.id && dropTarget?.fase === fase && dropTarget?.index === idx ? "bg-primary" : "bg-transparent")}
                                    onDragOver={e => { e.preventDefault(); setDropTarget({ templateId: template.id, fase, index: idx }); }}
                                    onDrop={e => { e.preventDefault(); e.stopPropagation(); handleDropTemplateAtv(template.id, fase, idx); }}
                                  />
                                  <div
                                    draggable
                                    onDragStart={() => setDragItem(atv)}
                                    onDragEnd={() => { setDragItem(null); setDropTarget(null); }}
                                    className={cn(
                                      "flex items-center gap-2 text-sm px-2 py-1 rounded border border-border cursor-grab active:cursor-grabbing transition-opacity",
                                      dragItem?.id === atv.id && "opacity-40"
                                    )}
                                  >
                                    <GripVertical className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                    <span className="flex-1">{atv.atividade}</span>
                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteAtividade(atv.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                                  </div>
                                  {idx === items.length - 1 && (
                                    <div
                                      className={cn("h-0.5 rounded transition-colors mt-0.5", dropTarget?.templateId === template.id && dropTarget?.fase === fase && dropTarget?.index === idx + 1 ? "bg-primary" : "bg-transparent")}
                                      onDragOver={e => { e.preventDefault(); setDropTarget({ templateId: template.id, fase, index: idx + 1 }); }}
                                      onDrop={e => { e.preventDefault(); e.stopPropagation(); handleDropTemplateAtv(template.id, fase, idx + 1); }}
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <Dialog open={openAtv && atvTargetId === template.id} onOpenChange={o => { setOpenAtv(o); if (!o) setAtvTargetId(''); }}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="mt-2" onClick={() => setAtvTargetId(template.id)}>
                          <Plus className="h-3.5 w-3.5 mr-1" />Atividade
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Nova Atividade no Template</DialogTitle></DialogHeader>
                        <div className="space-y-3">
                          <div><Label>Fase</Label>
                            <Select value={atvForm.fase} onValueChange={v => setAtvForm(f => ({ ...f, fase: v }))}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="lancamento">Lançamento</SelectItem>
                                <SelectItem value="pre_evento">Pré-Evento</SelectItem>
                                <SelectItem value="durante_evento">Durante o Evento</SelectItem>
                                <SelectItem value="pos_evento">Pós-Evento</SelectItem>
                            </SelectContent>
                            </Select>
                          </div>
                          <div><Label>Atividade *</Label><Input value={atvForm.atividade} onChange={e => setAtvForm(f => ({ ...f, atividade: e.target.value }))} /></div>
                          <Button onClick={handleAddAtividade} className="w-full">Adicionar</Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Materiais Section */}
                    <div className="mt-6 pt-4 border-t border-border">
                      <h4 className="text-xs font-semibold text-foreground mb-2 flex items-center gap-1"><FileText className="h-3.5 w-3.5" />Materiais do Template</h4>
                      {tMateriais.length === 0 ? <p className="text-xs text-muted-foreground italic">Sem materiais</p> : (
                        <div className="space-y-1">
                          {tMateriais.map((mat: any) => (
                            <div key={mat.id} className="flex items-center gap-2 text-sm px-2 py-1 rounded border border-border">
                              <FileText className="h-3 w-3 text-muted-foreground" />
                              <span className="flex-1">{mat.nome}</span>
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteMaterial(mat.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                            </div>
                          ))}
                        </div>
                      )}
                      <Dialog open={openMat && matTargetId === template.id} onOpenChange={o => { setOpenMat(o); if (!o) setMatTargetId(''); }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="mt-2" onClick={() => setMatTargetId(template.id)}>
                            <Plus className="h-3.5 w-3.5 mr-1" />Material
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader><DialogTitle>Novo Material no Template</DialogTitle></DialogHeader>
                          <div className="space-y-3">
                            <div><Label>Nome do Material *</Label><Input value={matForm.nome} onChange={e => setMatForm(f => ({ ...f, nome: e.target.value }))} placeholder="Ex: Folder, Banner, Apresentação..." /></div>
                            <Button onClick={handleAddMaterial} className="w-full">Adicionar</Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
