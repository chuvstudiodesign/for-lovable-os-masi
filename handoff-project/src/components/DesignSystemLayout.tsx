import { Outlet, NavLink } from 'react-router-dom';
import { Layers, Grid2x2, LayoutTemplate, Square, Droplets, Type, Smile, BarChart2, CircleAlert, PanelsTopLeft, ChartNoAxesColumn, Rows3, Filter, KanbanSquare, LayoutGrid, BellRing, FilePenLine, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

const foundationNav = [
  { to: '/design-system/foundation', label: 'Foundation', icon: Layers },
  { to: '/design-system/design-tokens', label: 'Design Tokens', icon: Grid2x2 },
  { to: '/design-system/section-system', label: 'Section System', icon: LayoutTemplate },
  { to: '/design-system/card-system', label: 'Card System', icon: Square },
];

const componentNav = [
  { to: '/design-system/cores', label: 'Cores', icon: Droplets },
  { to: '/design-system/tipografia', label: 'Tipografia', icon: Type },
  { to: '/design-system/icones', label: 'Ícones', icon: Smile },
  { to: '/design-system/graficos', label: 'Gráficos', icon: BarChart2 },
  { to: '/design-system/alert-dialog', label: 'Alert Dialog', icon: CircleAlert },
  { to: '/design-system/product-components', label: 'Product Components', icon: PanelsTopLeft },
  { to: '/design-system/kpi-metric-card', label: 'KPI Metric Card', icon: ChartNoAxesColumn },
  { to: '/design-system/context-tabs', label: 'Context Tabs', icon: Rows3 },
  { to: '/design-system/filter-bar', label: 'Filter Bar', icon: Filter },
  { to: '/design-system/workflow-board', label: 'Workflow Board', icon: KanbanSquare },
  { to: '/design-system/entity-summary-card', label: 'Entity Summary Card', icon: LayoutGrid },
  { to: '/design-system/feedback-toast', label: 'Feedback Toast', icon: BellRing },
  { to: '/design-system/mentorado-form-page', label: 'Mentorado Form Page', icon: FilePenLine },
  { to: '/design-system/mentorado-360-workspace', label: 'Mentorado 360', icon: Monitor },
];

function NavGroup({ label, items }: { label: string; items: typeof foundationNav }) {
  return (
    <div className="space-y-1">
      <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
        {label}
      </p>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-base px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            )
          }
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </div>
  );
}

export default function DesignSystemLayout() {
  return (
    <div className="min-h-screen bg-[hsl(var(--background-page))] p-4 md:p-[30px]">
      <div className="flex min-h-[calc(100vh-60px)] gap-6">
        <aside className="sticky top-[30px] h-[calc(100vh-60px)] w-64 shrink-0 flex flex-col rounded-base border border-white bg-sidebar text-sidebar-foreground shadow-[0_18px_40px_rgba(15,23,42,0.08)] overflow-y-auto">
          <div className="relative flex h-[77px] shrink-0 items-center justify-center px-4">
            <img
              src="https://raw.githubusercontent.com/chuvstudiodesign/masi/b3f7de91a0a4061ce182874365d8a0e733bb9ce9/Masi%20Negocios.svg"
              alt="Masi Negócios"
              className="relative -top-[2px] h-[2.294rem] w-auto max-w-[183px] scale-[1.1025]"
            />
            <div className="absolute bottom-[-1px] left-0 right-0 h-px bg-white" />
          </div>

          <nav className="flex-1 space-y-4 p-3 pt-5">
            <NavGroup label="Foundation" items={foundationNav} />
            <div className="mx-3 h-px bg-white/40" />
            <NavGroup label="Componentes" items={componentNav} />
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
