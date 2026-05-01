import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Badge } from "@/components/ui/badge";

const componentCatalog = [
  {
    name: "KPI Metric Card",
    alias: "Card de Indicador",
    summary: "Indicadores com ícone, label e valor principal para resumo executivo.",
    pages: ["Dashboard", "Tracionadores", "Colaboradores", "Reembolsos", "Evento 360"],
  },
  {
    name: "Context Tabs",
    alias: "Tabs de Contexto",
    summary: "Navegação horizontal entre visões do mesmo módulo.",
    pages: ["Dashboard", "Tracionadores", "Colaboradores", "Mentorado 360"],
  },
  {
    name: "Filter Bar",
    alias: "Barra de Filtros",
    summary: "Busca e refinamento para listas e catálogos.",
    pages: ["Mentorados", "Tracionadores", "Eventos", "Aniversariantes", "Reembolsos"],
  },
  {
    name: "Workflow Board",
    alias: "Board / Kanban",
    summary: "Fluxo em colunas com cards e progressão de etapa.",
    pages: ["Onboarding", "Leads"],
  },
  {
    name: "Entity Summary Card",
    alias: "Card de Entidade",
    summary: "Card compacto para empresa, evento, lead, pessoa ou interação.",
    pages: ["Onboarding", "Leads", "Eventos", "Aniversariantes", "Tracionadores"],
  },
  {
    name: "Feedback Toast",
    alias: "Toast de Feedback",
    summary: "Feedback efêmero de ação, sucesso, erro ou mudança de estado.",
    pages: ["Onboarding", "Leads", "Tracionadores", "Configurações", "Reembolsos"],
  },
];

const auditRows = [
  { page: "Mentorados", components: ["Filter Bar", "Entity Summary Card"] },
  { page: "Onboarding", components: ["Workflow Board", "Entity Summary Card", "Feedback Toast"] },
  { page: "Diagnósticos", components: ["KPI Metric Card", "Context Tabs"] },
  { page: "Aniversariantes", components: ["Filter Bar", "Entity Summary Card", "Alert Dialog"] },
  { page: "Eventos", components: ["Filter Bar", "Entity Summary Card"] },
  { page: "Leads", components: ["Workflow Board", "Entity Summary Card", "Alert Dialog", "Feedback Toast"] },
  { page: "Colaboradores", components: ["KPI Metric Card", "Context Tabs"] },
  { page: "Reembolsos", components: ["KPI Metric Card", "Filter Bar", "Alert Dialog"] },
  { page: "Gestão de Acesso", components: ["Entity Summary Card", "Alert Dialog", "Feedback Toast"] },
  { page: "Tracionadores", components: ["KPI Metric Card", "Context Tabs", "Entity Summary Card", "Alert Dialog"] },
];

export default function ProductComponentsPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Product Components"
            subtitle="Mapa das famílias de componentes reais do produto. Cada família documentada abaixo possui sua própria página no menu lateral."
          />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {componentCatalog.map((item) => (
              <DSCard key={item.name} className="space-y-3">
                <div className="space-y-1">
                  <p className="ds-h3">{item.name}</p>
                  <p className="text-[13px] text-muted-foreground">{item.alias}</p>
                </div>
                <p className="text-[13px] text-muted-foreground">{item.summary}</p>
                <div className="flex flex-wrap gap-2">
                  {item.pages.map((page) => (
                    <Badge key={page} variant="outline" className="text-[11px]">
                      {page}
                    </Badge>
                  ))}
                </div>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Auditoria"
            title="Check-up por página"
            subtitle="Quais famílias já aparecem em cada tela do produto."
          />
          <div className="space-y-3">
            {auditRows.map((row) => (
              <DSCard key={row.page} className="space-y-3">
                <p className="ds-h3">{row.page}</p>
                <div className="flex flex-wrap gap-2">
                  {row.components.map((component) => (
                    <Badge key={component} variant="outline" className="text-[11px]">
                      {component}
                    </Badge>
                  ))}
                </div>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
