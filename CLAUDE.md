# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CraftCV: a client-side CV builder (TanStack Start, React 19, Tailwind CSS v4). There is no backend and no database. All CV data stays in the browser (`localStorage`).

## Commands

Package manager: `pnpm`.

```bash
pnpm dev       # Vite dev server on http://localhost:3000
pnpm build     # vite build, then tsc --noEmit (the type check is part of the build)
pnpm preview   # Preview the production build
pnpm start     # Run the built SSR server (dist/server/server.js) with srvx
pnpm test      # Run all Vitest tests one time and exit
pnpm test src/utils/seo.test.ts   # Run one test file
pnpm test -t "leaves out"         # Run the tests whose name matches
pnpm exec vitest                  # Watch mode
```

- Tests live next to the code as `*.test.ts(x)` in `src` and use Vitest (`vitest.config.ts`, node environment). The config is separate from `vite.config.ts`, so tests do not load the TanStack Start plugin. It sets `resolve.tsconfigPaths`, so tests can import with `~/`.
- There is no lint script. `pnpm test`, `pnpm build` and `pnpm exec tsc --noEmit` are the automated checks.
- `Dockerfile` builds with `pnpm build` and runs `pnpm start` on port 3000.

## Architecture

### Routes (`src/routes`, TanStack file-based routing)

- `/` — landing page.
- `/builder` — layout route (`builder/route.tsx`): step form on the left, live `PreviewPane` on the right (desktop), `MobilePreviewModal` on small screens. `/builder` redirects to the first step.
- `/builder/<step>` — one file per step.
- `/preview` — full-size preview, template picker, and PDF download.
- `src/routeTree.gen.ts` is generated. Do not edit it.

Import alias: `~/*` → `src/*`.

### State (`src/store`)

One TanStack Store (`cvStore`) holds the full `CVState` (`cv.types.ts`). Rules:

- Change state only through `cvActions` in `cv.store.ts`. Each action persists to `localStorage` (key `craftcv:state`, versioned wrapper).
- Read state with `useCVStore(selector)`.
- The app renders with SSR, so the store starts with default state. `useHydrateCVStore()` loads `localStorage` in a `useEffect`. Each top-level route that shows CV data must call it (`builder/route.tsx` and `preview.tsx` do). Do not call `hydrateCVStore` in a loader or in server code: the `hydrated` flag is a module singleton.
- `migrateState` reads all persisted data defensively. When you change the `CVState` shape, update `migrateState`, `cv.defaults.ts`, and increase `STORAGE_VERSION`.

This old store is used by the current UI only. The new editor (issue #7) replaces it with the CV model below.

### CV model (`src/cv`)

The new CV data shape, all changes to it, and the migration chain. Pure TypeScript: no React, no storage, no PDF library, no import from outside `src/cv` (`module-boundary.test.ts` checks this). Import from `~/cv` (`index.ts`) only.

- `model/` — the `CV` type, `createCV`, contact details, dates (year + optional month, `PRESENT`, text for old dates that do not parse), rich text (spans with bold, italic, link), style options, paper size.
- `sections/` — one module per section type, and `registry.ts`. The `Section` union comes from the registry list.
- `operations/` — pure change functions: `(cv, ...) => cv`. They never change their input. A change to the current value returns the same CV (use `patch` in `operations/patch.ts`). They do not set timestamps: the caller that saves calls `touchCV(cv, now)`.
- Entry and content types come from the registry: `EntryOf<'experience'>`, `SectionContentOf<'summary'>`. `updateEntry(cv, sectionId, type, entryId, changes)` changes nothing when the section has a different type.
- `read/` — defensive readers for the current shape only (no legacy parsing). `readCV` never throws, removes unsafe URLs (photo must be an inline PNG/JPEG/WebP data URL; links and spans allow http, https, mailto or no scheme) and gives a repeated id a new id.
- Ids: `createCV`, `duplicateCV`, `readCV` and `migrateCV` take `newId: IdFactory` in their options. Pass `createId` (it works also when `crypto.randomUUID` does not exist) or a test factory. Operations that make ids take a required `newId` as the second argument, for example `addEntry(cv, newId, sectionId)`. No file in `operations/` may import `createId` (`module-boundary.test.ts` checks this): the caller (the store) binds the factory.
- `migrations/` — the ordered chain of single steps and the runner `migrateCV`. The free-text date parser of the old data is `migrations/legacy-date.ts`. The same runner reads the old `localStorage` data (versions 1 and 2), stored CVs and backup files. It returns `{ ok: true, cv } | { ok: false, reason }` and never throws.

To add a section type: write `sections/<type>.ts` with a `SectionDefinition` (or `defineEntryListSection` for a list of entries), and add it to `sectionDefinitions` in `registry.ts`. Do not add a `switch` on the section type. Templates (render module) must handle the new type.

To change the CV shape: add a step `migrations/v<N>-to-v<N+1>.ts` (one change, `from: N`, `to: N + 1`) and a frozen snapshot type of version N+1 (as `migrations/v3-shape.ts`). Append the step to `migrations/migrations.ts`, increase `CURRENT_SCHEMA_VERSION` in `model/cv.ts`, update `readCV` and the defaults, and add a test for the step. A step must not import from `model/`, `sections/` or `operations/` (`module-boundary.test.ts` checks this). Do not change an old step.

### Render module (`src/render`) and Preview (`src/preview`)

The new templates (ADR 0001, 0002). A template is written one time with `@react-pdf/renderer`; the Preview draws the real PDF pages on canvas. The old templates below are deleted when the editor (#7) replaces the old UI.

- `~/render` (`index.ts`) is the light API, with no PDF library: `CVRenderer` (`render(cv) → Promise<PdfBytes>`), `PdfBytes`, `cvFileName(cv)`.
- `render/browser.ts` (`createBrowserRenderer`) and `preview/pdfjs-reader.ts` import the PDF libraries. Load them only with a dynamic `import()`, as `preview/browser-adapters.ts` does (`browserRenderer`, `browserPdfReader`). `preview/module-boundary.test.ts` checks this.
- `render-cv.tsx` — `renderCV(cv, getTemplate)`: selects the template, resolves the theme, puts the template's pages in a `<Document>`. The `<Document>` style turns off font ligatures for all text (a ligature glyph such as "fi" loses a letter in some text readers); `ligatures.test.ts` checks it for each template and font pair.
- `template.ts` — the `Template` interface (`id`, `name`, `defaultFontPairId`, `baseTokens`, `Pages`) and `SectionParts` (the look primitives: `SectionTitle`, `EntryHeader`, `Paragraph`, `Detail`, `BulletList`, `InlineList`).
- `sections/` — one renderer per section type (`hasContent`, `Body`), in `sections/registry.tsx`. A renderer maps section data to `SectionParts`, so templates have no switch on the section type. A section that is hidden or has no content is left out with its title.
- `theme/resolve-theme.ts` — the one place where style options and paper size change tokens: it scales the template's `baseTokens` (`BaseTokens`, the look at normal density) for the density and adds page size, accent colour and fonts (`Theme`). Templates read `Theme` only.
- `format/` — look-independent text: dates, links, `contactItems` (which contact fields show, in which order, with which link). Templates set only the look.
- `fonts/` — font files (`font-families.ts`, files and licence in `public/fonts/<family>/`), font pairs (`font-pairs.ts`), and `registerFonts` (the one place that registers fonts and the word-break rule `wordBreaks`: words up to 24 characters stay whole with no hyphen; a longer word, for example a URL, can break after any character with no hyphen, so no text is cut). Fonts have an open licence and the app serves them; never a CDN.
- `preview/CVPreview.tsx` gets a `CVRenderer` and a `PdfReader` as props. Debounce (`use-debounced-value.ts`), rendering (`use-rendered-pdf.ts`), opening (`use-pdf-pages.ts`) and drawing (`PdfPageCanvas.tsx`) are separate. The previous pages stay visible until the new ones are drawn. `PdfPages.rasterizePage` takes an `AbortSignal`; a drawing that is no longer needed is cancelled, and other failures show an alert.
- `DownloadPdfButton` gets the renderer and a `save(bytes, fileName)` function (`downloadPdf` in the browser), passed in at the route.
- `/demo/preview` shows the Preview with the example CVs (`src/examples/`) until the editor exists.

To add a template: write `src/render/templates/<id>/` with a `Template` object and its base tokens (compose `SectionList` from `sections/section-list.tsx` with your own `SectionParts`; `SectionList` renders titles, entry headings and text as one flat flow and keeps each title and entry heading on the page with the content that follows, so do not wrap a section or an entry in its own `View` and do not add page-break props in a template), and add it to `templates` in `templates/registry.ts`. The render tests (`render-cv.test.ts`) run for each template in the registry: reading order of the example CV, links, empty CV, long CV. A template with a different reading order (for example two columns) adds its own expected order.

To add a section type to the render module: write `sections/<type>.tsx` and add it to `sectionRenderers`. The `SectionRenderers` mapped type fails the type check until you do.

Tests render in Node with `createNodeRenderer()` (`render/testing/`) and read the PDF with pdf.js (`readPdf`). The Preview hook and button tests (`preview/preview-hooks.test.tsx`) use fakes of `CVRenderer` and `PdfReader` and a per-file DOM environment (`// @vitest-environment happy-dom`, Testing Library); the default environment stays Node.

### Storage (`src/storage`)

Saved CVs in IndexedDB, behind a small interface. No React. Import from `~/storage` (`index.ts`). `module-boundary.test.ts` checks the rules below.

- `cv-repository.ts` — the interface: `CVReader` (`list`, `get`), `CVWriter` (`save`, `delete`), `CVCreator` (`create`: insert only, returns `'created' | 'exists'`, never replaces a record, also not an unreadable one), and `CVRepository` (all three). Depend on the smallest of these types that you need, not on an implementation. `list` gives the most recently updated CV first (`list-order.ts`). `delete` returns the removed CV: to undo the delete, `save` it again. A resolved write means the change is committed.
- `stored-cv.ts` — `readStoredCV` reads each stored record through `migrateCV`. Corrupt, unknown or newer data is left out of `list` and gives null from `get`; it never throws. The repositories take a `StoredCVContext` (`now()`, `newId`, `locale`).
- `indexeddb/` — the only IndexedDB code: `openCVDatabase(factory, { deadline })` (database `craftcv`, store `cvs`, key `id`) and `IndexedDBCVRepository`. To change the schema, append a step to `UPGRADES`; the version is the number of steps. The injected `deadline` rejects a stuck open with `CVDatabaseTimeoutError`.
- `in-memory-cv-repository.ts` — `InMemoryCVRepository`, for tests and code that needs no browser.
- `legacy-cv-move.ts` — `moveLegacyCV({ source, repository, context })` moves the old `localStorage` CV (`craftcv:state`) into the repository with `create`. The CV id comes from a fingerprint of the old text (`legacyCVId`): the same text is never saved twice (also from two tabs at the same time), and changed text from a tab of the old version becomes a new CV. It removes the old key only after the new CV is read back, and only when the key still holds the moved text. It is safe to run on each start and never throws. `repository` needs only `get` and `create`; `source` is any `Pick<Storage, 'getItem' | 'removeItem'>`.
- `persistent-storage.ts` — `requestPersistentStorage(manager)` asks for persistent storage (ADR 0001). Never throws.
- `browser-storage.ts` — the edge: `startBrowserStorage()` is the only code that uses `indexedDB`, `localStorage` and `navigator`. It opens the repository, moves the old CV and asks for persistent storage. Call it in the browser only (not in a loader or in server code).
- Tests: `testing/cv-repository-contract.ts` is one contract suite that runs against both implementations (IndexedDB through `fake-indexeddb`). A new implementation must pass it.

The old UI (`src/store`) still reads `craftcv:state`. Do not call `startBrowserStorage` until the new editor (#7) replaces the old store: the move removes that key.

### Builder steps

- `src/components/builder/steps.ts` is the source of truth for step order and paths. `StepNav` and the next/previous logic use it. After the last step, "next" goes to `/preview`.
- `src/utils/cv-validation.ts` has one `validate*` function per step and `isStepComplete`, which has an exhaustive `switch` on the step id.
- Validation does not block navigation. It shows field errors (after touch) and the step-complete indicators in `StepNav`.
- Step forms use plain controlled inputs that call `cvActions` directly. TanStack Form is not installed, although the README lists it.

To add a step: add the route file, add an entry in `steps.ts`, add a case in `isStepComplete`.

### Templates: two parallel implementations

Each of the 7 templates (`CVTemplate` in `cv.types.ts`) has two implementations that you must keep in sync by hand:

- `src/components/templates/CVHtmlTemplates.tsx` — Tailwind/HTML for the on-screen preview. The `compact` prop is for the small side pane.
- `src/components/templates/CVPdfDocument.tsx` — `@react-pdf/renderer` layout for the export. It is loaded with a dynamic `import()` in `preview.tsx` to keep it out of the SSR and initial bundles. Keep it that way.

To add or change a template, update: the `CVTemplate` union, both template files (and their switch logic), and the template lists in `routes/preview.tsx` and `components/builder/PreviewPane.tsx`.

The CV document always renders on a white background. It is intentionally not dark-mode aware. The app UI around it uses `dark:` classes.

### Other notes

- `publications` is in the state, the store actions, and the templates (Academic), but there is no builder step for it. Only `DevAutofillPanel` fills it.
- `DevAutofillPanel` shows only when `import.meta.env.DEV` is true. It fills the store with demo data.
- SEO meta tags come from `generateSEO` and `seoPresets` in `src/utils/seo.ts`, used in each route's `head`.

## Design rule: SOLID (strict, no exceptions)

All new and changed code must obey the SOLID principles. The owner accepts no compromise on this.

- **Single responsibility**: one reason to change per module, component, hook and function. Keep UI, state, storage, and PDF render logic in different modules.
- **Open/closed**: add a section type, template, or style option through a registry or a new module. Do not edit a central `switch` or `if` chain to add one.
- **Liskov substitution**: each implementation of an interface (template, storage, migration) must work wherever the interface is used, with no special cases at the call site.
- **Interface segregation**: small, focused props and interfaces. A consumer must not depend on fields or methods it does not use.
- **Dependency inversion**: UI and model code depend on interfaces (storage, render), not on IndexedDB, `localStorage`, or `@react-pdf/renderer` directly. Pass the implementation in at the edge.

A change that breaks one of these rules is not complete.

## Agent skills

### Issue tracker

Issues are GitHub issues in `gashiartim/cv-generator-tanstack-start` (use the `gh` CLI). See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repository root. See `docs/agents/domain.md`.
