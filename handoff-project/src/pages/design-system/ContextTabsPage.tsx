import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function ContextTabsPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Context Tabs"
            subtitle="Barra de navegação horizontal entre visões do mesmo módulo."
          />
          <DSCard className="space-y-4">
            <Tabs defaultValue="cadastro" className="w-full">
              <div className="overflow-x-auto pb-2">
                <TabsList className="flex h-auto min-w-max flex-nowrap justify-start gap-2 rounded-base border border-white bg-white/70 p-2">
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="visao360">Visão 360</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="cadastro">Cadastro</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="vendas">Vendas</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="contratos">Contratos</TabsTrigger>
                  <TabsTrigger className="min-h-10 rounded-base px-4" value="onboarding">Onboarding</TabsTrigger>
                </TabsList>
              </div>
            </Tabs>
          </DSCard>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Regra" title="Uso" subtitle="As tabs servem para mudar de contexto dentro da mesma página, não para filtrar dados." />
          <DSCard className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Horizontal</Badge>
              <Badge variant="outline">Scroll quando necessário</Badge>
              <Badge variant="outline">Mesmo módulo</Badge>
              <Badge variant="outline">Sem ícones por padrão</Badge>
            </div>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
