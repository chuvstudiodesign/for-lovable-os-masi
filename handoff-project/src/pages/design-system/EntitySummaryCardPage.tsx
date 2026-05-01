import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Cake, GripVertical, Users } from "lucide-react";

export default function EntitySummaryCardPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Entity Summary Card"
            subtitle="Família de cards compactos para empresa, evento, lead, aniversariante, onboarding ou interação."
          />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card className="group transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <Cake className="h-4 w-4 shrink-0 text-rose-500" />
                      <span className="truncate text-sm font-semibold">Maria Helena</span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">Clínica Vida Saúde</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="outline" className="text-[10px]">Sem brinde</Badge>
                      <Badge variant="secondary" className="text-[10px]">WhatsApp</Badge>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Registrar</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-tight">Workshop de Vendas 2026</CardTitle>
                  <Badge variant="outline" className="border-primary/30 text-primary">Em andamento</Badge>
                </div>
                <Badge variant="secondary" className="w-fit text-xs">Workshop</Badge>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>18 de maio 2026</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" />
                  <span>42 convidado(s)</span>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="space-y-2 p-3">
                <div className="flex items-start justify-between">
                  <p className="text-sm font-medium leading-tight text-foreground">Imobiliária Cidade Nova</p>
                  <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>lead@empresa.com</p>
                  <p>(11) 99999-9999</p>
                </div>
                <span className="inline-block rounded bg-accent px-1.5 py-0.5 text-[10px] text-accent-foreground">indicação</span>
              </CardContent>
            </Card>
          </div>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Variações" title="Família" subtitle="Birthday Card, Event Card, Lead Card, Onboarding Card e Interaction Card entram nessa mesma família." />
          <DSCard className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Título</Badge>
              <Badge variant="outline">Metadata</Badge>
              <Badge variant="outline">Badges</Badge>
              <Badge variant="outline">Ação opcional</Badge>
            </div>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
