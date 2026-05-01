import { ContentGrid, DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";

const cardRules = [
  "Cards ficam sempre dentro de sections.",
  "Card usa fundo branco puro.",
  "Card usa radius de `10px`.",
  "Card usa stroke branco de `1px`.",
  "Card é o bloco base para métricas, tabelas, formulários e painéis.",
];

export default function CardSystemPage() {
  return (
    <PageWrapper>
      <Section chamfered>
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
