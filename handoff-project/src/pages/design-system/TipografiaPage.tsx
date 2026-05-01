import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";

const typeScale = [
  { className: "ds-display", label: "Display", size: "48px", weight: "Extrabold", sample: "Gestão e Relacionamento" },
  { className: "ds-h1", label: "H1", size: "32px", weight: "Bold", sample: "Dashboard" },
  { className: "ds-h2", label: "H2", size: "24px", weight: "Bold", sample: "Mentorados ativos" },
  { className: "ds-h3", label: "H3", size: "18px", weight: "Semibold", sample: "Resumo financeiro" },
  { className: "ds-body-lg", label: "Body LG", size: "18px", weight: "Regular", sample: "Texto de apoio para blocos de destaque ou descrições longas." },
  { className: "ds-body", label: "Body", size: "15px", weight: "Regular", sample: "Texto padrão para conteúdo de cards, descrições e parágrafos gerais." },
  { className: "ds-body-sm", label: "Body SM", size: "13px", weight: "Regular", sample: "Texto secundário para notas, datas e informações complementares." },
  { className: "ds-label", label: "Label", size: "12px", weight: "Semibold / Uppercase", sample: "EYEBROW · CATEGORIA" },
  { className: "ds-caption", label: "Caption", size: "11px", weight: "Medium / Uppercase", sample: "LEGENDA · STATUS" },
];

export default function TipografiaPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Tipografia"
            title="Escala tipográfica"
            subtitle="Hierarquia curta e objetiva. Todas as classes ds-* são utilitários globais definidos no index.css."
          />
          <div className="space-y-3">
            {typeScale.map((item) => (
              <DSCard key={item.className} className="flex items-start gap-6">
                <div className="w-28 shrink-0 space-y-1 pt-1">
                  <p className="font-mono text-xs font-semibold text-foreground">.{item.className}</p>
                  <p className="text-xs text-muted-foreground">{item.size} · {item.weight}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className={item.className}>{item.sample}</p>
                </div>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
