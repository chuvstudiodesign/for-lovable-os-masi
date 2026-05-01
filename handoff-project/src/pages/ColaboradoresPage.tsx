import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Briefcase, Users, DollarSign, UserCheck, Edit, KeyRound, Loader2 } from 'lucide-react';
import { usePermissions } from '@/hooks/usePermissions';
import { toast } from '@/hooks/use-toast';
import ColaboradorFormDialog from '@/components/colaboradores/ColaboradorFormDialog';
import ColaboradorDetalheDialog from '@/components/colaboradores/ColaboradorDetalheDialog';
import PagamentosTable from '@/components/colaboradores/PagamentosTable';
import { ZAPSIGN_STATUS_LABEL, zapsignBadgeVariant } from '@/lib/zapsign-helpers';

type Colaborador = any;

export default function ColaboradoresPage() {
  const { user } = useAuth();
  const { hasPermission, isAdmin } = usePermissions();
  const canManage = hasPermission('action:gerir_colaboradores_pagamentos') || isAdmin;
  const [colabs, setColabs] = useState<Colaborador[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Colaborador | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [detalheId, setDetalheId] = useState<string | null>(null);
  const [linking, setLinking] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('colaboradores' as any)
      .select('*')
      .order('nome', { ascending: true });
    setColabs((data as any) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return colabs.filter(
      (c) => !q || c.nome?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.cargo?.toLowerCase().includes(q),
    );
  }, [colabs, search]);

  const stats = useMemo(() => {
    const ativos = colabs.filter((c) => c.status === 'ativo');
    const folhaAtiva = ativos.reduce((sum, c) => sum + Number(c.salario_atual || 0), 0);
    const semAcesso = ativos.filter((c) => !c.user_id).length;
    return {
      total: colabs.length,
      ativos: ativos.length,
      folha: folhaAtiva,
      semAcesso,
    };
  }, [colabs]);

  const handleLinkUser = async (c: Colaborador) => {
    setLinking(c.id);
    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'link_colaborador', colaborador_id: c.id },
      });
      if (error) throw error;
      toast({ title: 'Acesso criado', description: `Usuário vinculado a ${c.nome}.` });
      load();
    } catch (e: any) {
      toast({ title: 'Erro', description: e.message, variant: 'destructive' });
    } finally {
      setLinking(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Briefcase className="h-6 w-6" /> Colaboradores
          </h1>
          <p className="text-sm text-muted-foreground">Gestão de funcionários, salários e folha de pagamento.</p>
        </div>
        {canManage && (
          <Button onClick={() => { setEditing(null); setShowForm(true); }}>
            <Plus className="h-4 w-4 mr-2" /> Novo Colaborador
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><Users className="h-4 w-4" />Total</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><UserCheck className="h-4 w-4" />Ativos</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.ativos}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><DollarSign className="h-4 w-4" />Folha mensal</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">R$ {stats.folha.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground flex items-center gap-2"><KeyRound className="h-4 w-4" />Sem acesso</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.semAcesso}</div></CardContent></Card>
      </div>

      <Tabs defaultValue="lista">
        <TabsList>
          <TabsTrigger value="lista">Colaboradores</TabsTrigger>
          <TabsTrigger value="pagamentos">Folha de Pagamento</TabsTrigger>
        </TabsList>

        <TabsContent value="lista" className="space-y-4">
          <Input placeholder="Buscar por nome, email, cargo..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md bg-[hsl(var(--background-card))]" />
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Área</TableHead>
                    <TableHead>Vínculo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Salário</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Contrato</TableHead>
                    <TableHead>Acesso</TableHead>
                    {canManage && <TableHead></TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">Nenhum colaborador encontrado.</TableCell></TableRow>
                  ) : filtered.map((c) => (
                    <TableRow key={c.id} className="cursor-pointer" onClick={() => setDetalheId(c.id)}>
                      <TableCell className="font-medium">{c.nome}<div className="text-xs text-muted-foreground">{c.email}</div></TableCell>
                      <TableCell>{c.cargo || '-'}{c.senioridade && <div className="text-xs text-muted-foreground">{c.senioridade}</div>}</TableCell>
                      <TableCell>{c.area || '-'}</TableCell>
                      <TableCell>{c.vinculo}</TableCell>
                      <TableCell><Badge variant="outline">{c.tipo_contrato}</Badge></TableCell>
                      <TableCell className="text-right">R$ {Number(c.salario_atual || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                      <TableCell><Badge variant={c.status === 'ativo' ? 'default' : 'secondary'}>{c.status}</Badge></TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-muted-foreground">Serv.:</span>
                            {c.zapsign_contrato_token ? (
                              <Badge variant={zapsignBadgeVariant(c.zapsign_contrato_status)} className="text-[10px] py-0">
                                {ZAPSIGN_STATUS_LABEL[c.zapsign_contrato_status] || c.zapsign_contrato_status || 'Sem status'}
                              </Badge>
                            ) : <span className="text-muted-foreground">—</span>}
                          </div>
                          {c.status === 'desligado' && (
                            <div className="flex items-center gap-1 text-xs">
                              <span className="text-muted-foreground">Distr.:</span>
                              {c.zapsign_distrato_token ? (
                                <Badge variant={zapsignBadgeVariant(c.zapsign_distrato_status)} className="text-[10px] py-0">
                                  {ZAPSIGN_STATUS_LABEL[c.zapsign_distrato_status] || c.zapsign_distrato_status || 'Sem status'}
                                </Badge>
                              ) : <span className="text-muted-foreground">—</span>}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{c.user_id ? <Badge variant="secondary">Vinculado</Badge> : canManage ? (
                        <Button size="sm" variant="outline" disabled={linking === c.id} onClick={(e) => { e.stopPropagation(); handleLinkUser(c); }}>
                          {linking === c.id ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Criar acesso'}
                        </Button>
                      ) : <span className="text-xs text-muted-foreground">—</span>}</TableCell>
                      {canManage && (
                        <TableCell><Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); setEditing(c); setShowForm(true); }}><Edit className="h-4 w-4" /></Button></TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pagamentos">
          <PagamentosTable colaboradores={colabs} canManage={canManage} />
        </TabsContent>
      </Tabs>

      <ColaboradorFormDialog
        open={showForm}
        onOpenChange={setShowForm}
        colaborador={editing}
        colaboradoresAll={colabs}
        onSaved={() => { setShowForm(false); load(); }}
      />
      <ColaboradorDetalheDialog
        colaboradorId={detalheId}
        onClose={() => setDetalheId(null)}
        canManage={canManage}
      />
    </div>
  );
}
