import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import MentoradosPage from "./pages/MentoradosPage";
import MentoradoFormPage from "./pages/MentoradoFormPage";
import Mentorado360Page from "./pages/Mentorado360Page";

import AniversariantesPage from "./pages/AniversariantesPage";
import TracionadoresPage from "./pages/TracionadoresPage";
import DiagnosticosPage from "./pages/DiagnosticosPage";
import ConfiguracoesPage from "./pages/ConfiguracoesPage";
import AppLayout from "./components/AppLayout";
import NotFound from "./pages/NotFound";
import { usePermissions } from "@/hooks/usePermissions";
import VendedorMentoradoPage from "./pages/VendedorMentoradoPage";
import EventosPage from "./pages/EventosPage";
import EventoFormPage from "./pages/EventoFormPage";
import Evento360Page from "./pages/Evento360Page";
import EventoTemplatesPage from "./pages/EventoTemplatesPage";
import LeadsPage from "./pages/LeadsPage";
import OnboardingPage from "./pages/OnboardingPage";
import ChatPage from "./pages/ChatPage";
import ColaboradoresPage from "./pages/ColaboradoresPage";
import ReembolsosPage from "./pages/ReembolsosPage";
import DesignSystemLayout from "./components/DesignSystemLayout";
import FoundationPage from "./pages/design-system/FoundationPage";
import DesignTokensPage from "./pages/design-system/DesignTokensPage";
import SectionSystemPage from "./pages/design-system/SectionSystemPage";
import CardSystemPage from "./pages/design-system/CardSystemPage";
import CoresPage from "./pages/design-system/CoresPage";
import TipografiaPage from "./pages/design-system/TipografiaPage";
import IconesPage from "./pages/design-system/IconesPage";
import GraficosPage from "./pages/design-system/GraficosPage";
import AlertDialogPage from "./pages/design-system/AlertDialogPage";
import ProductComponentsPage from "./pages/design-system/ProductComponentsPage";
import KpiMetricCardPage from "./pages/design-system/KpiMetricCardPage";
import ContextTabsPage from "./pages/design-system/ContextTabsPage";
import FilterBarPage from "./pages/design-system/FilterBarPage";
import WorkflowBoardPage from "./pages/design-system/WorkflowBoardPage";
import EntitySummaryCardPage from "./pages/design-system/EntitySummaryCardPage";
import FeedbackToastPage from "./pages/design-system/FeedbackToastPage";
import MentoradoFormPageDoc from "./pages/design-system/MentoradoFormPageDoc";
import Mentorado360WorkspacePage from "./pages/design-system/Mentorado360WorkspacePage";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode; module?: string }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Carregando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout>{children}</AppLayout>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Carregando...</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute module="dashboard"><DashboardPage /></ProtectedRoute>} />
    <Route path="/mentorados" element={<ProtectedRoute module="mentorados"><MentoradosPage /></ProtectedRoute>} />
    <Route path="/mentorados/novo" element={<ProtectedRoute module="mentorados"><MentoradoFormPage /></ProtectedRoute>} />
    <Route path="/mentorados/:id" element={<ProtectedRoute module="mentorados"><Mentorado360Page /></ProtectedRoute>} />
    <Route path="/mentorados/:id/editar" element={<ProtectedRoute module="mentorados"><MentoradoFormPage /></ProtectedRoute>} />
    <Route path="/tracionadores" element={<ProtectedRoute module="tracionadores"><TracionadoresPage /></ProtectedRoute>} />
    <Route path="/diagnosticos" element={<ProtectedRoute module="diagnosticos"><DiagnosticosPage /></ProtectedRoute>} />
    <Route path="/aniversariantes" element={<ProtectedRoute module="aniversariantes"><AniversariantesPage /></ProtectedRoute>} />
    <Route path="/configuracoes" element={<ProtectedRoute><ConfiguracoesPage /></ProtectedRoute>} />
    <Route path="/eventos" element={<ProtectedRoute module="eventos"><EventosPage /></ProtectedRoute>} />
    <Route path="/eventos/novo" element={<ProtectedRoute module="eventos"><EventoFormPage /></ProtectedRoute>} />
    <Route path="/eventos/templates" element={<ProtectedRoute module="eventos"><EventoTemplatesPage /></ProtectedRoute>} />
    <Route path="/eventos/:id" element={<ProtectedRoute module="eventos"><Evento360Page /></ProtectedRoute>} />
    <Route path="/eventos/:id/editar" element={<ProtectedRoute module="eventos"><EventoFormPage /></ProtectedRoute>} />
    <Route path="/leads" element={<ProtectedRoute module="leads"><LeadsPage /></ProtectedRoute>} />
    <Route path="/onboarding" element={<ProtectedRoute module="onboarding"><OnboardingPage /></ProtectedRoute>} />
    <Route path="/chat" element={<ProtectedRoute module="chat"><ChatPage /></ProtectedRoute>} />
    <Route path="/colaboradores" element={<ProtectedRoute module="colaboradores"><ColaboradoresPage /></ProtectedRoute>} />
    <Route path="/reembolsos" element={<ProtectedRoute module="reembolsos"><ReembolsosPage /></ProtectedRoute>} />
    <Route path="/vendedor/novo-mentorado" element={<VendedorMentoradoPage />} />
    <Route path="/design-system" element={<DesignSystemLayout />}>
      <Route index element={<Navigate to="/design-system/foundation" replace />} />
      <Route path="foundation" element={<FoundationPage />} />
      <Route path="design-tokens" element={<DesignTokensPage />} />
      <Route path="section-system" element={<SectionSystemPage />} />
      <Route path="card-system" element={<CardSystemPage />} />
      <Route path="cores" element={<CoresPage />} />
      <Route path="tipografia" element={<TipografiaPage />} />
      <Route path="icones" element={<IconesPage />} />
      <Route path="graficos" element={<GraficosPage />} />
      <Route path="alert-dialog" element={<AlertDialogPage />} />
      <Route path="product-components" element={<ProductComponentsPage />} />
      <Route path="kpi-metric-card" element={<KpiMetricCardPage />} />
      <Route path="context-tabs" element={<ContextTabsPage />} />
      <Route path="filter-bar" element={<FilterBarPage />} />
      <Route path="workflow-board" element={<WorkflowBoardPage />} />
      <Route path="entity-summary-card" element={<EntitySummaryCardPage />} />
      <Route path="feedback-toast" element={<FeedbackToastPage />} />
      <Route path="mentorado-form-page" element={<MentoradoFormPageDoc />} />
      <Route path="mentorado-360-workspace" element={<Mentorado360WorkspacePage />} />
    </Route>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
