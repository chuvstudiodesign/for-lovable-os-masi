import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { AlertCircle } from "lucide-react";

export default function FeedbackToastPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Feedback Toast"
            subtitle="Aviso efêmero para sucesso, erro, alerta ou mudança de estado."
          />
          <DSCard className="space-y-4">
            <div className="max-w-sm rounded-base border border-white bg-[hsl(var(--background-section))] p-4 shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-primary/15 p-2">
                  <AlertCircle className="h-4 w-4 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">Movido para “Em Reunião”</p>
                  <p className="text-[13px] text-muted-foreground">Feedback rápido de alteração de estado dentro de boards e fluxos.</p>
                </div>
              </div>
            </div>
          </DSCard>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Regra" title="Uso" subtitle="Toast confirma uma ação imediata. Não substitui dialog, nem estado permanente da interface." />
          <DSCard className="space-y-3">
            <p className="text-[13px] text-muted-foreground">Exemplos reais: mover card, salvar interação, aprovar reembolso, atualizar permissão.</p>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
