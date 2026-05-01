import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { UserPlus, Trash2, Shield, Loader2, Edit, Stethoscope, ClipboardList, Key, KeyRound, History, Briefcase, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { MODULE_PERMISSIONS, ACTION_PERMISSIONS, ALL_PERMISSIONS } from '@/hooks/usePermissions';

interface UserItem {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  role: string;
  display_name: string;
  is_consultor: boolean;
  is_mentor: boolean;
  is_colaborador: boolean;
  is_terceiro: boolean;
  terceiro_origem: string;
}

export default function ConfiguracoesPage() {
  const { session } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteUser, setDeleteUser] = useState<UserItem | null>(null);
  const [editUser, setEditUser] = useState<UserItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editIsTerceiro, setEditIsTerceiro] = useState(false);
  const [editTerceiroOrigem, setEditTerceiroOrigem] = useState('');
  const [form, setForm] = useState({ email: '', password: '', role: 'operacao', display_name: '' });
  const [submitting, setSubmitting] = useState(false);

  // Permissions dialog state
  const [permUser, setPermUser] = useState<UserItem | null>(null);
  const [permSet, setPermSet] = useState<Set<string>>(new Set());
  const [permLoading, setPermLoading] = useState(false);
  const [permSaving, setPermSaving] = useState(false);

  // (Self password change moved to global UserMenu)

  // Reset another user's password (admin)
  const [resetPwUser, setResetPwUser] = useState<UserItem | null>(null);
  const [resetNewPw, setResetNewPw] = useState('');
  const [resetPwSaving, setResetPwSaving] = useState(false);

  // Deleted users history
  const [deletedOpen, setDeletedOpen] = useState(false);
  const [deletedUsers, setDeletedUsers] = useState<any[]>([]);
  const [deletedLoading, setDeletedLoading] = useState(false);

  const openDeleted = async () => {
    setDeletedOpen(true);
    setDeletedLoading(true);
    try {
      const data = await callFn({ action: 'list_deleted' });
      setDeletedUsers(data);
    } catch (e: any) {
      toast.error('Erro ao carregar histórico: ' + e.message);
    }
    setDeletedLoading(false);
  };

  const callFn = async (body: any) => {
    const { data, error } = await supabase.functions.invoke('manage-users', { body });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  };

  const loadUsers = async () => {
    try {
      const data = await callFn({ action: 'list' });
      setUsers(data);
    } catch (e: any) {
      toast.error('Erro ao carregar usuários: ' + e.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (session) loadUsers();
  }, [session]);

  // ── Permissions ────────────────────────────────────────────────
  const openPermissions = async (u: UserItem) => {
    setPermUser(u);
    setPermLoading(true);
    try {
      const { data } = await supabase
        .from('user_permissions')
        .select('permission')
        .eq('user_id', u.id);
      setPermSet(new Set((data || []).map((r: any) => r.permission)));
    } catch {
      setPermSet(new Set());
    }
    setPermLoading(false);
  };

  const togglePerm = (key: string) => {
    setPermSet((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAll = (keys: readonly { key: string }[], checked: boolean) => {
    setPermSet((prev) => {
      const next = new Set(prev);
      keys.forEach((p) => {
        if (checked) next.add(p.key);
        else next.delete(p.key);
      });
      return next;
    });
  };

  const savePermissions = async () => {
    if (!permUser) return;
    setPermSaving(true);
    try {
      // Delete existing (capture error — RLS may silently block)
      const { error: delError } = await supabase
        .from('user_permissions')
        .delete()
        .eq('user_id', permUser.id);
      if (delError) throw delError;
      // Insert new
      if (permSet.size > 0) {
        const rows = Array.from(permSet).map((permission) => ({
          user_id: permUser.id,
          permission,
        }));
        const { error } = await supabase.from('user_permissions').insert(rows);
        if (error) throw error;
      }
      toast.success('Permissões atualizadas');
      setPermUser(null);
    } catch (e: any) {
      toast.error('Erro ao salvar permissões: ' + e.message);
    }
    setPermSaving(false);
  };

  // ── CRUD handlers ──────────────────────────────────────────────
  const handleCreate = async () => {
    if (!form.email || !form.password) {
      toast.error('Preencha email e senha');
      return;
    }
    setSubmitting(true);
    try {
      const result = await callFn({ action: 'create', email: form.email, password: form.password, role: form.role });
      if (form.display_name && result.user_id) {
        await callFn({ action: 'update_name', user_id: result.user_id, display_name: form.display_name });
      }
      toast.success('Usuário criado com sucesso');
      setAddOpen(false);
      setForm({ email: '', password: '', role: 'operacao', display_name: '' });
      loadUsers();
    } catch (e: any) {
      toast.error('Erro ao criar usuário: ' + e.message);
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    setSubmitting(true);
    try {
      await callFn({ action: 'delete', user_id: deleteUser.id });
      toast.success('Usuário removido');
      setDeleteUser(null);
      loadUsers();
    } catch (e: any) {
      toast.error('Erro: ' + e.message);
    }
    setSubmitting(false);
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await callFn({ action: 'update_role', user_id: userId, role });
      toast.success('Perfil atualizado');
      loadUsers();
    } catch (e: any) {
      toast.error('Erro: ' + e.message);
    }
  };

  const handleToggleFlag = async (userId: string, flag: 'is_consultor' | 'is_mentor', value: boolean) => {
    try {
      await callFn({ action: 'update_profile_flags', user_id: userId, [flag]: value });
      toast.success('Atualizado');
      loadUsers();
    } catch (e: any) {
      toast.error('Erro: ' + e.message);
    }
  };

  const handleEditUser = async () => {
    if (!editUser) return;
    setSubmitting(true);
    try {
      if (!editUser.is_colaborador) {
        if (editName !== (editUser.display_name || '')) {
          await callFn({ action: 'update_name', user_id: editUser.id, display_name: editName });
        }
        if (editEmail && editEmail !== editUser.email) {
          await callFn({ action: 'update_email', user_id: editUser.id, email: editEmail });
        }
        await callFn({
          action: 'update_terceiro',
          user_id: editUser.id,
          is_terceiro: editIsTerceiro,
          terceiro_origem: editIsTerceiro ? editTerceiroOrigem : '',
        });
      }
      toast.success('Usuário atualizado');
      setEditUser(null);
      loadUsers();
    } catch (e: any) {
      toast.error('Erro: ' + e.message);
    }
    setSubmitting(false);
  };

  const roleLabel = (role: string) =>
    role === 'admin' ? 'Administrador' : 'Operação';

  // ── Password handlers ─────────────────────────────────────────

  const handleResetUserPassword = async () => {
    if (!resetPwUser) return;
    if (!resetNewPw || resetNewPw.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres');
      return;
    }
    setResetPwSaving(true);
    try {
      await callFn({ action: 'reset_password', user_id: resetPwUser.id, password: resetNewPw });
      toast.success('Senha redefinida com sucesso');
      setResetPwUser(null);
      setResetNewPw('');
    } catch (e: any) {
      toast.error('Erro: ' + e.message);
    }
    setResetPwSaving(false);
  };

  const allModulesChecked = MODULE_PERMISSIONS.every((p) => permSet.has(p.key));
  const allActionsChecked = ACTION_PERMISSIONS.every((p) => permSet.has(p.key));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestão de Acessos</h1>
          <p className="text-muted-foreground text-sm mt-1">Gerencie os usuários, perfis e permissões de acesso à plataforma</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={openDeleted}>
            <History className="mr-2 h-4 w-4" /> Histórico de Removidos
          </Button>
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus className="mr-2 h-4 w-4" /> Novo Usuário
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <Card key={u.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="flex items-center justify-between py-4 px-5">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Shield className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground truncate">
                        {u.display_name || u.email}
                      </p>
                      {u.display_name && (
                        <span className="text-xs text-muted-foreground truncate">({u.email})</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {!u.display_name && <span className="text-destructive font-medium">Sem nome · </span>}
                      Criado em {new Date(u.created_at).toLocaleDateString('pt-BR')}
                      {' · '}
                      Último login: {u.last_sign_in_at
                        ? new Date(u.last_sign_in_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
                        : 'Nunca'}
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {u.is_colaborador && (
                        <span className="flex items-center gap-1 text-xs text-primary font-medium">
                          <Briefcase className="h-3 w-3" /> Colaborador (sincronizado)
                        </span>
                      )}
                      {u.is_terceiro && (
                        <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
                          <ExternalLink className="h-3 w-3" /> Terceiro{u.terceiro_origem ? ` · ${u.terceiro_origem}` : ''}
                        </span>
                      )}
                      {u.is_mentor && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Stethoscope className="h-3 w-3" /> Mentor
                        </span>
                      )}
                      {u.is_consultor && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <ClipboardList className="h-3 w-3" /> Consultor
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="shrink-0">
                    {roleLabel(u.role)}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <div className="flex items-center gap-2 border-r pr-3">
                    <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                      <Checkbox checked={u.is_mentor} onCheckedChange={(v) => handleToggleFlag(u.id, 'is_mentor', !!v)} />
                      Mentor
                    </label>
                    <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                      <Checkbox checked={u.is_consultor} onCheckedChange={(v) => handleToggleFlag(u.id, 'is_consultor', !!v)} />
                      Consultor
                    </label>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Permissões"
                    onClick={() => openPermissions(u)}
                    disabled={u.role === 'admin'}
                  >
                    <Key className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Redefinir senha"
                    onClick={() => { setResetPwUser(u); setResetNewPw(''); }}
                  >
                    <KeyRound className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Editar nome"
                    onClick={() => {
                      setEditUser(u);
                      setEditName(u.display_name || '');
                      setEditEmail(u.email || '');
                      setEditIsTerceiro(u.is_terceiro || false);
                      setEditTerceiroOrigem(u.terceiro_origem || '');
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Select value={u.role} onValueChange={(v) => handleRoleChange(u.id, v)}>
                    <SelectTrigger className="w-36 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrador</SelectItem>
                      <SelectItem value="operacao">Operação</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" className="hover:text-destructive" onClick={() => setDeleteUser(u)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Permissions Dialog */}
      <Dialog open={!!permUser} onOpenChange={() => setPermUser(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto p-0 gap-0">
          <DialogHeader>
            <DialogTitle className="border-b border-white px-6 pb-4 pt-6">Permissões — {permUser?.display_name || permUser?.email}</DialogTitle>
          </DialogHeader>
          {permLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4 space-y-5">
              {/* Modules */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-foreground">Módulos (Menu)</h3>
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <Checkbox
                      checked={allModulesChecked}
                      onCheckedChange={(v) => toggleAll(MODULE_PERMISSIONS, !!v)}
                    />
                    Todos
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {MODULE_PERMISSIONS.map((p) => (
                    <label key={p.key} className="flex items-center gap-2 text-sm cursor-pointer py-1">
                      <Checkbox checked={permSet.has(p.key)} onCheckedChange={() => togglePerm(p.key)} />
                      {p.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-foreground">Ações</h3>
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <Checkbox
                      checked={allActionsChecked}
                      onCheckedChange={(v) => toggleAll(ACTION_PERMISSIONS, !!v)}
                    />
                    Todos
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ACTION_PERMISSIONS.map((p) => (
                    <label key={p.key} className="flex items-center gap-2 text-sm cursor-pointer py-1">
                      <Checkbox checked={permSet.has(p.key)} onCheckedChange={() => togglePerm(p.key)} />
                      {p.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setPermUser(null)}>Cancelar</Button>
            <Button onClick={savePermissions} disabled={permSaving}>
              {permSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar Permissões
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add User Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>Novo Usuário</DialogTitle></DialogHeader>
          <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4 space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder="Nome do usuário" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="usuario@email.com" />
            </div>
            <div className="space-y-2">
              <Label>Senha</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Senha do usuário" />
            </div>
            <div className="space-y-2">
              <Label>Perfil</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="operacao">Operação</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar Usuário
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Name Dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader>
            <DialogTitle className="border-b border-white px-6 pb-4 pt-6">Editar Usuário</DialogTitle>
          </DialogHeader>
          {editUser?.is_colaborador ? (
            <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4 space-y-4">
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
                <div className="flex items-center gap-2 font-medium text-primary mb-1">
                  <Briefcase className="h-4 w-4" /> Vinculado a Colaborador
                </div>
                <p className="text-muted-foreground text-xs">
                  Nome e e-mail deste usuário são gerenciados pelo cadastro de colaborador para evitar duplicidade. Edite os dados em <strong>Colaboradores</strong> e a alteração será refletida aqui automaticamente.
                </p>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Nome atual</Label>
                <p className="text-sm">{editUser.display_name || '—'}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">E-mail atual</Label>
                <p className="text-sm">{editUser.email}</p>
              </div>
            </div>
          ) : (
            <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4 space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Nome do usuário" />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="email@exemplo.com" />
              </div>
              <div className="space-y-2 rounded-lg border p-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={editIsTerceiro} onCheckedChange={(v) => setEditIsTerceiro(!!v)} />
                  <span className="font-medium">É um terceiro / parceiro externo</span>
                </label>
                {editIsTerceiro && (
                  <div className="space-y-1 pl-6">
                    <Label className="text-xs">Origem (empresa / parceria)</Label>
                    <Input
                      value={editTerceiroOrigem}
                      onChange={(e) => setEditTerceiroOrigem(e.target.value)}
                      placeholder="Ex: Consultoria XYZ, Cliente ABC..."
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setEditUser(null)}>
              {editUser?.is_colaborador ? 'Fechar' : 'Cancelar'}
            </Button>
            {!editUser?.is_colaborador && (
              <Button onClick={handleEditUser} disabled={submitting}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6"><DialogTitle>Remover Usuário</DialogTitle></DialogHeader>
          <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4">
            <p className="text-sm text-muted-foreground">
              Tem certeza que deseja remover <strong>{deleteUser?.email}</strong>? Esta ação não pode ser desfeita.
            </p>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setDeleteUser(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>



      {/* Admin: Reset User Password Dialog */}
      <Dialog open={!!resetPwUser} onOpenChange={(o) => { if (!o) { setResetPwUser(null); setResetNewPw(''); } }}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader>
            <DialogTitle className="border-b border-white px-6 pb-4 pt-6">Redefinir Senha</DialogTitle>
          </DialogHeader>
          <div className="m-5 rounded-[10px] border border-white bg-[hsl(var(--background-card))] p-4 space-y-4">
            <div className="space-y-1">
              <Label>Usuário</Label>
              <p className="text-sm text-muted-foreground">{resetPwUser?.display_name || resetPwUser?.email}</p>
            </div>
            <div className="space-y-2">
              <Label>Nova senha</Label>
              <Input type="password" value={resetNewPw} onChange={(e) => setResetNewPw(e.target.value)} placeholder="Mínimo 6 caracteres" autoComplete="new-password" />
            </div>
            <p className="text-xs text-muted-foreground">
              O usuário será informado da nova senha por você. Recomende que ele faça login e troque pelo botão "Minha Senha".
            </p>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setResetPwUser(null)}>Cancelar</Button>
            <Button onClick={handleResetUserPassword} disabled={resetPwSaving}>
              {resetPwSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Redefinir Senha
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Deleted Users History */}
      <Dialog open={deletedOpen} onOpenChange={setDeletedOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto p-0 gap-0">
          <DialogHeader>
            <DialogTitle className="border-b border-white px-6 pb-4 pt-6">Histórico de Usuários Removidos</DialogTitle>
          </DialogHeader>
          {deletedLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : deletedUsers.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Nenhum usuário foi removido ainda.</p>
          ) : (
            <div className="space-y-2 p-5">
              {deletedUsers.map((d) => (
                <Card key={d.id}>
                  <CardContent className="py-3 px-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground truncate">
                            {d.display_name || d.email || '(sem dados)'}
                          </p>
                          {d.display_name && d.email && (
                            <span className="text-xs text-muted-foreground truncate">({d.email})</span>
                          )}
                          <Badge variant={d.role === 'admin' ? 'default' : 'secondary'} className="shrink-0 text-xs">
                            {d.role === 'admin' ? 'Administrador' : 'Operação'}
                          </Badge>
                          {d.was_mentor && <Badge variant="outline" className="text-xs">Mentor</Badge>}
                          {d.was_consultor && <Badge variant="outline" className="text-xs">Consultor</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Removido em {new Date(d.deleted_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                          {d.deleted_by_email && <> · por <strong>{d.deleted_by_email}</strong></>}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {d.user_created_at && <>Conta criada em {new Date(d.user_created_at).toLocaleDateString('pt-BR')} · </>}
                          Último login: {d.last_sign_in_at
                            ? new Date(d.last_sign_in_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
                            : 'Nunca'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
