# For Lovable

## Objetivo

Esta pasta foi preparada para servir como pacote de handoff visual para o Lovable.

Ela contém:

- o código-fonte visual de referência
- os assets públicos usados pela UI
- os arquivos-base de configuração necessários para contexto
- o prompt TXT principal
- os documentos auxiliares de checklist e leitura
- um `.zip` pronto para envio

## O que usar no Lovable

### 1. Prompt principal

Abra este arquivo:

- `docs/lovable-ui-handoff-prompt.txt`

Copie todo o conteúdo e cole no campo de prompt/instrução do Lovable.

### 2. Arquivos para anexar

Anexe o `.zip`:

- `ui-masi-os-for-lovable.zip`

Se preferir enviar sem zip, envie a pasta inteira `handoff-project/`.

### 3. Documentos de apoio

Se o Lovable aceitar anexos adicionais, envie também:

- `docs/lovable-ui-sample-data-guide.md`
- `docs/lovable-ui-handoff-checklist.md`

## Ordem recomendada no Lovable

1. Criar uma nova solicitação/tarefa no Lovable.
2. Colar o conteúdo de `docs/lovable-ui-handoff-prompt.txt`.
3. Anexar `ui-masi-os-for-lovable.zip`.
4. Se possível, anexar também os 2 `.md` de apoio.
5. Dizer explicitamente no campo de texto:
   - o projeto anexado é a fonte de verdade visual
   - o Lovable deve manter backend e dados originais
   - a migração é de UI/UX/layout/comportamento visual

## Observações importantes

- Não enviar `.env`
- Não enviar `node_modules`
- Não enviar `dist`
- Não enviar `.git`

## Estrutura

- `handoff-project/`
  - cópia dos arquivos principais do projeto para referência visual
- `docs/`
  - prompt e documentos de apoio
- `ui-masi-os-for-lovable.zip`
  - pacote pronto
