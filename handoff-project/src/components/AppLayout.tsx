import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Users, LayoutDashboard, ChevronLeft, ChevronRight, Settings, Cake, Zap, Stethoscope, CalendarDays, UserPlus, ClipboardCheck, MessageSquare, Briefcase, Receipt, Menu, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/hooks/usePermissions';
import { useState } from 'react';
import UserMenu from '@/components/UserMenu';
import { useIsMobile } from '@/hooks/use-mobile';
import { PageWrapper, Section, SectionInner } from '@/components/design-system';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, module: 'module:dashboard' },
  { to: '/mentorados', label: 'Mentorados', icon: Users, module: 'module:mentorados' },
  { to: '/onboarding', label: 'Onboarding', icon: ClipboardCheck, module: 'module:onboarding' },
  { to: '/tracionadores', label: 'Tracionadores', icon: Zap, module: 'module:tracionadores' },
  { to: '/diagnosticos', label: 'Diagnósticos', icon: Stethoscope, module: 'module:diagnosticos' },
  { to: '/aniversariantes', label: 'Aniversariantes', icon: Cake, module: 'module:aniversariantes' },
  { to: '/eventos', label: 'Eventos', icon: CalendarDays, module: 'module:eventos' },
  { to: '/leads', label: 'Leads', icon: UserPlus, module: 'module:leads' },
  { to: '/chat', label: 'Chat IA', icon: MessageSquare, module: 'module:chat' },
  { to: '/colaboradores', label: 'Colaboradores', icon: Briefcase, module: 'module:colaboradores' },
  { to: '/reembolsos', label: 'Reembolsos', icon: Receipt, module: 'module:reembolsos' },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { isAdmin, hasPermission, loading: permissionsLoading, permissions } = usePermissions();
  const isMobile = useIsMobile();

  const visibleNav = permissionsLoading
    ? navItems
    : navItems.filter((item) => !item.module || hasPermission(item.module));

  const shouldFallbackToFullNav = !permissionsLoading && !isAdmin && permissions.size === 0;

  const allNav = shouldFallbackToFullNav
    ? navItems
    : isAdmin
      ? [...visibleNav, { to: '/configuracoes', label: 'Gestão de Acessos', icon: Settings, module: 'module:configuracoes' }]
      : visibleNav;

  const disableDefaultSectionShell = location.pathname === '/dashboard';

  return (
    <div className="min-h-screen bg-[hsl(var(--background-page))] p-4 md:p-[30px]">
      <div className="flex min-h-[calc(100vh-32px)] gap-4 md:min-h-[calc(100vh-60px)] md:gap-6">
        {isMobile ? (
          <>
            <div className="fixed left-4 right-4 top-4 z-50">
              <div className="flex h-[60px] items-center justify-between rounded-base border border-white bg-[hsl(var(--background-section))] px-4 shadow-[0_12px_28px_rgba(15,23,42,0.12)]">
                <Link to="/dashboard" aria-label="Ir para o Dashboard" className="flex items-center">
                  <img
                    src="https://raw.githubusercontent.com/chuvstudiodesign/masi/b3f7de91a0a4061ce182874365d8a0e733bb9ce9/Masi%20Negocios.svg"
                    alt="Masi Negócios"
                    className="h-[1.4rem] w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  aria-label={mobileNavOpen ? "Fechar menu" : "Abrir menu"}
                  onClick={() => setMobileNavOpen((open) => !open)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-base border border-white bg-white/70 text-sidebar-foreground"
                >
                  {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
            {mobileNavOpen ? (
              <button
                type="button"
                aria-label="Fechar navegação"
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
              />
            ) : null}
          </>
        ) : null}
        <aside
          className={cn(
            "relative z-30 flex flex-col rounded-base border border-white bg-sidebar text-sidebar-foreground shadow-[0_18px_40px_rgba(15,23,42,0.08)] transition-all duration-300",
            isMobile
              ? cn(
                  "fixed right-4 top-[84px] z-50 h-[calc(100vh-100px)] w-[min(320px,calc(100vw-32px))] overflow-hidden transition-transform",
                  mobileNavOpen ? "translate-x-0" : "translate-x-[120%]"
                )
              : cn("sticky top-[30px] h-[calc(100vh-60px)] overflow-visible", collapsed ? "w-16" : "w-64")
          )}
        >
          {!isMobile && (
            <Link to="/dashboard" aria-label="Ir para o Dashboard" className="relative flex h-[82px] shrink-0 items-center justify-center px-4 pt-[8px]">
              <div className="relative h-[2.294rem] w-[183px]">
                <img
                  src="https://raw.githubusercontent.com/chuvstudiodesign/masi/b3f7de91a0a4061ce182874365d8a0e733bb9ce9/Masi%20Negocios.svg"
                  alt="Masi Negócios"
                  className={cn(
                    "absolute left-1/2 top-1/2 h-[2.294rem] w-[183px] -translate-x-1/2 -translate-y-[calc(50%-2px)] scale-[1.1025] object-contain transition-opacity duration-150 ease-out",
                    collapsed
                      ? "pointer-events-none opacity-0"
                      : "opacity-100"
                  )}
                />
                <img
                  src="https://raw.githubusercontent.com/chuvstudiodesign/masi/a24190b5d658eabe15e206323ee9526b0f32516d/Simbolo%20Masi%20Negocios.svg"
                  alt="Símbolo Masi Negócios"
                  className={cn(
                    "absolute left-1/2 top-1/2 h-[1.296rem] w-[1.296rem] -translate-x-1/2 -translate-y-[calc(50%-2px)] object-contain transition-opacity duration-150 ease-out",
                    collapsed
                      ? "opacity-100"
                      : "pointer-events-none opacity-0"
                  )}
                />
              </div>
              <div className="absolute bottom-[-3px] left-0 right-0 h-px bg-white" />
            </Link>
          )}

          <nav className={cn(
            "flex-1 min-h-0 space-y-2 overflow-y-auto p-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            isMobile ? "mt-3" : "mt-[30px]"
          )}>
            {allNav.map((item) => {
              const isActive = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    if (isMobile) setMobileNavOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-base px-3 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {(!collapsed || isMobile) && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="shrink-0 border-t border-white p-3">
            <UserMenu collapsed={isMobile ? false : collapsed} />
          </div>

          {!isMobile && (
            <button
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expandir sidebar" : "Recolher sidebar"}
              className={cn(
                "absolute right-0 top-1/2 z-10 flex h-14 w-6 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-white text-sidebar-foreground transition-all duration-300",
                collapsed
                  ? "bg-sidebar shadow-none border-transparent"
                  : "bg-white shadow-[0_4px_14px_rgba(15,23,42,0.12)] hover:bg-white/90"
              )}
            >
              {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            </button>
          )}
        </aside>

        <main className={cn("min-w-0 flex-1", isMobile && "pt-[76px]")}>
          <div className="h-full">
            {disableDefaultSectionShell ? (
              children
            ) : (
              <PageWrapper>
                <Section chamfered>
                  <SectionInner>
                    {children}
                  </SectionInner>
                </Section>
              </PageWrapper>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
