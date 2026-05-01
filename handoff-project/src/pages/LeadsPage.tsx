import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Phone, Mail, MessageCircle, GripVertical, Edit, Trash2, Eye, RefreshCw, CheckCircle, Clock, AlertCircle, Copy, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const COLUMNS = [
  { id: 'novo', label: 'Novos Leads', color: 'bg-blue-500' },
  { id: 'em_contato', label: 'Leads em Contato', color: 'bg-yellow-500' },
  { id: 'em_reuniao', label: 'Leads em Reunião', color: 'bg-orange-500' },
  { id: 'convertido', label: 'Leads Convertidos', color: 'bg-green-500' },
  { id: 'desqualificado', label: 'Leads Desqualificados', color: 'bg-red-500' },
  { id: 'aquecimento', label: 'Leads para Aquecimento', color: 'bg-purple-500' },
];

type Lead = {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  whatsapp: string | null;
  status: string;
  observacoes: string | null;
  origem: string | null;
  created_at: string;
};

type ApiLog = {
  id: string;
  nome: string;
  email: string;
  origem: string | null;
  created_at: string;
  status: string;
};

function CopyBlock({ label, content, tall }: { label: string; content: string; tall?: boolean }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <p className="font-medium text-sm">{label}</p>
        <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-xs" onClick={handleCopy}>
          {copied ? <><Check className="h-3 w-3" /> Copiado</> : <><Copy className="h-3 w-3" /> Copiar</>}
        </Button>
      </div>
      <ScrollArea className={cn("rounded-lg border bg-muted/30", tall ? "h-[380px]" : "max-h-[200px]")}>
        <pre className="p-3 text-xs font-mono whitespace-pre select-all">{content}</pre>
      </ScrollArea>
    </div>
  );
}

function framerCode(apiUrl: string) {
  return `import React, { useState } from "react"

const API_URL = "${apiUrl}"
const API_KEY = "${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}"

interface LeadFormProps {
  origem?: string
  buttonText?: string
  successMessage?: string
  style?: React.CSSProperties
}

export default function LeadForm({
  origem = "site",
  buttonText = "Enviar",
  successMessage = "Enviado com sucesso!",
  style,
}: LeadFormProps) {
  const [form, setForm] = useState({ nome: "", email: "", whatsapp: "" })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!form.nome.trim() || !form.email.trim()) {
      setError("Nome e email são obrigatórios.")
      return
    }
    setLoading(true)
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: API_KEY },
        body: JSON.stringify({
          nome: form.nome.trim(),
          email: form.email.trim(),
          whatsapp: form.whatsapp.trim() || null,
          origem,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.error || "Erro ao enviar")
      }
      setSuccess(true)
      setForm({ nome: "", email: "", whatsapp: "" })
    } catch (err: any) {
      setError(err.message || "Erro ao enviar")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div style={{ ...containerStyle, ...style, textAlign: "center", padding: 40 }}>
        <p style={{ fontSize: 18, fontWeight: 600, color: "#16a34a" }}>✓</p>
        <p style={{ fontSize: 16, fontWeight: 500, marginTop: 8 }}>{successMessage}</p>
        <button onClick={() => setSuccess(false)} style={{ ...btnStyle, marginTop: 16, background: "#6b7280" }}>
          Enviar outro
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ ...containerStyle, ...style }}>
      <div style={fieldGroup}>
        <label style={labelStyle}>Nome *</label>
        <input type="text" placeholder="Seu nome completo" value={form.nome}
          onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} style={inputStyle} required />
      </div>
      <div style={fieldGroup}>
        <label style={labelStyle}>Email *</label>
        <input type="email" placeholder="seu@email.com" value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} style={inputStyle} required />
      </div>
      <div style={fieldGroup}>
        <label style={labelStyle}>WhatsApp</label>
        <input type="tel" placeholder="(00) 00000-0000" value={form.whatsapp}
          onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} style={inputStyle} />
      </div>
      {error && <p style={{ color: "#ef4444", fontSize: 13, margin: 0 }}>{error}</p>}
      <button type="submit" disabled={loading} style={{ ...btnStyle, opacity: loading ? 0.6 : 1 }}>
        {loading ? "Enviando..." : buttonText}
      </button>
    </form>
  )
}

const containerStyle: React.CSSProperties = {
  display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 480,
  fontFamily: "Inter, system-ui, sans-serif",
}
const fieldGroup: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4 }
const labelStyle: React.CSSProperties = { fontSize: 13, fontWeight: 500, color: "#374151" }
const inputStyle: React.CSSProperties = {
  padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db",
  fontSize: 14, outline: "none", width: "100%", boxSizing: "border-box",
}
const btnStyle: React.CSSProperties = {
  padding: "12px 24px", borderRadius: 8, border: "none", background: "#2563eb",
  color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", width: "100%",
}`;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', whatsapp: '', observacoes: '', origem: '' });
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);

  const loadLeads = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
    setLeads((data as Lead[]) || []);
    if (showLoading) setLoading(false);
  }, []);

  const loadApiLogs = useCallback(async () => {
    setLoadingLogs(true);
    const { data } = await supabase
      .from('leads')
      .select('id, nome, email, origem, created_at, status')
      .order('created_at', { ascending: false })
      .limit(50);
    setApiLogs((data as ApiLog[]) || []);
    setLoadingLogs(false);
  }, []);

  useEffect(() => { loadLeads(); }, [loadLeads]);

  const resetForm = () => setForm({ nome: '', email: '', telefone: '', whatsapp: '', observacoes: '', origem: '' });

  const handleSave = async () => {
    if (!form.nome || !form.email) { toast.error('Nome e email são obrigatórios'); return; }

    if (editLead) {
      const { error } = await supabase.from('leads').update({
        nome: form.nome, email: form.email, telefone: form.telefone || null,
        whatsapp: form.whatsapp || null, observacoes: form.observacoes || null, origem: form.origem || null,
      }).eq('id', editLead.id);
      if (error) { toast.error('Erro ao atualizar lead'); return; }
      toast.success('Lead atualizado');
    } else {
      const { error } = await supabase.from('leads').insert({
        nome: form.nome, email: form.email, telefone: form.telefone || null,
        whatsapp: form.whatsapp || null, observacoes: form.observacoes || null,
        origem: form.origem || 'manual', status: 'novo',
      });
      if (error) { toast.error('Erro ao criar lead'); return; }
      toast.success('Lead criado');
    }
    setDialogOpen(false);
    setEditLead(null);
    resetForm();
    loadLeads(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este lead?')) return;
    await supabase.from('leads').delete().eq('id', id);
    toast.success('Lead excluído');
    loadLeads(false);
  };

  const handleDrop = async (status: string) => {
    if (!dragging || leads.find(l => l.id === dragging)?.status === status) {
      setDragging(null);
      return;
    }
    await supabase.from('leads').update({ status }).eq('id', dragging);
    setLeads(prev => prev.map(l => l.id === dragging ? { ...l, status } : l));
    setDragging(null);
    toast.success('Lead movido');
  };

  const openEdit = (lead: Lead) => {
    setEditLead(lead);
    setForm({
      nome: lead.nome, email: lead.email, telefone: lead.telefone || '',
      whatsapp: lead.whatsapp || '', observacoes: lead.observacoes || '', origem: lead.origem || '',
    });
    setDialogOpen(true);
  };

  const openNew = () => {
    setEditLead(null);
    resetForm();
    setDialogOpen(true);
  };

  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/receive-lead`;

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Leads</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setDetailLead({ id: 'api', nome: '', email: '', telefone: null, whatsapp: null, status: '', observacoes: null, origem: null, created_at: '' }); loadApiLogs(); }}>
            API Info
          </Button>
          <Button onClick={openNew} size="sm"><Plus className="h-4 w-4 mr-1" />Novo Lead</Button>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4">
        {COLUMNS.map(col => {
          const colLeads = leads.filter(l => l.status === col.id);
          return (
            <div
              key={col.id}
              className="min-w-[260px] w-[260px] flex-shrink-0"
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(col.id)}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={cn('w-3 h-3 rounded-full', col.color)} />
                <h3 className="text-sm font-semibold text-foreground">{col.label}</h3>
                <span className="text-xs text-muted-foreground ml-auto">{colLeads.length}</span>
              </div>
              <div className="space-y-2 min-h-[100px] rounded-lg bg-muted/30 p-2">
                {colLeads.map(lead => (
                  <Card
                    key={lead.id}
                    draggable
                    onDragStart={() => setDragging(lead.id)}
                    className={cn(
                      'cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md',
                      dragging === lead.id && 'opacity-50'
                    )}
                  >
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <p className="font-medium text-sm text-foreground leading-tight">{lead.nome}</p>
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" /><span className="truncate">{lead.email}</span>
                        </div>
                        {lead.telefone && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" /><span>{lead.telefone}</span>
                          </div>
                        )}
                        {lead.whatsapp && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MessageCircle className="h-3 w-3" /><span>{lead.whatsapp}</span>
                          </div>
                        )}
                      </div>
                      {lead.origem && (
                        <span className="inline-block text-[10px] bg-accent text-accent-foreground px-1.5 py-0.5 rounded">{lead.origem}</span>
                      )}
                      <div className="flex gap-1 pt-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setDetailLead(lead)}>
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEdit(lead)}>
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDelete(lead.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dialog criar/editar */}
      <Dialog open={dialogOpen} onOpenChange={v => { if (!v) { setDialogOpen(false); setEditLead(null); resetForm(); } }}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>{editLead ? 'Editar Lead' : 'Novo Lead'}</DialogTitle></DialogHeader>
          <div className="space-y-3 p-5">
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Nome *</Label><Input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} /></div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Email *</Label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Telefone</Label><Input value={form.telefone} onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))} /></div>
              <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))} /></div>
            </div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Origem</Label><Input value={form.origem} onChange={e => setForm(f => ({ ...f, origem: e.target.value }))} placeholder="Ex: site, evento, indicação" /></div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3"><Label>Observações</Label><Textarea value={form.observacoes} onChange={e => setForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4"><Button onClick={handleSave}>{editLead ? 'Salvar' : 'Criar'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog detalhes / API */}
      <Dialog open={!!detailLead} onOpenChange={v => { if (!v) setDetailLead(null); }}>
        <DialogContent className={cn("max-w-lg p-0 gap-0", detailLead?.id === 'api' && "max-w-4xl max-h-[90vh] overflow-hidden flex flex-col")}>
          {detailLead?.id === 'api' ? (
            <>
              <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>API para receber Leads</DialogTitle></DialogHeader>
              <Tabs defaultValue="logs" className="flex-1 overflow-hidden flex flex-col p-5">
                <TabsList className="w-full grid grid-cols-3 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-1">
                  <TabsTrigger value="logs">Log de Requests</TabsTrigger>
                  <TabsTrigger value="docs">Documentação API</TabsTrigger>
                  <TabsTrigger value="framer">Componente Framer</TabsTrigger>
                </TabsList>

                {/* Tab: Logs */}
                <TabsContent value="logs" className="flex-1 overflow-auto mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">Últimos leads recebidos via API</p>
                    <Button variant="ghost" size="sm" className="h-7 px-2" onClick={loadApiLogs} disabled={loadingLogs}>
                      <RefreshCw className={cn("h-3.5 w-3.5", loadingLogs && "animate-spin")} />
                    </Button>
                  </div>
                  {apiLogs.length === 0 && !loadingLogs ? (
                    <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-8 text-center text-sm text-muted-foreground">
                      Nenhum lead recebido ainda. Os registros aparecerão aqui quando a API for chamada.
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px] rounded-[10px] border border-white bg-[hsl(var(--background-card))]">
                      <div className="p-2 space-y-1">
                        {apiLogs.map(log => (
                          <div key={log.id} className="flex items-center gap-2 text-xs py-1.5 px-2 rounded hover:bg-muted/50 font-mono">
                            <CheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0" />
                            <span className="text-muted-foreground shrink-0">
                              {new Date(log.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 shrink-0">
                              {log.origem || 'api'}
                            </Badge>
                            <span className="text-foreground truncate">{log.nome}</span>
                            <span className="text-muted-foreground truncate ml-auto">{log.email}</span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                  <p className="text-[10px] text-muted-foreground">Mostrando os últimos {apiLogs.length} registros</p>
                </TabsContent>

                {/* Tab: API Docs */}
                <TabsContent value="docs" className="flex-1 overflow-auto mt-4">
                  <ScrollArea className="h-[450px] rounded-[10px] border border-white bg-[hsl(var(--background-card))]">
                    <div className="space-y-4 p-4 text-sm">
                      <p className="text-muted-foreground">Envie os dados do formulário via <strong>POST</strong> para a URL abaixo:</p>
                      <CopyBlock label="URL" content={apiUrl} />
                      <CopyBlock label="Headers" content={`Content-Type: application/json\napikey: ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`} />
                      <CopyBlock label="Body (JSON)" content={JSON.stringify({ nome: "João Silva", email: "joao@email.com", whatsapp: "(11) 99999-0000", origem: "site" }, null, 2)} />
                      <p className="text-xs text-muted-foreground">Campos obrigatórios: <strong>nome</strong> e <strong>email</strong>. Os demais são opcionais.</p>
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Tab: Framer Component */}
                <TabsContent value="framer" className="flex-1 overflow-auto mt-4">
                  <div className="space-y-3 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4">
                    <p className="text-sm text-muted-foreground">Copie o código abaixo e adicione como <strong>Code Component</strong> no Framer.</p>
                    <CopyBlock label="Componente React" content={framerCode(apiUrl)} tall />
                  </div>
                </TabsContent>
              </Tabs>
            </>
          ) : detailLead && (
            <>
              <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>{detailLead.nome}</DialogTitle></DialogHeader>
              <div className="p-5 text-sm">
                <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4 space-y-2">
                  <p><strong>Email:</strong> {detailLead.email}</p>
                  {detailLead.telefone && <p><strong>Telefone:</strong> {detailLead.telefone}</p>}
                  {detailLead.whatsapp && <p><strong>WhatsApp:</strong> {detailLead.whatsapp}</p>}
                  {detailLead.origem && <p><strong>Origem:</strong> {detailLead.origem}</p>}
                  <p><strong>Status:</strong> {COLUMNS.find(c => c.id === detailLead.status)?.label}</p>
                  {detailLead.observacoes && <p><strong>Observações:</strong> {detailLead.observacoes}</p>}
                  <p className="text-xs text-muted-foreground">Criado em: {new Date(detailLead.created_at).toLocaleString('pt-BR')}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
