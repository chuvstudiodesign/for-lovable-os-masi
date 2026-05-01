import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

export default function FilterBarPage() {
  return (
    <PageWrapper>
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Componentes"
            title="Filter Bar"
            subtitle="Linha de busca e refinamento para listas, catálogos e tabelas."
          />
          <DSCard className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9 bg-[hsl(var(--background-card))]" placeholder="Buscar..." />
              </div>
              <Select defaultValue="todos">
                <SelectTrigger className="w-[180px] bg-[hsl(var(--background-card))]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="ativos">
                <SelectTrigger className="w-[180px] bg-[hsl(var(--background-card))]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ativos">Ativos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </DSCard>
        </SectionInner>
      </Section>

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock eyebrow="Regra" title="Uso" subtitle="Serve para filtrar ou buscar dentro da coleção atual. Não substitui navegação entre contextos." />
          <DSCard className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Busca</Badge>
              <Badge variant="outline">Selects</Badge>
              <Badge variant="outline">Pode quebrar linha</Badge>
              <Badge variant="outline">Lista atual</Badge>
            </div>
          </DSCard>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
