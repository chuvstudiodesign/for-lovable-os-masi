import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { LogOut, Lock, User as UserIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Props {
  collapsed?: boolean;
}

export default function UserMenu({ collapsed }: Props) {
  const { signOut, user } = useAuth();
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
  };

  const handleChangePassword = async () => {
    if (!newPw || newPw.length < 6) {
      toast.error('A nova senha deve ter no mínimo 6 caracteres');
      return;
    }
    if (newPw !== confirmPw) {
      toast.error('As senhas não coincidem');
      return;
    }
    const email = user?.email;
    if (!email) {
      toast.error('Sessão inválida');
      return;
    }
    setSaving(true);
    try {
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password: currentPw,
      });
      if (signInErr) {
        toast.error('Senha atual incorreta');
        setSaving(false);
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: newPw });
      if (error) throw error;
      toast.success('Senha alterada com sucesso');
      setPwOpen(false);
      resetForm();
    } catch (e: any) {
      toast.error('Erro ao alterar senha: ' + e.message);
    }
    setSaving(false);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 rounded-base text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              collapsed && "justify-center px-0"
            )}
          >
            <UserIcon className="h-4 w-4 shrink-0" />
            {!collapsed && (
              <span className="text-sm truncate flex-1 text-left">
                {user?.email}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-56">
          <DropdownMenuLabel className="truncate">{user?.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setPwOpen(true)}>
            <Lock className="mr-2 h-4 w-4" /> Alterar minha senha
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={signOut} className="text-destructive focus:text-destructive">
            <LogOut className="mr-2 h-4 w-4" /> Sair
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={pwOpen}
        onOpenChange={(o) => {
          if (!o) resetForm();
          setPwOpen(o);
        }}
      >
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b border-white px-6 pb-4 pt-6">
            <DialogTitle>Alterar Minha Senha</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 p-5">
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2">
              <Label>Senha atual</Label>
              <Input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Digite sua senha atual"
                autoComplete="current-password"
              />
            </div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2">
              <Label>Nova senha</Label>
              <Input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
              />
            </div>
            <div className="rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 space-y-2">
              <Label>Confirmar nova senha</Label>
              <Input
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Repita a nova senha"
                autoComplete="new-password"
              />
            </div>
          </div>
          <DialogFooter className="border-t border-white px-5 py-4">
            <Button variant="outline" onClick={() => setPwOpen(false)}>Cancelar</Button>
            <Button onClick={handleChangePassword} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Alterar Senha
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
