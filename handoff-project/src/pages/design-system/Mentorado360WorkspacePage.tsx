import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, DollarSign } from "lucide-react";

export default function Mentorado360WorkspacePage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Mentorado 360 Workspace"
            subtitle="Página de visão integral do mentorado. É um componente de página que organiza múltiplos módulos internos num mesmo workspace."
          />
          <DSCard className="space-y-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-2xl font-bold text-foreground">Techflow Solutions</p>
                  <Badge variant="default">Ativo</Badge>
                  <Badge variant="outline" className="border-emerald-500 text-emerald-600 text-[10px]">Contratos Assinados</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Visão 360 do Mentorado</p>
              </div>
              <Button variant="outline">Editar</Button>
            </div>
          </DSCard>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Estrutura" title="Context Tabs Integradas" subtitle="As tabs internas dessa página devem seguir o mesmo padrão visual do dashboard." />
          <DSCard className="space-y-4">
            <Tabs defaultValue="dados" className="w-full">
              <div className="overflow-x-auto pb-2">
                <TabsList className="flex h-auto min-w-max flex-nowrap justify-start gap-2 rounded-base border border-white bg-white/70 p-2">
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="dados">Dados</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="socios">Quadro Societário</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="contrato">Contrato</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="onboarding">Onboarding</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="diagnostico">Diagnóstico</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="aniversariantes">Aniversariantes</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="tracionadores">Tracionadores</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="demandas">Demandas</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4 flex items-center gap-1" value="financeiro"><DollarSign className="h-3 w-3" />Financeiro</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="anexos">Anexos</TabsTrigger>
                </TabsList>
              </div>
            </Tabs>
          </DSCard>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Composição" title="Workspace de Componentes" subtitle="A página é um componente maior que organiza cards, tabs, dialogs, formulários, anexos e indicadores sem duplicar seus subcomponentes." />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Resumo do Mentorado</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Header principal com logo, nome, status e CTA.</p>
                <p>Cards de status logo abaixo do header.</p>
                <p>Context tabs como navegação interna do workspace.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Módulos Internos</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>Dados, Contrato, Onboarding, Diagnóstico, Tracionadores, Demandas, Financeiro e Anexos.</p>
                <p>Cada aba consome subcomponentes próprios, mas a moldura geral é o componente de página.</p>
              </CardContent>
            </Card>
          </div>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
