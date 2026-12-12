# CraftCV

A free CV editor that runs fully in your browser. Write a CV next to the real PDF pages, select an ATS-safe template, and download the PDF. No account, no paywall, and no CV content leaves the browser.

## Features

- **Many CVs** — a CV list with a thumbnail of each CV; rename, duplicate and delete.
- **One Editor with a true Preview** — contact details and all sections on one screen. The Preview draws the real pages of the PDF (react-pdf + pdf.js), so the download is the same file. Edit and Preview tabs on a phone.
- **Flexible sections** — Summary, Experience, Education, Skills (in named skill groups), Projects, Languages (with CEFR display), Certifications, Publications and custom sections. Show, hide, reorder (drag or move buttons) and rename each section.
- **ATS-safe templates** — real selectable text in the correct reading order, standard section titles, no text in images, no tables for layout. A test reads each template's PDF text to prove the reading order.
- **Style options** — accent colour (with a contrast warning), font pair, density, and A4 or US Letter.
- **Hints** — suggestions such as a missing summary or a bullet that is too long. A hint never blocks editing or the download.
- **Backup files** — export a CV as a JSON backup file and import it again (in progress, issue #12).
- **Autosave** — each change is saved in the browser (IndexedDB). Changes in another tab show, and a conflict asks before anything is overwritten.
- **Accessible** — checked against WCAG 2.2 AA: keyboard for every action, labelled fields, announced changes, dark mode.

## Privacy

CraftCV has no backend for CV data and no accounts (`docs/adr/0001`). CVs are stored in the browser's IndexedDB; the PDF is made in the browser; fonts are served by the app itself, never by a CDN. The app asks the browser for persistent storage only after you create or open a CV. Analytics, when the owner selects a tool, are limited to cookieless page and event counts with no CV content (the app has an `Analytics` interface with a no-op implementation today).

## Tech stack

- TanStack Start (SSR, the landing page is prerendered) and TanStack Router, TanStack Store
- React 19, TypeScript (strict), Tailwind CSS v4
- `@react-pdf/renderer` for the PDF (the only template implementation, `docs/adr/0002`), `pdfjs-dist` for the Preview
- IndexedDB for storage
- Vitest, Testing Library, happy-dom, fake-indexeddb, axe-core

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Commands

```bash
pnpm dev               # Vite dev server
pnpm test              # all Vitest tests
pnpm build             # vite build (prerenders /), then tsc --noEmit
pnpm start             # run the built server (dist/server/server.js, static files from dist/client)
pnpm landing:previews  # render the template images of the landing page again (after a template change)
```

The `Dockerfile` builds with `pnpm build` and runs `pnpm start` on port 3000.

## Project structure

```
src/
  routes/     TanStack file routes: landing page, CV list, start screen, editor
  landing/    the landing page (static, no PDF library)
  cv/         the CV model: data shape, pure change operations, migrations (no React)
  storage/    saved CVs in IndexedDB behind a small repository interface
  render/     CV -> PDF: templates, section renderers, theme, fonts
  preview/    the PDF Preview, thumbnails and download
  hints/      the hint rules (pure)
  editor/     the Editor screen and its state (autosave, conflicts)
  cv-list/    the CV list and the start screen
  app/        the app edge: browser services, injected into the UI
  ui/         shared styles, announcer, status message
  examples/   the example CV
```

Extension points (details in `CLAUDE.md`):

- **Template**: write `src/render/templates/<id>/`, add it to `templates/registry.ts`, run `pnpm landing:previews`.
- **Section type**: add a `SectionDefinition` in `src/cv/sections/`, a renderer in `src/render/sections/` and an editor in `src/editor/sections/<type>/`, each in its registry.
- **Hint rule**: write `src/hints/rules/<rule>.ts` with a table test and add it to `hintRules`.

## Fonts

The bundled fonts are under the SIL Open Font License 1.1 (licence files next to the fonts):

- Inter (`public/fonts/inter/`)
- Source Serif 4 (`public/fonts/source-serif-4/`; the landing page uses a Latin subset in `public/landing/fonts/`)

## License

MIT
