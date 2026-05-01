import { CardGrid, ContentGrid, DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";

const foundationTokens = [
  { label: "Background", value: "#D4D4D4", note: "Fundo base de todas as páginas." },
  { label: "Section", value: "#ECECEC", note: "Container principal acima do background." },
  { label: "Card", value: "#FFFFFF", note: "Blocos internos de conteúdo." },
  { label: "Radius", value: "10px", note: "Padrão para section, card e sidebar." },
  { label: "Outer padding", value: "30px", note: "Espaço do background até a section." },
  { label: "Inner padding", value: "45px / 50px", note: "Topo e baixo 45px, lados 50px." },
];

export default function FoundationPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-8">
          <TitleBlock
            eyebrow="Foundation"
            title="Base visual do produto."
            subtitle="Define as superfícies, o raio, o espaçamento e a sensação geral do produto."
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

      <Section variant="subtle">
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Tokens de base"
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
    </PageWrapper>
  );
}
