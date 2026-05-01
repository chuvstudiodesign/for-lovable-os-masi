import {
  CardGrid,
  ContentGrid,
  DSCard,
  PageWrapper,
  Section,
  SectionInner,
  TitleBlock,
} from "@/components/design-system";

const foundationTokens = [
  { label: "Background", value: "#D4D4D4", note: "Fundo base de todas as páginas." },
  { label: "Section", value: "#ECECEC", note: "Container principal acima do background." },
  { label: "Card", value: "#FFFFFF", note: "Blocos internos de conteúdo." },
  { label: "Radius", value: "10px", note: "Padrão para section, card e sidebar." },
  { label: "Outer padding", value: "30px", note: "Espaço do background até a section." },
  { label: "Inner padding", value: "30px", note: "Espaço interno da section até os cards." },
];

const tokenGroups = [
  {
    title: "Color Palette",
    items: [
      "Page background `#D4D4D4`",
      "Section surface `#ECECEC`",
      "Card surface `#FFFFFF`",
      "Active state em verde com texto preto",
      "Stroke branco de `1px` em section, card e sidebar",
    ],
  },
  {
    title: "Escala Tipográfica",
    items: [
      "Hierarquia curta e objetiva",
      "Título principal para nome da página",
      "Subtítulo curto para contexto",
      "Texto de apoio em cinza escuro",
    ],
  },
  {
    title: "Spacing",
    items: [
      "30px de respiro externo",
      "30px de padding interno nas sections",
      "30px de padding nos cards principais",
      "24px de gap entre cards",
    ],
  },
  {
    title: "Corners, Shadows e Elevation",
    items: [
      "Radius fixo de `10px`",
      "Shadow suave para destacar superfícies",
      "Nada encostado nas bordas da viewport",
      "Sidebar flutuante com a mesma lógica visual",
    ],
  },
];

const sectionRules = [
  "Toda página nasce com o fundo `#D4D4D4`.",
  "Toda área de conteúdo entra dentro de uma `section`.",
  "Só a primeira `section` da página recebe o chanfro da marca.",
  "As sections seguintes usam os quatro lados normais, sem chanfro, com o mesmo radius de 10px.",
  "A section recebe `30px` de padding externo via layout da página.",
  "Dentro da section, o conteúdo recebe mais `30px`.",
  "Uma página pode ter 1 ou várias sections, mas todas seguem a mesma pele visual.",
];

const cardRules = [
  "Cards ficam sempre dentro de sections.",
  "Card usa fundo branco puro.",
  "Card usa radius de `10px`.",
  "Card usa stroke branco de `1px`.",
  "Card é o bloco base para métricas, tabelas, formulários e painéis.",
];

export default function DesignSystemPage() {
  return (
    <PageWrapper>
      <Section id="visao-geral" chamfered>
        <SectionInner className="space-y-8">
          <TitleBlock
            eyebrow="Design System"
            title="Foundation, design tokens, section system e card system."
            subtitle="Esta página vira a documentação viva do novo padrão estrutural do projeto."
          />

          <ContentGrid cols={3}>
            <DSCard className="space-y-2">
              <p className="ds-label">Foundation</p>
              <h2 className="ds-h3">Base visual</h2>
              <p className="ds-body">Define as superfícies, o raio, o espaçamento e a sensação geral do produto.</p>
            </DSCard>
            <DSCard className="space-y-2">
              <p className="ds-label">Section System</p>
              <h2 className="ds-h3">Estrutura de página</h2>
              <p className="ds-body">Toda página usa fundo fixo, section clara e conteúdo organizado em cards.</p>
            </DSCard>
            <DSCard className="space-y-2">
              <p className="ds-label">Card System</p>
              <h2 className="ds-h3">Unidade de conteúdo</h2>
              <p className="ds-body">O card é o container padrão para qualquer bloco funcional do produto.</p>
            </DSCard>
          </ContentGrid>
        </SectionInner>
      </Section>

      <Section id="foundation" variant="subtle">
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Foundation"
            title="Padrão estrutural"
            subtitle="A base do layout precisa ser repetível para dashboard, listas, formulários e páginas futuras."
          />
          <CardGrid cols={3}>
            {foundationTokens.map((token) => (
              <DSCard key={token.label} className="space-y-3">
                <p className="ds-label">{token.label}</p>
                <div className="text-2xl font-bold text-foreground">{token.value}</div>
                <p className="ds-body-sm">{token.note}</p>
              </DSCard>
            ))}
          </CardGrid>
        </SectionInner>
      </Section>

      <Section id="design-tokens">
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Tokens principais"
            subtitle="Usaremos os aliases do ecossistema shadcn para manter consistência e facilitar a evolução."
          />
          <ContentGrid cols={2}>
            {tokenGroups.map((group) => (
              <DSCard key={group.title} className="space-y-4">
                <h3 className="ds-h3">{group.title}</h3>
                <div className="space-y-2">
                  {group.items.map((item) => (
                    <p key={item} className="ds-body">
                      {item}
                    </p>
                  ))}
                </div>
              </DSCard>
            ))}
          </ContentGrid>
        </SectionInner>
      </Section>

      <Section id="section-system">
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Section System"
            title="Como a página é montada"
            subtitle="A section é o container estrutural que organiza grupos de cards sem encostar no fundo global."
          />
          <ContentGrid cols={2}>
            <DSCard className="space-y-4">
              <h3 className="ds-h3">Regras</h3>
              <div className="space-y-2">
                {sectionRules.map((rule) => (
                  <p key={rule} className="ds-body">{rule}</p>
                ))}
              </div>
            </DSCard>
            <DSCard className="space-y-4">
              <h3 className="ds-h3">Exemplo visual</h3>
              <div className="rounded-base border border-white bg-[#d4d4d4] p-[30px]">
                <div className="rounded-base border border-white bg-[#ececec] p-[30px]">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-base border border-white bg-white p-6 text-sm font-medium">Card 1</div>
                    <div className="rounded-base border border-white bg-white p-6 text-sm font-medium">Card 2</div>
                  </div>
                </div>
              </div>
            </DSCard>
          </ContentGrid>
        </SectionInner>
      </Section>

      <Section id="card-system">
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Card System"
            title="Como os cards funcionam"
            subtitle="O card é a menor unidade reutilizável do layout. Ele precisa parecer sempre parte do mesmo sistema."
          />
          <ContentGrid cols={2}>
            <DSCard className="space-y-4">
              <h3 className="ds-h3">Regras</h3>
              <div className="space-y-2">
                {cardRules.map((rule) => (
                  <p key={rule} className="ds-body">{rule}</p>
                ))}
              </div>
            </DSCard>
            <DSCard className="space-y-4">
              <h3 className="ds-h3">Preview</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-base border border-white bg-white p-6 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
                  <p className="ds-label">Card de métrica</p>
                  <p className="mt-3 text-3xl font-bold">128</p>
                  <p className="mt-2 ds-body-sm">Exemplo de bloco para KPI.</p>
                </div>
                <div className="rounded-base border border-white bg-white p-6 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
                  <p className="ds-label">Card de conteúdo</p>
                  <p className="mt-3 ds-body">Exemplo de bloco para tabela, texto, formulário ou gráfico.</p>
                </div>
              </div>
            </DSCard>
          </ContentGrid>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
