import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, Download, FileText, Image, FileSpreadsheet, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Anexo {
  id: string;
  nome_arquivo: string;
  caminho_storage: string;
  tamanho: number | null;
  tipo_mime: string | null;
  created_at: string;
}

interface FileAttachmentsProps {
  mentoradoId: string;
  diagnosticoId?: string | null;
  title?: string;
}

const formatFileSize = (bytes: number | null) => {
  if (!bytes) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (mime: string | null) => {
  if (!mime) return FileText;
  if (mime.startsWith('image/')) return Image;
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime.includes('csv')) return FileSpreadsheet;
  return FileText;
};

export default function FileAttachments({ mentoradoId, diagnosticoId, title = 'Anexos' }: FileAttachmentsProps) {
  const [anexos, setAnexos] = useState<Anexo[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAnexos();
  }, [mentoradoId, diagnosticoId]);

  const loadAnexos = async () => {
    let query = supabase.from('anexos').select('*').eq('mentorado_id', mentoradoId);
    if (diagnosticoId) {
      query = query.eq('diagnostico_id', diagnosticoId);
    } else if (diagnosticoId === null) {
      query = query.is('diagnostico_id', null);
    }
    const { data } = await query.order('created_at', { ascending: false });
    setAnexos((data as Anexo[]) || []);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = diagnosticoId
          ? `${mentoradoId}/diagnosticos/${diagnosticoId}/${timestamp}_${safeName}`
          : `${mentoradoId}/geral/${timestamp}_${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('anexos')
          .upload(path, file);

        if (uploadError) {
          toast.error(`Erro ao enviar ${file.name}: ${uploadError.message}`);
          continue;
        }

        const { error: dbError } = await supabase.from('anexos').insert({
          mentorado_id: mentoradoId,
          diagnostico_id: diagnosticoId || null,
          nome_arquivo: file.name,
          caminho_storage: path,
          tamanho: file.size,
          tipo_mime: file.type || null,
        } as any);

        if (dbError) {
          toast.error(`Erro ao registrar ${file.name}`);
        }
      }
      toast.success('Arquivo(s) enviado(s) com sucesso!');
      loadAnexos();
    } catch (err: any) {
      toast.error(err.message || 'Erro no upload');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownload = async (anexo: Anexo) => {
    const { data } = supabase.storage.from('anexos').getPublicUrl(anexo.caminho_storage);
    if (data?.publicUrl) {
      window.open(data.publicUrl, '_blank');
    }
  };

  const handleDelete = async (anexo: Anexo) => {
    if (!confirm(`Excluir o arquivo "${anexo.nome_arquivo}"?`)) return;
    
    await supabase.storage.from('anexos').remove([anexo.caminho_storage]);
    const { error } = await supabase.from('anexos').delete().eq('id', anexo.id);
    
    if (error) {
      toast.error('Erro ao excluir arquivo');
    } else {
      toast.success('Arquivo excluído!');
      loadAnexos();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {uploading ? 'Enviando...' : 'Anexar Arquivo'}
          </Button>
        </div>
      </div>

      {anexos.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">Nenhum anexo</p>
      ) : (
        <div className="space-y-2">
          {anexos.map(a => {
            const Icon = getFileIcon(a.tipo_mime);
            return (
              <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                <Icon className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.nome_arquivo}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(a.tamanho)} · {new Date(a.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDownload(a)}>
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(a)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
