import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, UserCheck, Users, Zap } from "lucide-react";

export default function KpiMetricCardPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="KPI Metric Card"
            subtitle="Card de indicador com ícone, label e valor principal. É a família usada para totais e resumos executivos."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { title: "Total Mentorados", value: "47", icon: Users },
              { title: "Ativos", value: "31", icon: UserCheck },
              { title: "Interações", value: "186", icon: Zap },
              { title: "Folha Mensal", value: "R$ 82 mil", icon: Briefcase },
            ].map((card) => (
              <Card key={card.title} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                  <card.icon className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tabular-nums">{card.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Anatomia" title="Estrutura" subtitle="Header com label e ícone, seguido por body com valor principal em destaque." />
          <DSCard className="space-y-3">
            <p className="text-[13px] text-muted-foreground">Uso recomendado: Dashboard, Tracionadores, Colaboradores, Reembolsos e Evento 360.</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Ícone no topo</Badge>
              <Badge variant="outline">Label curta</Badge>
              <Badge variant="outline">Valor tabular</Badge>
              <Badge variant="outline">Opcionalmente clicável</Badge>
            </div>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
