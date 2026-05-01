import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GripVertical } from "lucide-react";

export default function WorkflowBoardPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Workflow Board"
            subtitle="Board em colunas com progressão de etapa, contagem e cards arrastáveis."
          />
          <div className="flex gap-4 overflow-x-auto pb-2">
            {[
              { title: "Não Iniciado", count: 4, lane: "bg-muted-foreground/12" },
              { title: "Em Reunião", count: 2, lane: "bg-amber-500/12" },
              { title: "Concluído", count: 3, lane: "bg-emerald-500/12" },
            ].map((column) => (
              <div key={column.title} className={`w-[250px] shrink-0 rounded-xl p-3 ${column.lane}`}>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">{column.title}</h3>
                  <Badge variant="outline" className="text-[10px]">{column.count}</Badge>
                </div>
                <div className="space-y-2 rounded-lg bg-white/60 p-2">
                  <Card className="cursor-grab transition-shadow hover:shadow-md">
                    <CardContent className="space-y-2 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium leading-tight text-foreground">Metalúrgica São Paulo</p>
                        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                      </div>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p>academy</p>
                        <p>4/7 tarefas</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-[10px]">Pendente</Badge>
                        <Badge variant="secondary" className="text-[10px]">Diag. ✓</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ))}
          </div>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Regra" title="Uso" subtitle="Aplicar para fluxos por estágio. O card dentro da coluna é sempre uma variação de Entity Summary Card." />
          <DSCard className="space-y-3">
            <p className="text-[13px] text-muted-foreground">Exemplos reais: Onboarding e Leads.</p>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
