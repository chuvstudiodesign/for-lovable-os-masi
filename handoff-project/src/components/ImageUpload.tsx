import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Camera, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

interface ImageUploadProps {
  currentUrl?: string | null;
  onUpload: (url: string) => void;
  onRemove?: () => void;
  folder: string;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'square';
  label?: string;
}

const sizeMap = { sm: 'h-16 w-16', md: 'h-24 w-24', lg: 'h-32 w-32' };

export default function ImageUpload({ currentUrl, onUpload, onRemove, folder, size = 'md', shape = 'square', label }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Selecione um arquivo de imagem');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Imagem deve ter no máximo 2MB');
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${folder}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('logos-fotos').upload(path, file);
      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage.from('logos-fotos').getPublicUrl(path);
      onUpload(publicUrl);
      toast.success('Imagem enviada!');
    } catch (err: any) {
      toast.error('Erro ao enviar imagem');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const roundedClass = shape === 'circle' ? 'rounded-full' : 'rounded-lg';

  return (
    <div className="flex flex-col items-center gap-2">
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      <div
        className={`relative ${sizeMap[size]} ${roundedClass} border-2 border-dashed border-border bg-muted/30 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary/50 transition-colors group`}
        onClick={() => !uploading && inputRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : currentUrl ? (
          <>
            <img src={currentUrl} alt="" className={`${sizeMap[size]} object-cover ${roundedClass}`} />
            <div className={`absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center ${roundedClass}`}>
              <Camera className="h-5 w-5 text-white" />
            </div>
          </>
        ) : (
          <Camera className="h-5 w-5 text-muted-foreground" />
        )}
        <input ref={inputRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
      </div>
      {currentUrl && onRemove && (
        <Button type="button" variant="ghost" size="sm" className="h-6 text-xs text-destructive" onClick={(e) => { e.stopPropagation(); onRemove(); }}>
          <X className="h-3 w-3 mr-1" /> Remover
        </Button>
      )}
    </div>
  );
}
