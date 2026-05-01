import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, CalendarIcon, Gift, Plus, Trash2 } from "lucide-react";

export default function MentoradoFormPageDoc() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Mentorado Form Page"
            subtitle="Página de edição e cadastro de mentorado. É um componente de página composto por blocos de formulário, cards internos e áreas repetíveis."
          />
          <DSCard className="space-y-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <p className="text-xl font-bold text-foreground">Cadastro de Mentorado</p>
                <p className="text-sm text-muted-foreground">Fluxo completo de entrada e edição.</p>
              </div>
            </div>
          </DSCard>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Estrutura" title="Blocos Internos" subtitle="O componente de página existe, mas ele é formado por subcomponentes que não devem ser duplicados como se fossem independentes." />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Informações da Empresa</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2"><Label>Nome da Empresa</Label><Input placeholder="Techflow Solutions" /></div>
                <div className="space-y-2"><Label>CNPJ</Label><Input placeholder="00.000.000/0001-00" /></div>
                <div className="space-y-2"><Label>Observações</Label><Textarea rows={4} placeholder="Notas gerais do mentorado" /></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Sócios</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-base border border-white bg-[hsl(var(--background-section))] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-medium">Sócio 1</p>
                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                  <div className="space-y-2">
                    <Input placeholder="Nome" />
                    <Input placeholder="Email" />
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Gift className="h-3 w-3" />
                      <span>Campo de aniversário e hobbies entram como subcomponentes auxiliares.</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline"><Plus className="mr-2 h-4 w-4" />Adicionar Sócio</Button>
              </CardContent>
            </Card>
          </div>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Regra" title="Leitura de Sistema" subtitle="Isto é um componente de página, não uma primitive solta. Ele agrupa form cards, campos, áreas repetíveis e footer de ação." />
          <DSCard className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Page Component</Badge>
              <Badge variant="outline">Form Cards</Badge>
              <Badge variant="outline">Repeatable Sections</Badge>
              <Badge variant="outline">Primary Actions</Badge>
              <Badge variant="outline">Subcomponentes internos</Badge>
            </div>
            <p className="text-[13px] text-muted-foreground">Campos como data com <CalendarIcon className="inline h-3 w-3" /> calendário, uploads e listas de sócios pertencem a esta página, mas continuam sendo subcomponentes reutilizáveis dentro dela.</p>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
