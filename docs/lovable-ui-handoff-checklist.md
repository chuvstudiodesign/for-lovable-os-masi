# Lovable Handoff Checklist

## Recommended approach

Yes: send the full project for maximum fidelity.

That is the safest option.
If you only send isolated files, Lovable may miss interaction patterns, spacing relationships, dialog structure, mobile behavior, and cross-page consistency.

## Best package to send

Send a ZIP of this local project with:

- `src/`
- `public/`
- `package.json`
- `package-lock.json` or equivalent lockfile
- `vite.config.*`
- `tailwind.config.*` if present
- `index.html`
- `docs/lovable-ui-handoff-prompt.txt`
- `docs/lovable-ui-sample-data-guide.md`

## Do NOT send

- `node_modules/`
- `dist/`
- `.git/`
- `.env`
- `.env.*`
- any secret keys
- any local cache folders

## Prompt to attach

Attach this file:

- `docs/lovable-ui-handoff-prompt.txt`

This should be the main instruction prompt for Lovable.

## Support document to attach

Attach this file:

- `docs/lovable-ui-sample-data-guide.md`

This helps Lovable understand how the visual examples are supposed to behave when mapped onto the original Lovable data.

## Strong recommendation

Also attach screenshots of the current local UI for the key pages below, because screenshots reduce interpretation errors:

- Dashboard
- Mentorados
- Onboarding
- Tracionadores
- Diagnosticos
- Aniversariantes
- Eventos
- Leads
- Colaboradores
- Reembolsos
- Gestao de Acessos
- Login
- at least one popup/edit dialog
- at least one view dialog
- mobile sidebar open
- mobile sidebar closed

## If you cannot send the full repo

Minimum critical files to send:

### Core shell

- `src/index.css`
- `src/App.tsx`
- `src/components/AppLayout.tsx`
- `src/components/design-system/index.tsx`
- `src/components/ui/*`

### Product pages

- `src/pages/DashboardPage.tsx`
- `src/pages/MentoradosPage.tsx`
- `src/pages/MentoradoFormPage.tsx`
- `src/pages/Mentorado360Page.tsx`
- `src/pages/OnboardingPage.tsx`
- `src/pages/TracionadoresPage.tsx`
- `src/pages/DiagnosticosPage.tsx`
- `src/pages/AniversariantesPage.tsx`
- `src/pages/EventosPage.tsx`
- `src/pages/EventoTemplatesPage.tsx`
- `src/pages/EventoFormPage.tsx`
- `src/pages/Evento360Page.tsx`
- `src/pages/LeadsPage.tsx`
- `src/pages/ChatPage.tsx`
- `src/pages/ColaboradoresPage.tsx`
- `src/pages/ReembolsosPage.tsx`
- `src/pages/ConfiguracoesPage.tsx`
- `src/pages/LoginPage.tsx`

### Supporting components

- `src/components/SolicitacoesSection.tsx`
- `src/components/UserMenu.tsx`
- `src/components/colaboradores/ColaboradorFormDialog.tsx`
- `src/components/colaboradores/ColaboradorDetalheDialog.tsx`
- `src/components/colaboradores/PagamentosTable.tsx`
- `src/components/mentorados/ContratoBonusSection.tsx`
- `src/components/mentorados/FinanceiroTab.tsx`

### Design system references

- `src/pages/design-system/*`

## What to tell Lovable explicitly

Paste the prompt from:

- `docs/lovable-ui-handoff-prompt.txt`

And tell Lovable:

1. The attached local project is the visual source of truth.
2. The original Lovable project remains the source of truth for backend/data/functions.
3. Product pages must be copied first.
4. Design system pages are only supporting references.
5. Do not reinterpret freely.

## My recommendation

Best handoff package:

1. ZIP the full UI project without `node_modules`, `dist`, `.git`, and `.env*`
2. Include the prompt TXT
3. Include the sample-data guide
4. Include screenshots of the key pages

That combination gives the highest chance of a faithful migration.
