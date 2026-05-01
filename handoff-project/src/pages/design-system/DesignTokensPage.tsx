import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import { cn } from "@/lib/utils";

// ─── Color Palette ────────────────────────────────────────────────────────────

const colorGroups = [
  {
    label: "Marca",
    colors: [
      { name: "Brand Green",    cssVar: "--brand-green",      hex: "#AFF000", lightText: false },
      { name: "Primary",        cssVar: "--primary",          hex: "#5FC318", lightText: true },
      { name: "Brand Dark",     cssVar: "--brand-dark-green", hex: "#0C1C16", lightText: true },
    ],
  },
  {
    label: "Semânticas",
    colors: [
      { name: "Success",        cssVar: "--success",          hex: "#248F5D", lightText: true },
      { name: "Warning",        cssVar: "--warning",          hex: "#F59E0B", lightText: false },
      { name: "Destructive",    cssVar: "--destructive",      hex: "#C52020", lightText: true },
    ],
  },
  {
    label: "Superfícies",
    colors: [
      { name: "Page",    cssVar: "--background-page",    hex: "#D4D4D4", lightText: false },
      { name: "Section", cssVar: "--background-section", hex: "#ECECEC", lightText: false },
      { name: "Card",    cssVar: "--background-card",    hex: "#FFFFFF", lightText: false },
    ],
  },
  {
    label: "Texto",
    colors: [
      { name: "Foreground", cssVar: "--foreground",       hex: "#000000", lightText: true },
      { name: "Secondary",  cssVar: "--text-secondary",   hex: "#474747", lightText: true },
      { name: "Muted",      cssVar: "--muted-foreground", hex: "#474747", lightText: true },
    ],
  },
  {
    label: "Sidebar",
    colors: [
      { name: "Background", cssVar: "--sidebar-background", hex: "#ECECEC", lightText: false },
      { name: "Foreground", cssVar: "--sidebar-foreground", hex: "#1F1F1F", lightText: true },
      { name: "Primary",    cssVar: "--sidebar-primary",    hex: "#8ED44A", lightText: false },
    ],
  },
];

function ColorSwatch({ name, cssVar, hex, lightText }: { name: string; cssVar: string; hex: string; lightText: boolean }) {
  return (
    <DSCard className="overflow-hidden p-0">
      <div
        className="flex h-20 w-full items-end p-3"
        style={{ background: `hsl(var(${cssVar}))` }}
      >
        <span
          className={cn("font-mono text-xs font-semibold", lightText ? "text-white/90" : "text-black/60")}
        >
          {hex}
        </span>
      </div>
      <div className="p-3 pt-2">
        <p className="text-sm font-semibold text-foreground">{name}</p>
        <p className="font-mono text-[11px] text-muted-foreground">{cssVar}</p>
      </div>
    </DSCard>
  );
}

// ─── Typography ───────────────────────────────────────────────────────────────

const typeScale = [
  { className: "ds-display", label: "Display", specs: "48px · Extrabold", sample: "Gestão e Relacionamento" },
  { className: "ds-h1",      label: "Heading 1", specs: "32px · Bold",      sample: "Dashboard" },
  { className: "ds-h2",      label: "Heading 2", specs: "24px · Bold",      sample: "Mentorados ativos" },
  { className: "ds-h3",      label: "Heading 3", specs: "18px · Semibold",  sample: "Resumo financeiro" },
  { className: "ds-body-lg", label: "Body LG",   specs: "18px · Regular",   sample: "Texto de apoio para blocos de destaque ou descrições longas." },
  { className: "ds-body",    label: "Body",      specs: "15px · Regular",   sample: "Texto padrão para conteúdo de cards, descrições e parágrafos gerais do produto." },
  { className: "ds-body-sm", label: "Body SM",   specs: "13px · Regular",   sample: "Texto secundário para notas, datas e informações complementares." },
  { className: "ds-label",   label: "Label",     specs: "12px · Semibold · Uppercase", sample: "EYEBROW · CATEGORIA · TAG" },
  { className: "ds-caption", label: "Caption",   specs: "11px · Medium · Uppercase",   sample: "LEGENDA · STATUS · METADATA" },
];

// ─── Spacing ──────────────────────────────────────────────────────────────────

const spacingTokens = [
  { name: "gap-sm",        value: 16,  var: "--gap-sm",        usage: "Gap entre elementos pequenos e inline" },
  { name: "gap-md",        value: 24,  var: "--gap-md",        usage: "Gap padrão entre cards" },
  { name: "gap-lg",        value: 30,  var: "--gap-lg",        usage: "Gap entre sections e blocos maiores" },
  { name: "spacing-page",  value: 30,  var: "--spacing-page",  usage: "Padding externo do layout (borda da viewport)" },
  { name: "section-y",     value: 45,  var: "—",               usage: "Padding vertical da SectionInner (topo e baixo)" },
  { name: "section-x",     value: 50,  var: "—",               usage: "Padding horizontal da SectionInner (lados)" },
];

const maxSpacing = 50;

// ─── Border Radius ────────────────────────────────────────────────────────────

const radiusTokens = [
  { name: "None",  px: 0 },
  { name: "XS",    px: 4 },
  { name: "SM",    px: 6 },
  { name: "Base",  px: 10, isMain: true },
  { name: "LG",    px: 16 },
  { name: "XL",    px: 24 },
  { name: "Full",  px: 9999 },
];

// ─── Shadows ──────────────────────────────────────────────────────────────────

const shadowTokens = [
  { name: "None",     shadow: "none",                                   usage: "Elementos inline, sem elevação" },
  { name: "Card",     shadow: "0 12px 28px rgba(15,23,42,0.06)",       usage: "Cards de conteúdo" },
  { name: "Section",  shadow: "0 16px 40px rgba(15,23,42,0.08)",       usage: "Sections principais" },
  { name: "Sidebar",  shadow: "0 18px 40px rgba(15,23,42,0.08)",       usage: "Sidebar e painéis fixos" },
  { name: "Elevated", shadow: "0 12px 28px rgba(15,23,42,0.12)",       usage: "Modais, dropdowns, tooltips" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DesignTokensPage() {
  return (
    <PageWrapper>

      {/* ── Color Palette ─────────────────────────────────────────────────── */}
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Color Palette"
            subtitle="Cores do sistema organizadas por função. Cada token mapeia uma variável CSS HSL."
          />
          <div className="space-y-6">
            {colorGroups.map((group) => (
              <div key={group.label} className="space-y-3">
                <p className="ds-label text-muted-foreground">{group.label}</p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {group.colors.map((c) => (
                    <ColorSwatch key={c.name} {...c} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── Escala Tipográfica ────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Escala Tipográfica"
            subtitle="Classes utilitárias globais (ds-*) definidas no index.css. Use-as diretamente nos componentes."
          />
          <div className="space-y-3">
            {typeScale.map((item) => (
              <DSCard key={item.className} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                <div className="w-full shrink-0 sm:w-32">
                  <p className="font-mono text-xs font-semibold text-foreground">.{item.className}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{item.specs}</p>
                </div>
                <div className="min-w-0 flex-1 border-t border-black/5 pt-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <p className={item.className}>{item.sample}</p>
                </div>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── Spacing ───────────────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Spacing"
            subtitle="Escala de espaçamento padronizada. Barras à escala para visualização rápida."
          />
          <div className="space-y-3">
            {spacingTokens.map((token) => (
              <DSCard key={token.name} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <div className="w-full shrink-0 sm:w-36">
                  <p className="font-mono text-xs font-semibold text-foreground">{token.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{token.value}px</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{token.usage}</p>
                </div>
                <div className="flex flex-1 items-center gap-3">
                  <div
                    className="h-6 rounded-full bg-[hsl(var(--primary))]"
                    style={{ width: `${(token.value / maxSpacing) * 100}%`, opacity: 0.75 }}
                  />
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">{token.value}px</span>
                </div>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── Corner Radius ─────────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Corner Radius"
            subtitle="O sistema usa 10px como base para sections, cards e sidebar. Outros valores são usados em elementos menores."
          />
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-7">
            {radiusTokens.map((token) => (
              <DSCard
                key={token.name}
                className={cn(
                  "flex flex-col items-center gap-4 p-5",
                  token.isMain && "ring-2 ring-[hsl(var(--primary))] ring-offset-2"
                )}
              >
                <div
                  className="h-14 w-14 bg-[hsl(var(--primary)/0.15)] border-2 border-[hsl(var(--primary)/0.4)]"
                  style={{ borderRadius: token.px >= 9999 ? "9999px" : `${token.px}px` }}
                />
                <div className="text-center">
                  <p className="text-xs font-semibold text-foreground">{token.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {token.px >= 9999 ? "∞" : `${token.px}px`}
                  </p>
                </div>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── Shadows ───────────────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Shadows"
            subtitle="Sombras suaves para comunicar elevação. Valores em rgba para compatibilidade com temas claros."
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {shadowTokens.map((token) => (
              <div key={token.name} className="flex flex-col items-center gap-4">
                <div
                  className="h-20 w-full rounded-[10px] border border-white bg-white"
                  style={{ boxShadow: token.shadow }}
                />
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">{token.name}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{token.usage}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── Elevation ─────────────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Design Tokens"
            title="Elevation"
            subtitle="Três camadas de superfície empilhadas. Cada nível tem cor, sombra e função distintas."
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Layer 1 - Page */}
            <DSCard className="space-y-3">
              <div className="ds-label text-muted-foreground">Nível 0 · Page</div>
              <div className="h-24 rounded-[10px] bg-[hsl(var(--background-page))] border border-black/8" />
              <div>
                <p className="text-sm font-semibold">Background Page</p>
                <p className="font-mono text-[11px] text-muted-foreground">#D4D4D4 · --background-page</p>
                <p className="mt-1 text-xs text-muted-foreground">Fundo base. Nunca recebe conteúdo direto.</p>
              </div>
            </DSCard>

            {/* Layer 2 - Section */}
            <DSCard className="space-y-3">
              <div className="ds-label text-muted-foreground">Nível 1 · Section</div>
              <div
                className="h-24 rounded-[10px] bg-[hsl(var(--background-section))] border border-white"
                style={{ boxShadow: "0 16px 40px rgba(15,23,42,0.08)" }}
              />
              <div>
                <p className="text-sm font-semibold">Background Section</p>
                <p className="font-mono text-[11px] text-muted-foreground">#ECECEC · --background-section</p>
                <p className="mt-1 text-xs text-muted-foreground">Agrupa cards. Flutua sobre o page background.</p>
              </div>
            </DSCard>

            {/* Layer 3 - Card */}
            <DSCard className="space-y-3">
              <div className="ds-label text-muted-foreground">Nível 2 · Card</div>
              <div
                className="h-24 rounded-[10px] bg-white border border-white"
                style={{ boxShadow: "0 12px 28px rgba(15,23,42,0.06)" }}
              />
              <div>
                <p className="text-sm font-semibold">Background Card</p>
                <p className="font-mono text-[11px] text-muted-foreground">#FFFFFF · --background-card</p>
                <p className="mt-1 text-xs text-muted-foreground">Conteúdo principal. Maior contraste visual.</p>
              </div>
            </DSCard>
          </div>

          {/* Diagrama de empilhamento */}
          <DSCard className="space-y-4">
            <p className="ds-label text-muted-foreground">Diagrama de camadas</p>
            <div
              className="flex items-center justify-center rounded-[10px] p-8"
              style={{ background: "hsl(var(--background-page))" }}
            >
              <div
                className="flex w-full max-w-md items-center justify-center rounded-[10px] border border-white p-8"
                style={{ background: "hsl(var(--background-section))", boxShadow: "0 16px 40px rgba(15,23,42,0.08)" }}
              >
                <div
                  className="w-full rounded-[10px] border border-white p-6 text-center"
                  style={{ background: "#fff", boxShadow: "0 12px 28px rgba(15,23,42,0.06)" }}
                >
                  <p className="ds-label text-muted-foreground">Card · Nível 2</p>
                  <p className="mt-1 text-sm text-muted-foreground">Section · Nível 1 (ao redor)</p>
                  <p className="text-sm text-muted-foreground">Page · Nível 0 (fundo externo)</p>
                </div>
              </div>
            </div>
          </DSCard>
        </SectionInner>
      </Section>

    </PageWrapper>
  );
}
