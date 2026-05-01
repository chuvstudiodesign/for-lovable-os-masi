# Sample Data Visual Guide

## Purpose

This document is not about preserving the exact fake/local sample data values.
It exists so Lovable understands how data is visually represented in the exported local UI.

The original Lovable app should continue using its own real backend data.

The important thing to preserve is:

- how data is grouped
- how data density is displayed
- how empty states are displayed
- how charts are spaced
- how cards summarize entities
- how dialogs organize fields
- how filters refine data

## Core principle

The local sample data is there to demonstrate visual structure, not business authority.

Lovable should read the local sample data as an example of:

- visual hierarchy
- chart composition
- count emphasis
- card balance
- table density
- detail page composition
- state handling

## What the sample data demonstrates

### Dashboard

The dashboard sample data demonstrates:

- KPI card density and hierarchy
- chart sizing and spacing
- pie chart legend positioning
- safe top spacing so chart labels do not clip
- mixed use of cards, charts, tables, and summary blocks
- applied product-like distributions rather than empty placeholders

### Mentorados

The mentorados page demonstrates:

- dense filter bar behavior
- search plus many select refinements
- result list hierarchy
- applied entity card/list structure
- 360 navigation relationships

### Mentorado form

This page demonstrates:

- grouped business fields
- white-card grouping
- contextual tabs
- complex form density without collapsing structure

### Mentorado 360

This page demonstrates:

- workspace composition
- many nested subviews
- multiple entity cards inside one broader workspace shell
- tabs as navigation context, not generic tabs only
- internal edit/view dialogs

### Onboarding

This page demonstrates:

- workflow board structure
- phase grouping
- card stacking logic
- progress-style operational UI

### Tracionadores

This is one of the strongest popup references.

It demonstrates:

- popup shell in section tone
- white grouped cards per field cluster
- inner interactive controls in section tone
- the correct edit/view popup hierarchy

Use this page as the strongest dialog composition reference.

### Diagnosticos

This page demonstrates:

- mixed analytical and operational UI
- search/filter/list behavior
- charts plus structured lists
- large-data handling without losing hierarchy

### Aniversariantes

This page demonstrates:

- search/filter bar treatment as white controls
- entity cards with status badges
- operational tracking UI

### Eventos

This page demonstrates:

- search/filter behavior
- event list density
- action patterns for operational entities

### Leads

This page demonstrates:

- workflow-style board/list UI
- edit popup and view popup treatment
- white grouped cards inside section-toned dialogs

### Colaboradores

This page demonstrates:

- operational table density
- create/edit dialog structure
- detail dialog hierarchy
- finance/HR-style grouped forms

### Reembolsos

This page demonstrates:

- request dialogs
- rejection dialogs
- approval workflow UI
- white-card field grouping inside section-toned dialog shells

### Gestao de Acessos

This page demonstrates:

- admin-style control panels
- structured action dialogs
- permissions dialog organization
- white-card grouping inside dialogs

### Login

This page demonstrates:

- section shell wrapping
- white auth card inside
- branded logo use
- branded primary CTA
- large spacing and centered hierarchy

## Important visual interpretation rules

### Rule 1: Product pages matter more than raw data values

Lovable should not focus on preserving the exact numbers from the local project.
Lovable should focus on preserving:

- the shapes of the layouts
- the kinds of cards shown
- the chart placement
- spacing
- grouping
- hierarchy

### Rule 2: Filters and search bars are page controls

These should look like white card controls.
They are not the same as popup-internal inputs.

### Rule 3: Popup forms are layered

Use this stack:

- section-toned outer shell
- white internal grouping cards
- section-toned interactive fields inside those cards

### Rule 4: View dialogs also matter

Not only create/edit forms.
The view/eye dialogs also carry important hierarchy and must not be skipped.

### Rule 5: Empty states are part of the UI

Where the local project shows empty states, count states, pending states, or zero states, Lovable should preserve the same kind of presentation using the original real data.

## Practical instruction for Lovable

When mapping the original backend data into the migrated UI:

- keep the original data source
- keep the original logic
- rebuild the presentation layer to match the local exported UI
- use the local sample-data layouts as a visual rendering guide
- not as a literal data source
