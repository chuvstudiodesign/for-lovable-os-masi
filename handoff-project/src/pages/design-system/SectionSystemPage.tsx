import { ContentGrid, DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";

const sectionRules = [
  "Toda página nasce com o fundo `#D4D4D4`.",
  "Esse fundo visível ao redor da primeira section é o `chão` do layout.",
  "Toda área de conteúdo entra dentro de uma `section`.",
  "Só a primeira `section` da página recebe o chanfro da marca.",
  "As sections seguintes usam os quatro lados normais, sem chanfro, com o mesmo radius de 10px.",
  "A section recebe `30px` de padding externo via layout da página.",
  "Dentro da section, o conteúdo recebe mais `45px` vertical e `50px` horizontal.",
  "Uma página pode ter 1 ou várias sections, mas todas seguem a mesma pele visual.",
];

export default function SectionSystemPage() {
  return (
    <PageWrapper>
      <Section chamfered>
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
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="ds-label text-muted-foreground">Primeira section com chão</p>
                  <div className="rounded-base border border-white bg-[#d4d4d4] p-[30px]">
                    <Section chamfered className="min-h-[190px]">
                      <SectionInner className="space-y-4">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-foreground">Primeira section</p>
                          <p className="text-xs text-muted-foreground">
                            O fundo cinza ao redor forma o chão. A primeira dobra recebe o chanfro da marca.
                          </p>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="rounded-base border border-white bg-white p-6 text-sm font-medium shadow-[0_12px_28px_rgba(15,23,42,0.06)]">Card 1</div>
                          <div className="rounded-base border border-white bg-white p-6 text-sm font-medium shadow-[0_12px_28px_rgba(15,23,42,0.06)]">Card 2</div>
                        </div>
                      </SectionInner>
                    </Section>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="ds-label text-muted-foreground">Sections seguintes</p>
                  <div className="rounded-base border border-white bg-[#d4d4d4] p-[30px]">
                    <div className="rounded-base border border-white bg-[#ececec] p-[50px]">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-base border border-white bg-white p-6 text-sm font-medium shadow-[0_12px_28px_rgba(15,23,42,0.06)]">Card 1</div>
                        <div className="rounded-base border border-white bg-white p-6 text-sm font-medium shadow-[0_12px_28px_rgba(15,23,42,0.06)]">Card 2</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DSCard>
          </ContentGrid>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
