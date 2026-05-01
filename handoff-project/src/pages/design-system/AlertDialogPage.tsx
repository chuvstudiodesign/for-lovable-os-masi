import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

// Simulação visual do Dialog seguindo o design system
function DialogPreview({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-white bg-[hsl(var(--background-section))] shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
      <div className="border-b border-white px-6 pb-4 pt-5">
        <p className="text-[15px] font-semibold text-foreground">{title}</p>
        {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-2 p-5">{children}</div>
      <div className="flex justify-end gap-2 border-t border-white px-5 py-4">
        <Button variant="outline" size="sm">Cancelar</Button>
        <Button size="sm">Confirmar</Button>
      </div>
    </div>
  );
}

function FieldCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2 rounded-[10px] border border-white bg-[hsl(var(--background-card))] px-4 py-3 shadow-[0_4px_12px_rgba(15,23,42,0.04)]">
      <Label className="text-[13px]">{label}</Label>
      {children}
    </div>
  );
}

export default function AlertDialogPage() {
  const [sliderVal, setSliderVal] = useState(6);

  return (
    <PageWrapper>

      {/* ── Anatomia ─────────────────────────────────────────────────── */}
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Alert Dialog · Anatomia"
            subtitle="Todo pop-up, modal ou dialog do sistema segue esta estrutura: container na cor de section, campos na cor de card."
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <DSCard className="space-y-3">
                <p className="ds-label text-muted-foreground">Estrutura</p>
                <div className="space-y-1.5 text-[13px]">
                  {[
                    { part: "Overlay", spec: "bg-black/80 · cobre toda a tela" },
                    { part: "Container", spec: "bg-section · rounded-[10px] · border-white" },
                    { part: "Header", spec: "border-b border-white · px-6 pt-6 pb-4" },
                    { part: "Body", spec: "p-5 · max-h-[65vh] overflow-y-auto" },
                    { part: "Campo (Field Card)", spec: "bg-card · rounded-[10px] · border-white · px-4 py-3" },
                    { part: "Footer", spec: "border-t border-white · px-5 py-4" },
                  ].map(({ part, spec }) => (
                    <div key={part} className="flex gap-3">
                      <span className="w-32 shrink-0 font-semibold text-foreground">{part}</span>
                      <span className="text-muted-foreground">{spec}</span>
                    </div>
                  ))}
                </div>
              </DSCard>
              <DSCard className="space-y-3">
                <p className="ds-label text-muted-foreground">Regras</p>
                <ul className="space-y-1.5 text-[13px] text-muted-foreground">
                  <li>→ Container sempre na cor <strong className="text-foreground">--background-section</strong></li>
                  <li>→ Cada campo (label + input) é um <strong className="text-foreground">Field Card</strong> isolado</li>
                  <li>→ Nunca deixar campos soltos sobre o fundo cinza</li>
                  <li>→ Shadow do container: <code className="text-[11px]">0 16px 40px rgba(15,23,42,0.12)</code></li>
                  <li>→ Shadow do field card: <code className="text-[11px]">0 4px 12px rgba(15,23,42,0.04)</code></li>
                  <li>→ Scroll ativado no body quando conteúdo excede 65vh</li>
                </ul>
              </DSCard>
            </div>

            <DialogPreview title="Editar Interação" description="Edite os dados da interação abaixo.">
              <FieldCard label="Mentorado *">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Selecione o mentorado" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a">Metalúrgica São Paulo</SelectItem>
                    <SelectItem value="b">Imobiliária Cidade Nova</SelectItem>
                  </SelectContent>
                </Select>
              </FieldCard>
              <div className="grid grid-cols-2 gap-2">
                <FieldCard label="Data *">
                  <Input type="date" />
                </FieldCard>
                <FieldCard label="Hora">
                  <Input type="time" />
                </FieldCard>
              </div>
              <FieldCard label="Descritivo">
                <Textarea rows={2} placeholder="Descreva o que foi discutido..." />
              </FieldCard>
            </DialogPreview>
          </div>
        </SectionInner>
      </Section>

      {/* ── Slider (Range) ───────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Slider · Range"
            subtitle="Componente de seleção de valor numérico por arraste. O handle deslizante é chamado de Thumb."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DSCard className="space-y-6">
              <p className="ds-label text-muted-foreground">Variações</p>

              <div className="space-y-2">
                <Label className="text-[13px]">Padrão · Primary</Label>
                <Slider defaultValue={[6]} min={0} max={10} step={1} />
              </div>

              <div className="space-y-2">
                <Label className="text-[13px]">Com labels laterais</Label>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">Baixo</span>
                  <Slider value={[sliderVal]} onValueChange={v => setSliderVal(v[0])} min={0} max={10} step={1} className="flex-1" />
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">Alto</span>
                </div>
                <p className="text-[12px] text-muted-foreground text-right">Valor: <strong className="text-foreground">{sliderVal}/10</strong></p>
              </div>

              <div className="space-y-2 opacity-50 pointer-events-none">
                <Label className="text-[13px]">Disabled</Label>
                <Slider defaultValue={[4]} min={0} max={10} step={1} disabled />
              </div>
            </DSCard>

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">Anatomia do Slider</p>
              <div className="space-y-1.5 text-[13px]">
                {[
                  { part: "Track",  spec: "h-2 · rounded-full · bg-secondary" },
                  { part: "Range",  spec: "h-full · bg-primary (preenchimento até o thumb)" },
                  { part: "Thumb",  spec: "h-5 w-5 · rounded-full · bg-primary · shadow-md" },
                ].map(({ part, spec }) => (
                  <div key={part} className="flex gap-3">
                    <span className="w-16 shrink-0 font-semibold text-foreground">{part}</span>
                    <span className="text-muted-foreground">{spec}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 space-y-1.5 text-[13px] text-muted-foreground">
                <p>→ Thumb é sempre uma bolinha sólida na cor <strong className="text-foreground">--primary</strong></p>
                <p>→ Nunca usar borda (border) no thumb — apenas cor sólida + shadow</p>
                <p>→ Usar <code className="text-[11px]">step=1</code> para valores inteiros</p>
                <p>→ Sempre exibir o valor numérico ao lado do label</p>
              </div>
            </DSCard>
          </div>
        </SectionInner>
      </Section>

      {/* ── Uso dentro do Dialog ─────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Slider dentro do Alert Dialog"
            subtitle="Quando o Slider aparece em um dialog, ele fica dentro de um Field Card, como qualquer outro campo."
          />
          <div className="max-w-md">
            <DialogPreview title="Nível de Engajamento" description="Arraste para ajustar o engajamento do mentorado.">
              <FieldCard label={`Nível de Engajamento: ${sliderVal}/10`}>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">Não Engajado</span>
                  <Slider value={[sliderVal]} onValueChange={v => setSliderVal(v[0])} min={0} max={10} step={1} className="flex-1" />
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">Super Engajado</span>
                </div>
              </FieldCard>
            </DialogPreview>
          </div>
        </SectionInner>
      </Section>

    </PageWrapper>
  );
}
