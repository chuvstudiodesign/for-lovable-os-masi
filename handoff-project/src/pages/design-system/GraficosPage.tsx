import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import {
  ChartContainer, ChartTooltip, ChartTooltipContent,
  ChartLegend, ChartLegendContent, type ChartConfig,
} from "@/components/ui/chart";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
  PieChart, Pie, Cell, Legend,
  ComposedChart, Area,
} from "recharts";

// Legend padrão — igual ao usado no Dashboard e Diagnósticos
function renderPieLegend({ payload }: { payload?: { color: string; value: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
      {payload?.map((entry, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: entry.color }} />
          <span className="text-[12px] font-medium text-foreground">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Dados ────────────────────────────────────────────────────────────────────

const vBar = [
  { mes: "Jan", valor: 42 }, { mes: "Fev", valor: 78 }, { mes: "Mar", valor: 55 },
  { mes: "Abr", valor: 91 }, { mes: "Mai", valor: 63 }, { mes: "Jun", valor: 80 },
];

const hBar = [
  { label: "Produto A", valor: 91 }, { label: "Produto B", valor: 78 },
  { label: "Produto C", valor: 63 }, { label: "Produto D", valor: 55 },
  { label: "Produto E", valor: 42 },
];

const multiBar = [
  { mes: "Jan", receita: 42, despesa: 28 }, { mes: "Fev", receita: 55, despesa: 31 },
  { mes: "Mar", receita: 48, despesa: 27 }, { mes: "Abr", receita: 71, despesa: 35 },
  { mes: "Mai", receita: 63, despesa: 30 }, { mes: "Jun", receita: 80, despesa: 38 },
];

const stacked = [
  { mes: "Jan", assinados: 30, pendentes: 12 }, { mes: "Fev", assinados: 45, pendentes: 8 },
  { mes: "Mar", assinados: 38, pendentes: 17 }, { mes: "Abr", assinados: 62, pendentes: 5 },
  { mes: "Mai", assinados: 50, pendentes: 13 }, { mes: "Jun", assinados: 71, pendentes: 9 },
];

const lineData = [
  { mes: "Jan", valor: 24 }, { mes: "Fev", valor: 31 }, { mes: "Mar", valor: 28 },
  { mes: "Abr", valor: 45 }, { mes: "Mai", valor: 52 }, { mes: "Jun", valor: 61 },
];

const multiLine = [
  { mes: "Jan", receita: 42, despesa: 28, meta: 50 },
  { mes: "Fev", receita: 55, despesa: 31, meta: 52 },
  { mes: "Mar", receita: 48, despesa: 27, meta: 54 },
  { mes: "Abr", receita: 71, despesa: 35, meta: 56 },
  { mes: "Mai", receita: 63, despesa: 30, meta: 58 },
  { mes: "Jun", receita: 80, despesa: 38, meta: 60 },
];

const pie6 = [
  { name: "Onboarding", value: 35 }, { name: "Ativos", value: 25 },
  { name: "Em análise", value: 15 }, { name: "Concluídos", value: 12 },
  { name: "Pausados", value: 8 },   { name: "Em revisão", value: 5 },
];

const pie4semantic = [
  { name: "Assinados", value: 45 }, { name: "Pendentes", value: 25 },
  { name: "Vencidos", value: 18 },  { name: "Cancelados", value: 12 },
];

const pie4brand = [
  { name: "Produto A", value: 40 }, { name: "Produto B", value: 30 },
  { name: "Produto C", value: 20 }, { name: "Outros", value: 10 },
];

const composedDualY = [
  { mes: "Jan", quantidade: 12, valor: 42000 }, { mes: "Fev", quantidade: 18, valor: 55000 },
  { mes: "Mar", quantidade: 15, valor: 48000 }, { mes: "Abr", quantidade: 24, valor: 71000 },
  { mes: "Mai", quantidade: 20, valor: 63000 }, { mes: "Jun", quantidade: 28, valor: 80000 },
];

const areaLine = [
  { mes: "Jan", receita: 42000, meta: 50000 }, { mes: "Fev", receita: 55000, meta: 52000 },
  { mes: "Mar", receita: 48000, meta: 54000 }, { mes: "Abr", receita: 71000, meta: 56000 },
  { mes: "Mai", receita: 63000, meta: 58000 }, { mes: "Jun", receita: 80000, meta: 60000 },
];

// Paleta oficial — 6 tokens chart-1…chart-6
const ALL_PIE_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
];

const SEMANTIC_COLORS = [
  "hsl(var(--success))",
  "hsl(var(--warning))",
  "hsl(var(--destructive))",
  "hsl(var(--muted-foreground))",
];

const BRAND_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--brand-dark-green))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const GRID = <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.06)" />;

function XA({ dataKey = "mes" }: { dataKey?: string }) {
  return <XAxis dataKey={dataKey} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />;
}
function YA({ formatter }: { formatter?: (v: number) => string }) {
  return <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} tickFormatter={formatter} />;
}

function CardLabel({ label, note }: { label: string; note?: string }) {
  return (
    <div className="space-y-0.5">
      <p className="ds-label text-muted-foreground">{label}</p>
      {note && <p className="text-[11px] text-muted-foreground">{note}</p>}
    </div>
  );
}

// ─── Configurações de cor única ───────────────────────────────────────────────

const single = (cssColor: string): ChartConfig => ({
  valor: { label: "Valor", color: cssColor },
});

const colorVariants: { label: string; cssColor: string; note: string }[] = [
  { label: "Chart 1 · Green",  cssColor: "hsl(var(--chart-1))", note: "Série 1 — Verde da marca" },
  { label: "Chart 2 · Blue",   cssColor: "hsl(var(--chart-2))", note: "Série 2 — Azul, mais universal" },
  { label: "Chart 3 · Amber",  cssColor: "hsl(var(--chart-3))", note: "Série 3 — Âmbar/laranja" },
  { label: "Chart 4 · Red",    cssColor: "hsl(var(--chart-4))", note: "Série 4 — Vermelho" },
  { label: "Chart 5 · Indigo", cssColor: "hsl(var(--chart-5))", note: "Série 5 — Índigo/roxo" },
  { label: "Chart 6 · Gray",   cssColor: "hsl(var(--chart-6))", note: "Série 6 — Cinza neutro" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GraficosPage() {
  return (
    <PageWrapper>

      {/* ── BarChart Vertical — todas as cores ─────────────────────────── */}
      <Section chamfered>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos"
            title="BarChart · Vertical"
            subtitle="Barras verticais para comparação mensal. Mostra todas as 6 cores usadas no sistema."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colorVariants.map(({ label, cssColor, note }) => (
              <DSCard key={label} className="space-y-3">
                <CardLabel label={label} note={note} />
                <ChartContainer config={single(cssColor)} className="h-[160px] w-full">
                  <BarChart data={vBar}>
                    {GRID}
                    <XA />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="valor" fill="var(--color-valor)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── BarChart Horizontal — todas as cores ───────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos"
            title="BarChart · Horizontal"
            subtitle="Barras horizontais para ranking e listagens. Padrão layout='vertical' do recharts."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colorVariants.map(({ label, cssColor, note }) => (
              <DSCard key={label} className="space-y-3">
                <CardLabel label={label} note={note} />
                <ChartContainer config={single(cssColor)} className="h-[180px] w-full">
                  <BarChart data={hBar} layout="vertical">
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                    <YAxis type="category" dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} width={72} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="valor" fill="var(--color-valor)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ChartContainer>
              </DSCard>
            ))}
          </div>
        </SectionInner>
      </Section>

      {/* ── BarChart Multi-series ───────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos"
            title="BarChart · Multi-series"
            subtitle="Agrupado e empilhado. Usado para comparar múltiplas métricas no mesmo período."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <DSCard className="space-y-3">
              <CardLabel label="Grouped" note="Barras lado a lado — receita vs despesa" />
              <ChartContainer
                config={{ receita: { label: "Receita", color: "hsl(var(--primary))" }, despesa: { label: "Despesa", color: "hsl(var(--destructive))" } }}
                className="h-[200px] w-full"
              >
                <BarChart data={multiBar}>
                  {GRID}<XA />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="receita" fill="var(--color-receita)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="despesa" fill="var(--color-despesa)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </DSCard>
            <DSCard className="space-y-3">
              <CardLabel label="Stacked" note="Barras empilhadas — assinados + pendentes" />
              <ChartContainer
                config={{ assinados: { label: "Assinados", color: "hsl(var(--success))" }, pendentes: { label: "Pendentes", color: "hsl(var(--warning))" } }}
                className="h-[200px] w-full"
              >
                <BarChart data={stacked}>
                  {GRID}<XA />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="assinados" fill="var(--color-assinados)" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="pendentes" fill="var(--color-pendentes)" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </DSCard>
          </div>
        </SectionInner>
      </Section>

      {/* ── LineChart — todas as cores ─────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos"
            title="LineChart · Variações"
            subtitle="Evolução ao longo do tempo. Single-line por cor e multi-line com 3 séries."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colorVariants.map(({ label, cssColor, note }) => (
              <DSCard key={label} className="space-y-3">
                <CardLabel label={label} note={note} />
                <ChartContainer config={single(cssColor)} className="h-[160px] w-full">
                  <LineChart data={lineData}>
                    {GRID}<XA /><YA />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="valor" stroke="var(--color-valor)" strokeWidth={2.5}
                      dot={{ fill: "var(--color-valor)", r: 3 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ChartContainer>
              </DSCard>
            ))}
          </div>
          <DSCard className="space-y-3">
            <CardLabel label="Multi-line" note="Receita · Despesa · Meta — 3 séries simultâneas" />
            <ChartContainer
              config={{
                receita: { label: "Receita", color: "hsl(var(--primary))" },
                despesa: { label: "Despesa", color: "hsl(var(--destructive))" },
                meta:    { label: "Meta",    color: "hsl(var(--muted-foreground))" },
              }}
              className="h-[220px] w-full"
            >
              <LineChart data={multiLine}>
                {GRID}<XA /><YA />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="receita" stroke="var(--color-receita)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="despesa" stroke="var(--color-despesa)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="meta" stroke="var(--color-meta)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ChartContainer>
          </DSCard>
        </SectionInner>
      </Section>

      {/* ── PieChart / Donut ───────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos"
            title="PieChart · Donut"
            subtitle="Distribuição proporcional. Três variações: paleta completa do Dashboard, cores semânticas e cores da marca."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            {/* Paleta oficial */}
            <DSCard className="space-y-3">
              <CardLabel label="Paleta oficial" note="6 tokens chart-1…chart-6" />
              <ChartContainer config={{}} className="h-[240px] w-full">
                <PieChart>
                  <Pie data={pie6} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2} dataKey="value"
                    label={({ name, percent }) => percent > 0.08 ? `${(percent * 100).toFixed(0)}%` : ""}
                    labelLine={false}>
                    {pie6.map((_, i) => <Cell key={i} fill={ALL_PIE_COLORS[i % ALL_PIE_COLORS.length]} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend content={renderPieLegend} />
                </PieChart>
              </ChartContainer>
              <div className="flex flex-wrap gap-2">
                {ALL_PIE_COLORS.slice(0, 6).map((color, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: color }} />
                    <span className="text-[10px] text-muted-foreground">{pie6[i]?.name}</span>
                  </div>
                ))}
              </div>
            </DSCard>

            {/* Cores semânticas */}
            <DSCard className="space-y-3">
              <CardLabel label="Semânticas" note="Success · Warning · Destructive · Muted" />
              <ChartContainer config={{}} className="h-[240px] w-full">
                <PieChart>
                  <Pie data={pie4semantic} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2} dataKey="value"
                    label={({ percent }) => percent > 0.08 ? `${(percent * 100).toFixed(0)}%` : ""}
                    labelLine={false}>
                    {pie4semantic.map((_, i) => <Cell key={i} fill={SEMANTIC_COLORS[i % SEMANTIC_COLORS.length]} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend content={renderPieLegend} />
                </PieChart>
              </ChartContainer>
              <div className="flex flex-wrap gap-2">
                {pie4semantic.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: SEMANTIC_COLORS[i] }} />
                    <span className="text-[10px] text-muted-foreground">{d.name}</span>
                  </div>
                ))}
              </div>
            </DSCard>

            {/* Cores da marca */}
            <DSCard className="space-y-3">
              <CardLabel label="Marca + extended" note="Primary · Brand Dark · Indigo · Gray" />
              <ChartContainer config={{}} className="h-[240px] w-full">
                <PieChart>
                  <Pie data={pie4brand} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={2} dataKey="value"
                    label={({ percent }) => percent > 0.08 ? `${(percent * 100).toFixed(0)}%` : ""}
                    labelLine={false}>
                    {pie4brand.map((_, i) => <Cell key={i} fill={BRAND_COLORS[i % BRAND_COLORS.length]} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend content={renderPieLegend} />
                </PieChart>
              </ChartContainer>
              <div className="flex flex-wrap gap-2">
                {pie4brand.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: BRAND_COLORS[i] }} />
                    <span className="text-[10px] text-muted-foreground">{d.name}</span>
                  </div>
                ))}
              </div>
            </DSCard>
          </div>
        </SectionInner>
      </Section>

      {/* ── ComposedChart ──────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos"
            title="ComposedChart"
            subtitle="Combinação de tipos. Bar+Line com duplo eixo Y, Area+Linha tracejada."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            <DSCard className="space-y-3">
              <CardLabel label="Bar + Line · Dual Y-axis" note="Quantidade (esq) + Valor monetário (dir)" />
              <ChartContainer
                config={{
                  quantidade: { label: "Quantidade", color: "hsl(var(--primary))" },
                  valor:      { label: "Valor",       color: "hsl(var(--success))" },
                }}
                className="h-[220px] w-full"
              >
                <ComposedChart data={composedDualY}>
                  {GRID}
                  <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10 }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar yAxisId="left" dataKey="quantidade" fill="var(--color-quantidade)" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="valor" stroke="var(--color-valor)"
                    strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </ComposedChart>
              </ChartContainer>
            </DSCard>

            <DSCard className="space-y-3">
              <CardLabel label="Area + Linha tracejada" note="Realizado (preenchido) vs Meta (tracejada)" />
              <ChartContainer
                config={{
                  receita: { label: "Realizado", color: "hsl(var(--primary))" },
                  meta:    { label: "Meta",       color: "hsl(var(--muted-foreground))" },
                }}
                className="h-[220px] w-full"
              >
                <ComposedChart data={areaLine}>
                  {GRID}
                  <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area type="monotone" dataKey="receita" fill="var(--color-receita)" stroke="var(--color-receita)"
                    fillOpacity={0.15} strokeWidth={2} />
                  <Line type="monotone" dataKey="meta" stroke="var(--color-meta)" strokeWidth={2}
                    strokeDasharray="5 5" dot={false} />
                </ComposedChart>
              </ChartContainer>
            </DSCard>

          </div>
        </SectionInner>
      </Section>

      {/* ── Padrões de uso ─────────────────────────────────────────────── */}
      <Section>
        <SectionInner className="space-y-6">
          <TitleBlock
            eyebrow="Gráficos · Padrões"
            title="Regras de uso"
            subtitle="Padrões obrigatórios para manter consistência visual em todos os gráficos do sistema."
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">Legend · PieChart</p>
              <div className="space-y-2">
                <p className="text-sm font-semibold">Formato obrigatório</p>
                <p className="text-[13px] text-muted-foreground">Círculo colorido + texto preto. Nunca usar texto colorido ou ícone quadrado.</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 rounded-[8px] bg-[hsl(var(--background-page))] p-3">
                  {["MXP", "Academy", "Action", "Advisor"].map((name, i) => (
                    <div key={name} className="flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: ALL_PIE_COLORS[i] }} />
                      <span className="text-[12px] font-medium text-foreground">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DSCard>

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">Legend · Tipografia</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Tamanho</span>
                  <span className="font-mono text-[12px] font-semibold">12px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Peso</span>
                  <span className="font-mono text-[12px] font-semibold">500 · medium</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Cor</span>
                  <span className="font-mono text-[12px] font-semibold">--foreground · #000</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Ícone</span>
                  <span className="font-mono text-[12px] font-semibold">circle · 8px</span>
                </div>
              </div>
            </DSCard>

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">Cores · Ordem de uso</p>
              <div className="space-y-2">
                <p className="text-[13px] text-muted-foreground">Sempre aplicar nessa sequência. Nunca pular nem reordenar.</p>
                <div className="mt-2 space-y-1.5">
                  {[
                    { label: "Série 1", token: "--chart-1", hex: "#8AD059" },
                    { label: "Série 2", token: "--chart-2", hex: "#58C7FF" },
                    { label: "Série 3", token: "--chart-3", hex: "#FF8B58" },
                    { label: "Série 4", token: "--chart-4", hex: "#FB5053" },
                    { label: "Série 5", token: "--chart-5", hex: "#C059FF" },
                    { label: "Série 6", token: "--chart-6", hex: "#A3A3A3" },
                  ].map(({ label, token, hex }) => (
                    <div key={token} className="flex items-center gap-2">
                      <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: hex }} />
                      <span className="text-[12px] text-muted-foreground">{label}</span>
                      <span className="ml-auto font-mono text-[10px] text-muted-foreground">{token}</span>
                    </div>
                  ))}
                </div>
              </div>
            </DSCard>

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">PieChart · Limites</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Máx. de fatias</span>
                  <span className="font-mono text-[12px] font-semibold">6</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Inner radius</span>
                  <span className="font-mono text-[12px] font-semibold">46–60px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Outer radius</span>
                  <span className="font-mono text-[12px] font-semibold">85–110px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Padding angle</span>
                  <span className="font-mono text-[12px] font-semibold">2–3px</span>
                </div>
              </div>
            </DSCard>

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">BarChart · Padrões</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Radius vertical</span>
                  <span className="font-mono text-[12px] font-semibold">[4, 4, 0, 0]</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Radius horizontal</span>
                  <span className="font-mono text-[12px] font-semibold">[0, 4, 4, 0]</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Bar size (ranking)</span>
                  <span className="font-mono text-[12px] font-semibold">20–24px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Grid stroke</span>
                  <span className="font-mono text-[12px] font-semibold">rgba(0,0,0,0.06)</span>
                </div>
              </div>
            </DSCard>

            <DSCard className="space-y-4">
              <p className="ds-label text-muted-foreground">LineChart · Padrões</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Stroke width</span>
                  <span className="font-mono text-[12px] font-semibold">2–2.5px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Dot radius</span>
                  <span className="font-mono text-[12px] font-semibold">3–4px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Active dot radius</span>
                  <span className="font-mono text-[12px] font-semibold">5–6px</span>
                </div>
                <div className="flex items-center justify-between rounded-[6px] border border-black/5 px-3 py-2">
                  <span className="text-[11px] text-muted-foreground">Linha tracejada</span>
                  <span className="font-mono text-[12px] font-semibold">strokeDasharray 5 5</span>
                </div>
              </div>
            </DSCard>

          </div>
        </SectionInner>
      </Section>

    </PageWrapper>
  );
}
