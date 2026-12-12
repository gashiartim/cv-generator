# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CraftCV: a client-side CV editor (TanStack Start, React 19, Tailwind CSS v4). There is no backend and no server database: all CV data stays in the browser (IndexedDB), and no request contains CV content (ADR 0001). Templates are written one time with `@react-pdf/renderer` and the Preview draws the real PDF (ADR 0002). Use the terms of `GLOSSARY.md` in code and UI text (CV, Editor, Section, Entry, Template, Style options, Hint, CV list, Backup file…).

## Commands

Package manager: `pnpm`.

```bash
pnpm dev                          # Vite dev server on http://localhost:3000
pnpm build                        # vite build (prerenders /), then tsc --noEmit
pnpm preview                      # Preview the production build
pnpm start                        # Run the built server (dist/server/server.js, static files from dist/client) with srvx
pnpm test                         # Run all Vitest tests one time and exit
pnpm test src/utils/seo.test.ts   # Run one test file
pnpm test -t "leaves out"         # Run the tests whose name matches
pnpm exec vitest                  # Watch mode
pnpm landing:previews             # Render the landing page template images again
```

- Tests live next to the code as `*.test.ts(x)` and import test functions from `vitest`. `vitest.config.ts` is separate from `vite.config.ts` (no TanStack Start plugin), uses the node environment and `~/` paths. DOM tests set `// @vitest-environment happy-dom` per file and use Testing Library; component tests get all services as fakes from `testServices()` (`src/app/testing/test-services.ts`).
- There is no lint script. `pnpm test`, `pnpm build` and `pnpm exec tsc --noEmit` are the automated checks.
- `Dockerfile` builds with `pnpm build` and runs `pnpm start` on port 3000.

## Architecture

Import alias: `~/*` → `src/*`. Modules are imported through their `index.ts` (`~/cv`, `~/storage`, `~/render`, `~/preview`, `~/hints`, `~/cv-list`, `~/landing`). `module-boundary.test.ts` in `cv`, `storage`, `preview`, `hints` and `landing` checks the import rules below.

### Routes (`src/routes`, TanStack file-based routing)

- `/` — the landing page (`~/landing`). The only prerendered route (`vite.config.ts`: `pages: [{ path: '/' }]`, no link crawl). After mount, `BrowserServicesBoundary quiet` + `ReturningUserRedirect` send a user with saved CVs to `/cvs`; this opens the storage but never asks for persistent storage.
- `/cvs` — layout route that mounts `BrowserServicesBoundary`. `/cvs/` is the CV list, `/cvs/new` the start screen.
- `/editor` — layout route that mounts `BrowserServicesBoundary` and the back link. `/editor/` runs `chooseStartCV` (the CV the legacy move just made, else `/cvs`, else `/cvs/new`; it never makes a CV). `/editor/$cvId` is the Editor for one CV.
- `/builder`, `/builder/*` and `/preview` — old wizard URLs; they redirect to `/editor`.
- The CV list and the Editor render only a loading state on the server: their data is in the browser. `src/routeTree.gen.ts` is generated; do not edit it.
- `__root.tsx` renders `SiteHeader` and the `AnalyticsProvider`. Each route sets its `head` with `generateSEO` and `seoPresets` (`src/utils/seo.ts`); JSON-LD is on the landing route only (facts only: no ratings or counts).

### Landing page (`src/landing`)

Static content: no storage, no app services, no PDF library (`module-boundary.test.ts`). The route gives the start link (`StartLinkComponent`). The template pictures are WebP images of page 1 of the example CV in each registered template, made from the real PDF by `scripts/render-landing-previews.ts` (`pnpm landing:previews`, which writes `public/landing/<id>.webp` and `template-previews.gen.ts`); the text takes the template names from that list. Each sentence must be true of the product as it is. Colours are CSS variables on `.landing` in `app.css` (measured contrast); the typeface is a Latin subset of Source Serif 4 in `public/landing/fonts/`.

### CV model (`src/cv`)

The CV data shape, all changes to it, and the migration chain. Pure TypeScript: no React, no storage, no PDF library, no import from outside `src/cv`.

- `model/` — the `CV` type, `createCV`, contact details, dates (year + optional month, `PRESENT`, text for old dates that do not parse), rich text (spans with bold, italic, link), style options, paper size.
- `sections/` — one module per section type, and `registry.ts`. The `Section` union comes from the registry list. Entry and content types come from it: `EntryOf<'experience'>`, `SectionContentOf<'summary'>`.
- `operations/` — pure change functions `(cv, …) => cv`. They never change their input; a change to the current value returns the same CV (`patch`). They do not set timestamps: the caller that saves calls `touchCV(cv, now)`. `updateEntry(cv, sectionId, type, entryId, changes)` changes nothing when the section has a different type.
- `read/` — defensive readers for the current shape. `readCV` never throws, removes unsafe URLs (photo: inline PNG/JPEG/WebP data URL only; links: http, https, mailto or no scheme) and gives a repeated id a new id.
- Ids: `createCV`, `duplicateCV`, `readCV` and `migrateCV` take `newId: IdFactory`. Operations that make ids take a required `newId` as the second argument (`addEntry(cv, newId, sectionId)`); no file in `operations/` imports `createId`.
- `migrations/` — ordered single steps and the runner `migrateCV` (`{ ok: true, cv } | { ok: false, reason }`, never throws). The same runner reads the old `localStorage` data (versions 1 and 2), stored CVs and backup files. The old free-text date parser is `migrations/legacy-date.ts`.

To add a section type: write `sections/<type>.ts` with a `SectionDefinition` (or `defineEntryListSection`) and add it to `sectionDefinitions` in `registry.ts`; then add its renderer (Render module) and its editor (Editor). No `switch` on the section type.

To change the CV shape: add a step `migrations/v<N>-to-v<N+1>.ts` (one change) and a frozen snapshot type of version N+1 (as `migrations/v3-shape.ts`), append it to `migrations/migrations.ts`, increase `CURRENT_SCHEMA_VERSION` in `model/cv.ts`, update `readCV` and the defaults, and test the step. A step must not import from `model/`, `sections/` or `operations/`. Do not change an old step.

### Hints (`src/hints`) and the Hints panel (`src/editor/hints`)

Non-blocking suggestions: a hint blocks no edit and no download, marks no field as an error, and has no score and no severity. `src/hints` is pure and imports `~/cv` only.

- `findHints(cv, { pageCount })` runs the ordered list `hintRules` (`hint-rules.ts`). A `HintRule` is `{ id, check(cv, facts) => Hint[] }`, one module per rule in `rules/`. A `Hint` is `{ id, ruleId, message, target }` with a stable `id`. A `HintTarget` is `document`, `contact-details` (with a field) or `section` (with an optional entry and bullet), with a `label` for the link text. Rules look at visible sections only.
- To add a hint: write `rules/<rule>.ts` and its table test, and add it to `hintRules`. A new kind of target needs an entry in `editor/hints/hint-anchors.ts` (a mapped type: the type check fails until it has one).
- `HintsPanel` (last entry of `form-panels.ts`) shows the list with `useHints()`; the count is in the panel subtitle; the list is not a live region. "Go to …" calls `focusFirstAnchor` (`reveal-and-focus.ts`): it opens each closed `CollapsiblePanel` around the place and focuses the field, by the ids of `shell/anchors.ts`.

### Render module (`src/render`) and Preview (`src/preview`)

- `~/render` is the light API, with no PDF library: `CVRenderer` (`render(cv) → Promise<PdfBytes>`), `cvFileName(cv)`, the text helpers `linkText` and `formatDateRange`, `TemplateCatalog` (`createLazyTemplateCatalog()` loads the registry with a dynamic `import()`), `fontPairs`, `fontFamilies`, `fontFileUrl`, `accentPresets`, and the WCAG contrast functions (`contrastRatio`, `readableShade`, `MIN_TEXT_CONTRAST`).
- `render/browser.ts` and `preview/pdfjs-reader.ts` import the PDF libraries. Load them only with a dynamic `import()`, as `preview/browser-adapters.ts` does. No route may preload a PDF chunk.
- `render-cv.tsx` — selects the template, resolves the theme, puts the pages in a `<Document>` (font ligatures off: a ligature glyph loses a letter in some text readers; `ligatures.test.ts`).
- `template.ts` — the `Template` interface (`id`, `name`, `defaultFontPairId`, `baseTokens`, `Pages`) and `SectionParts` (`SectionTitle`, `EntryHeader`, `Paragraph`, `Detail`, `BulletList`, `InlineList`).
- `sections/` — one renderer per section type (`hasContent`, `Body`) in `sections/registry.tsx`; it maps section data to `SectionParts`, so templates have no switch on the section type. A hidden or empty section is left out with its title.
- `theme/resolve-theme.ts` — the one place where style options and paper size change tokens (density scale, page size, accent colour, fonts). Templates read `Theme` only.
- `format/` — look-independent text: dates, links, `contactItems`.
- `fonts/` — font families (files and OFL licence in `public/fonts/<family>/`), font pairs, and `registerFonts` (the one place that registers fonts and the word-break rule: words up to 24 characters stay whole; a longer word can break anywhere, so no text is cut). Fonts are served by the app, never a CDN.
- Preview: `useCVDocument(cv, renderer, reader)` gives `{ pages, updating, error }` (one render for all readers); debounce, render, open and draw are separate hooks; the previous pages stay until the new ones are drawn; an obsolete drawing is cancelled. `CVThumbnail` and `TemplateThumbnail` render page 1 when near the viewport, through a `createTaskQueue()` / `createSerialRenderer()`. `DownloadPdfButton` gets the renderer and a `save` function from the caller.

To add a template: write `src/render/templates/<id>/` with a `Template` and its base tokens (compose `SectionList` from `sections/section-list.tsx` with your own `SectionParts`; it renders one flat flow and keeps each title and entry heading with the content that follows, so do not wrap a section or an entry in its own `View` or add page-break props), add it to `templates` in `templates/registry.ts`, and run `pnpm landing:previews`. The render tests run for each registered template (reading order of the example CV, links, empty CV, long CV, every entry field); a template with a different reading order adds its own expected order.

To add a section type to the render module: write `sections/<type>.tsx` and add it to `sectionRenderers` (the `SectionRenderers` mapped type fails the type check until you do).

Tests render in Node with `createNodeRenderer()` (`render/testing/`) and read the PDF with pdf.js (`readPdf`). Preview hook tests use fakes of `CVRenderer` and `PdfReader`.

### Storage (`src/storage`)

Saved CVs in IndexedDB behind a small interface. No React.

- `cv-repository.ts` — `CVReader` (`list`, `get`), `CVWriter` (`save`, `delete`), `CVCreator` (`create`: insert only, `'created' | 'exists'`), `CVConditionalWriter` (`saveIfUnchanged(cv, expectedUpdatedAt)`: compare-and-save in one transaction, `'saved' | 'changed' | 'missing'`; an unreadable record is never overwritten), and `CVRepository` (all four). Depend on the smallest type you need. `list` gives the most recently updated CV first. `delete` returns the removed CV (save it again to undo). A resolved write is committed.
- `stored-cv.ts` — `readStoredCV` reads each record through `migrateCV`; corrupt, unknown or newer data is left out of `list` and gives null from `get`. Repositories take a `StoredCVContext` (`now()`, `newId`, `locale`).
- `indexeddb/` — the only IndexedDB code: `openCVDatabase(factory, { deadline })` (database `craftcv`, store `cvs`) and `IndexedDBCVRepository`. To change the schema, append a step to `UPGRADES`. A stuck open rejects with `CVDatabaseTimeoutError`.
- `in-memory-cv-repository.ts` — for tests and code that needs no browser.
- `legacy-cv-move.ts` — `moveLegacyCV` moves the old `localStorage` CV (`craftcv:state`) with `create`, with an id from a fingerprint of the old text (never saved twice, also from two tabs). It removes the old key only after the new CV is read back. Safe on each start; never throws.
- `persistent-storage.ts` — `requestPersistentStorage(manager)`; never throws.
- `browser-storage.ts` — the edge, the only code that uses `indexedDB`, `localStorage` and `navigator`: `startBrowserStorage()` opens the repository and runs the legacy move; `requestBrowserPersistentStorage()` is a separate step (Firefox can show a prompt), called only after the user created or opened a CV. Browser only, never in a loader or server code.
- Tests: `testing/cv-repository-contract.ts` runs against both implementations (IndexedDB through `fake-indexeddb`). A new implementation must pass it.

### App edge (`src/app`) and shared UI (`src/ui`)

- `app-services.tsx` — the services any route can use, split by need, each with its hook: `StorageServices` (repository, legacy move result), `DocumentServices` (renderer, reader), `DownloadServices` (`savePdf`), `SessionServices` (clock, `newId`, locale, `changes`, `pageLifecycle`, `saveTracker`), `TemplateServices` (catalog), `PersistenceServices` (`requestPersistentStorage`, through `useRequestPersistentStorage()`, which only `EditorSession` calls).
- `browser-services.ts` — the only place that builds the browser implementations: `openBrowserStorage()` (one start per page load), the change feed (`BroadcastChannel` `craftcv:cv-saved`), the page lifecycle, the save tracker, one persistent-storage request per page load.
- `BrowserServicesBoundary.tsx` — starts the services after mount (never on the server) and provides them with `AppFeedback` (the announcer and `RemovalHost`). Any route that works with saved CVs mounts it; `quiet` shows nothing while it opens.
- `removal-host.ts` — the one component that handles each delete (`Removal` from `src/ui/removal/`). To change what a delete does (for example an "Undo" message), write a provider component and set it here.
- `analytics.tsx` — the `Analytics` interface: `pageView(page)` and `event(name)` take only names from the fixed lists `analyticsPages` and `analyticsEvents`, no other data, so no call can send CV content. `PageView` counts a route view; the Editor counts `pdf-exported`, the start screen route `cv-created`. `browser-analytics.ts` is the no-op until the owner confirms a cookieless tool (issue #18); to count a new event, append its name to `analyticsEvents`.
- `src/ui/` — the shared look (`styles.ts`: text contrast at least 4.5:1, field borders and focus outlines at least 3:1, 36 px icon buttons), `StatusMessage` (a full-page `main` for loading, not found and errors), `useAsync`, the screen reader announcer (`announcer.tsx`), and `removal/` (the `Removal` shape `{ noun, index, restore() }` and its reporter context).

### Editor (`src/editor`)

The one screen where the user edits a CV next to its Preview. It uses `~/cv` for all changes, the storage interfaces, `~/preview` and `~/render` through their entry points, and the services of `~/app`. No browser global for lifecycle or persistence.

- `state/` — `ports.ts` (`Clock`, `CVChangeFeed`, `PageLifecycle`, `SaveTracker`); `editor-store.ts` (`createEditorStore`: the current CV and the save status `saved | pending | saving | failed | conflict`; `edit(change)` applies one `(cv, newId) => cv` operation and returns `createdIds`; autosave a short time after the last change with `saveIfUnchanged`, one save at a time, published on the change feed; a session with no unsaved changes reloads when another session saves; otherwise it goes to `conflict` and the user chooses `keep-mine` or `use-saved`: nothing is overwritten without that choice); `editor-store-context.tsx` (`useCVSelector`, `useEditCV`, `useSaveStatus`, `useFlushSave`, `useResolveConflict`); `use-editor-session.ts` (one store per opened CV; flushes on page hide and on close; `OpenCV` waits for `saveTracker.settled(cvId)` before it loads).
- `document/rendered-document.tsx` — renders the CV one time per session; `useRenderedDocument()` for the Preview, `usePageCount()` for hints.
- `session/` — `chooseStartCV`, `legacyNotice`, `StartCV`, `OpenCV`, `EditorSession` (it asks for persistent storage).
- `shell/` — `EditorScreen` (the `main` landmark; side by side on a wide screen, where the Preview column is a focusable scroll region; Edit / Preview tabs on a small screen), the save status (failed and conflict are alerts), the download button, `form-panels.ts` (the parts of the form, top to bottom), `anchors.ts` (element ids for links from hints), `back-link.tsx` (the route gives the "Your CVs" link).
- `actions/` — hooks that wrap the `~/cv` operations; each delete returns a `Removal` (`removal/remove-item.ts`).
- `reorder/use-reorderable-list.ts` — the one list behaviour (drag with a handle, move buttons, focus after add, move and delete, the "moved to position X of N" message, the report of each delete). `ItemControls.tsx` has the buttons. A new list uses the hook; do not copy list behaviour into a component.
- `fields/` — reusable fields: `TextField`, `MonthYearField`, `DateRangeField` (with "present"), `rich-text/RichTextField` (bold, italic, links; browser editing commands only in `format-commands.ts`; link URLs checked with `isSafeLinkUrl`), `BulletListEditor`.
- `ui/CollapsiblePanel.tsx` — the disclosure panel of sections and entries; on a narrow screen its actions wrap to their own line so titles are never cut.
- `sections/` — one editor per section type in `sections/registry.ts`. Shared parts: `shared/EntryList` (entries in collapsible panels), `shared/EntryTextFields` (paragraph and bullets), `shared/entry-title.ts`. Entry editors other than Experience use their own add label ("Add education"). `skills/` (skill groups are entries; skills are a nested reorderable list; `NewSkillField` adds on Enter, comma or paste), `languages/` (level select, CEFR option), `custom/` (section title field). `controls/` has one component per section control in `section-panel-actions.ts` (show / hide, rename with reset to the default title, move, delete). `add/AddSectionPanel` offers the types of the `~/cv` registry; only `custom` can be added more than one time and asks for a title.
- `design/` — `DesignPanel`: `TemplateGallery` (a radio group of `TemplateThumbnail`s made from the user's CV, or the example CV while the CV is empty), `AccentColorPicker` (presets, custom colour, contrast warning), `FontPairPicker`, `DensityPicker`, `PaperSizePicker`.

To add the editor of a section type: write `src/editor/sections/<type>/<type>-editor.tsx` that exports `defineSectionEditor('<type>', Component)` (the component gets `{ section }`, composes the fields, and changes the CV with `useEditCV()` or the hooks in `actions/`), and add it to `sectionEditors` in `sections/registry.ts`. Do not edit the shell or add a `switch`. A type with no editor is still listed, rendered and kept (`SectionWithoutEditor`).

### CV list (`src/cv-list`)

The CV list and the start screen. It depends on the storage interfaces and the app services, never on `src/editor`. Routes give the links (`CVLinkComponent`, `ScreenLinkComponent`).

- `cv-list-commands.ts` — pure async changes on the smallest repository interface: `storeNewCV`, `renameStoredCV` (compare-and-save on `updatedAt`), `duplicateStoredCV`, `deleteStoredCV`.
- `use-cv-list.ts` — the list in repository order; it reads again on each change-feed notice, so changes in other tabs show. `use-cv-list-actions.ts` binds the commands, publishes each change, announces, and reports each delete with `useReportRemoval()`.
- `CVListScreen`, `CVCard`, `RenameCVForm` (Enter saves, Escape cancels), `EmptyCVList`. Focus after duplicate goes to the copy, after delete to the next CV (else the previous, else the empty-list action).
- `start/` — the start screen; `start-choices.ts` is the list of choices (Blank CV, Example CV). To add one, write a component and append it.
- `ReturningUserRedirect` — calls `onReturning` when the user has saved CVs (used by the landing page).

### Other notes

- The CV pages always render on white; they are not dark-mode aware. The app UI around them uses `dark:` classes (Tailwind's media-query dark mode).
- Accessibility target: WCAG 2.2 AA. Use the shared styles of `src/ui/styles.ts` (they hold the measured contrast), real labels, a visible focus, 24 px or larger targets, the announcer for status, and a non-drag alternative for each drag action.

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
