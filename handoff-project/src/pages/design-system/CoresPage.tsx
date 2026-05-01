import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { cn } from "@/lib/utils";

// Cada grupo de cores do sistema
const colorGroups: {
  title: string;
  subtitle: string;
  colors: { name: string; cssVar?: string; hex: string; note: string; lightText: boolean }[];
}[] = [
  {
    title: "Marca",
    subtitle: "Dois verdes, dois papéis distintos. Brand Green é restrito — só vai onde o designer autorizar. Primary é o verde de uso geral da UI.",
    colors: [
      { name: "Brand Green", cssVar: "--brand-green", hex: "#AFF000", note: "⚠ Uso restrito. Apenas: item ativo da sidebar e onde explicitamente indicado. Nunca em textos, ícones ou botões.", lightText: false },
      { name: "Primary", cssVar: "--primary", hex: "#5FC318", note: "Verde padrão da UI. Usar em botões, ícones, links, badges e qualquer elemento que precise de verde.", lightText: true },
      { name: "Brand Dark Green", cssVar: "--brand-dark-green", hex: "#0C1C16", note: "Verde escuro da marca. Fundos de destaque, banners, elementos de alto contraste.", lightText: true },
    ],
  },
  {
    title: "Semânticas",
    subtitle: "Cores funcionais que comunicam estado. Usadas em badges, alertas, gráficos e feedback visual.",
    colors: [
      { name: "Success", cssVar: "--success", hex: "#248F5D", note: "Confirmação, pagamento realizado, status positivo.", lightText: true },
      { name: "Warning", cssVar: "--warning", hex: "#F59E0B", note: "Atenção, pendente, prazo próximo.", lightText: false },
      { name: "Destructive", cssVar: "--destructive", hex: "#C52020", note: "Erro, exclusão, ação irreversível.", lightText: true },
    ],
  },
  {
    title: "Superfícies",
    subtitle: "Os três níveis de fundo do sistema de elevação. Nunca recebem texto sem um token de texto explícito.",
    colors: [
      { name: "Background Page", cssVar: "--background-page", hex: "#D4D4D4", note: "Fundo base da tela. Nível 0 de elevação.", lightText: false },
      { name: "Background Section", cssVar: "--background-section", hex: "#ECECEC", note: "Container de section. Nível 1 de elevação.", lightText: false },
      { name: "Background Card", cssVar: "--background-card", hex: "#FFFFFF", note: "Superfície de card. Nível 2 de elevação.", lightText: false },
    ],
  },
  {
    title: "Texto",
    subtitle: "Tokens de tipografia. Aplicados nas classes ds-* e em textos inline.",
    colors: [
      { name: "Foreground", cssVar: "--foreground", hex: "#000000", note: "Títulos e textos de maior hierarquia.", lightText: true },
      { name: "Text Secondary", cssVar: "--text-secondary", hex: "#474747", note: "Subtítulos, corpo de texto, ds-body.", lightText: true },
      { name: "Muted Foreground", cssVar: "--muted-foreground", hex: "#474747", note: "Placeholders, labels suaves, metadados.", lightText: true },
    ],
  },
  {
    title: "Sidebar",
    subtitle: "Tokens exclusivos da navegação lateral. O sidebar-primary é o verde claro usado no estado ativo.",
    colors: [
      { name: "Sidebar Background", cssVar: "--sidebar-background", hex: "#ECECEC", note: "Fundo da sidebar. Mesmo tom da section.", lightText: false },
      { name: "Sidebar Foreground", cssVar: "--sidebar-foreground", hex: "#1F1F1F", note: "Texto e ícones da navegação.", lightText: true },
      { name: "Sidebar Primary", cssVar: "--sidebar-primary", hex: "#AFF000", note: "Brand Green aplicado ao item ativo da sidebar. Único uso autorizado do Brand Green na UI.", lightText: false },
      { name: "Sidebar Accent", cssVar: "--sidebar-accent", hex: "#FFFFFF", note: "Hover state nos itens da sidebar.", lightText: false },
    ],
  },
  {
    title: "Borda & Input",
    subtitle: "Usados em campos de formulário e separadores visuais.",
    colors: [
      { name: "Border", cssVar: "--border", hex: "#FFFFFF", note: "Stroke de 1px branco em cards, sections e sidebar.", lightText: false },
      { name: "Input", cssVar: "--input", hex: "#E0E0E0", note: "Fundo de campos de input.", lightText: false },
      { name: "Ring", cssVar: "--ring", hex: "#5FC318", note: "Outline de foco — acessibilidade.", lightText: true },
    ],
  },
  {
    title: "Paleta Oficial · Gráficos",
    subtitle: "6 cores categóricas para todos os gráficos do sistema. Aplicar sempre nessa ordem — Chart 1 para a série principal. Tokens CSS: --chart-1 a --chart-6.",
    colors: [
      { name: "Chart 1 · Green",  cssVar: "--chart-1", hex: "#8AD059", note: "Série 1 — Verde. Dado principal.", lightText: false },
      { name: "Chart 2 · Blue",   cssVar: "--chart-2", hex: "#58C7FF", note: "Série 2 — Azul. Mais universal e colorblind-safe.", lightText: false },
      { name: "Chart 3 · Orange", cssVar: "--chart-3", hex: "#FF8B58", note: "Série 3 — Laranja.", lightText: false },
      { name: "Chart 4 · Red",    cssVar: "--chart-4", hex: "#FB5053", note: "Série 4 — Vermelho.", lightText: true },
      { name: "Chart 5 · Indigo", cssVar: "--chart-5", hex: "#C059FF", note: "Série 5 — Roxo/índigo.", lightText: true },
      { name: "Chart 6 · Gray",   cssVar: "--chart-6", hex: "#A3A3A3", note: "Série 6 — Cinza neutro. Categoria 'Outros'.", lightText: false },
    ],
  },
];

// Cores dos produtos / marcas
const brandColors: {
  name: string;
  background: string;
  display: string;
  lightText: boolean;
}[] = [
  { name: "PAM",      background: "#002BF5",                                        display: "#002BF5",           lightText: true  },
  { name: "Action",   background: "linear-gradient(45deg, #0B37F7, #3A67FF)",       display: "#0B37F7 → #3A67FF", lightText: true  },
  { name: "MXP",      background: "#FF0055",                                        display: "#FF0055",           lightText: true  },
  { name: "Advisor",  background: "#5C00FF",                                        display: "#5C00FF",           lightText: true  },
  { name: "Founder",  background: "linear-gradient(45deg, #282828, #666666)",       display: "#282828 → #666666", lightText: true  },
  { name: "Workshop", background: "#F54A00",                                        display: "#F54A00",           lightText: true  },
  { name: "Academy",  background: "#9E00FF",                                        display: "#9E00FF",           lightText: true  },
  { name: "Webinar",  background: "#FFEA00",                                        display: "#FFEA00",           lightText: false },
];

function ColorSwatch({
  name, cssVar, hex, note, lightText,
}: {
  name: string; cssVar?: string; hex: string; note: string; lightText: boolean;
}) {
  const bg = cssVar ? `hsl(var(${cssVar}))` : hex;
  return (
    <DSCard className="overflow-hidden p-0">
      <div className="flex h-[88px] w-full items-end p-3" style={{ background: bg }}>
        <span className={cn("font-mono text-[11px] font-semibold", lightText ? "text-white/90" : "text-black/50")}>
          {hex}
        </span>
      </div>
      <div className="space-y-0.5 p-3 pt-2.5">
        <p className="text-[13px] font-semibold text-foreground">{name}</p>
        {cssVar && <p className="font-mono text-[10px] text-muted-foreground">{cssVar}</p>}
        <p className="text-[11px] leading-relaxed text-muted-foreground">{note}</p>
      </div>
    </DSCard>
  );
}

function BrandSwatch({ name, background, display, lightText }: typeof brandColors[0]) {
  return (
    <DSCard className="overflow-hidden p-0">
      <div className="flex h-[88px] w-full items-end p-3" style={{ background }}>
        <span className={cn("font-mono text-[11px] font-semibold", lightText ? "text-white/90" : "text-black/50")}>
          {display}
        </span>
      </div>
      <div className="space-y-0.5 p-3 pt-2.5">
        <p className="text-[13px] font-semibold text-foreground">{name}</p>
      </div>
    </DSCard>
  );
}

export default function CoresPage() {
  return (
    <PageWrapper>
      {colorGroups.map((group, i) => (
        <Section key={group.title} chamfered={i === 0}>
          <SectionInner className="space-y-6">
            <TitleBlock eyebrow="Cores" title={group.title} subtitle={group.subtitle} />
            <div className={cn(
              "grid gap-4",
              group.colors.length <= 3 ? "grid-cols-1 sm:grid-cols-3" :
              group.colors.length === 4 ? "grid-cols-2 sm:grid-cols-4" :
              "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            )}>
              {group.colors.map((c) => (
                <ColorSwatch key={c.name} {...c} />
              ))}
            </div>
          </SectionInner>
        </Section>
      ))}

      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Cores"
            title="Produtos & Marcas"
            subtitle="Cada produto da Masi tem identidade visual própria. Usar exclusivamente nos contextos específicos de cada marca."
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {brandColors.map((brand) => (
              <BrandSwatch key={brand.name} {...brand} />
            ))}
          </div>
        </SectionInner>
      </Section>
    </PageWrapper>
  );
}
