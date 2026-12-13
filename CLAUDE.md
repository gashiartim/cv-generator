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
- `Dockerfile` builds with `pnpm build` (pnpm 10.33.0 through corepack, the `packageManager` field; optional build args `VITE_UMAMI_SRC` and `VITE_UMAMI_WEBSITE_ID`) and runs `pnpm start` on port 3000.

## Architecture

Import alias: `~/*` → `src/*`. Modules are imported through their `index.ts` (`~/cv`, `~/storage`, `~/render`, `~/preview`, `~/hints`, `~/editor`, `~/cv-list`, `~/backup`, `~/composition`, `~/landing`, `~/session-ports`, `~/photo-port`); `~/app` through `~/app/app-services` (screens) or its files (routes). A `module-boundary.test.ts` in `cv`, `storage`, `render`, `preview`, `hints`, `examples`, `ui`, `components`, `app`, `editor`, `cv-list`, `backup`, `composition`, `session-ports`, `photo-port` and `landing` checks the import rules below on source files (not tests): each one states the allowed list of the table (`importOutside(allowed)` of `src/testing/module-files.ts`), has a self-check that its pattern finds a forbidden import, and keeps its own extra rules (purity, no browser globals, PDF libraries only through dynamic imports). The helper sees every import form: static, `import type`, re-export, side-effect `import 'x'`, dynamic `import('x')` (also in a type), and relative paths resolved to their module (`module-files.test.ts`). If one fails, fix the code, not the test.

Import graph of the source files (module → what it may import):

| Module | Imports |
| --- | --- |
| `cv`, `session-ports`, `photo-port` | nothing outside itself |
| `hints`, `storage`, `render`, `examples`, `landing` | `cv` |
| `ui` | `session-ports` |
| `preview` | `cv`, `render`, `ui` |
| `app` | `cv`, `photo-port`, `preview`, `render`, `session-ports`, `storage`, `ui` |
| `editor` | `app/app-services`, `cv`, `examples`, `hints`, `photo-port`, `preview`, `render`, `session-ports`, `storage`, `ui` |
| `cv-list` | `app/app-services`, `cv`, `examples`, `preview`, `storage`, `ui` |
| `backup` | `app/app-services`, `cv`, `storage`, `ui` (outside `ui/`: `cv`, `storage` only) |
| `composition` | `backup`; types only from `cv-list`, `editor` |
| `components` (site header, route focus, error pages) | `ui` |
| `routes` | `app`, `components`, `composition`, `cv-list`, `editor`, `landing`, `styles` (CSS), `ui`, `utils` |

### Routes (`src/routes`, TanStack file-based routing)

- `/` — the landing page (`~/landing`). The only prerendered route (`vite.config.ts`: `pages: [{ path: '/' }]`, no link crawl). After mount, `BrowserServicesBoundary quiet` + `ReturningUserRedirect` send a user with saved CVs to `/cvs`, but only when `/` is the first app entry of the tab's history (arrived from outside); after a step in the app (the CraftCV link, Back) the landing page stays. This opens the storage but never asks for persistent storage.
- `/cvs` — layout route that mounts `BrowserServicesBoundary`. `/cvs/` is the CV list (with `cvListExtensions`), `/cvs/new` the start screen (with `startChoiceExtensions` as `moreChoices`); both lists come from `~/composition`.
- `/editor` — layout route that mounts `BrowserServicesBoundary`, the back link (`BackLinkProvider`) and the header actions of features (`HeaderActionsProvider` with `editorHeaderActions` of `~/composition`). `/editor/` runs `chooseStartCV` (the CV the legacy move just made, else `/cvs`, else `/cvs/new`; it never makes a CV). `/editor/$cvId` is the Editor for one CV.
- `/builder`, `/builder/*` and `/preview` — old wizard URLs; they redirect to `/editor`.
- The CV list and the Editor render only a loading state on the server: their data is in the browser. `src/routeTree.gen.ts` is generated; do not edit it.
- `__root.tsx` renders `SiteHeader`, the `AnalyticsProvider` and `RouteFocus` (`src/components/RouteFocus.tsx`: after a client-side navigation to another path it moves the focus to the `h1` of the new page with `focusPageHeading` of `route-focus.ts`; it follows a heading that shows late, never takes the focus from an element that the page focused, and stops at the first key or pointer press or after 5 s). The heading (`tabindex="-1"`, not in the Tab order) shows a focus ring only for `:focus-visible` (after a key press), none after a pointer click (`app.css`, `focus-styles.test.ts`). A screen whose title depends on data (the CV name, the not-found message) sets it with `useDocumentTitle(pageTitle(…))` of `src/ui/use-document-title.ts`. Each route sets its `head` with `generateSEO` and `seoPresets` (`src/utils/seo.ts`); JSON-LD is on the landing route only (facts only: no ratings or counts).

### Landing page (`src/landing`)

Static content: it imports only `~/cv` (types), no storage, no app services, no PDF library (`module-boundary.test.ts`). The route gives the start link (`StartLinkComponent`). The template pictures are WebP images of page 1 of the example CV in each registered template, made from the real PDF by `scripts/render-landing-previews.ts` (`pnpm landing:previews`, which writes `public/landing/<id>.webp` and `template-previews.gen.ts`); the text takes the template names from that list. Each sentence must be true of the product as it is. Colours are CSS variables on `.landing` in `app.css` (measured contrast); the typeface is a Latin subset of Source Serif 4 in `public/landing/fonts/`.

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
- Preview: `useCVDocument(cv, renderer, reader)` gives `{ pages, updating, error }` (one render for all readers); debounce, render, open and draw are separate hooks; the previous pages stay until the new ones are drawn; an obsolete drawing is cancelled. `CVThumbnail` and `TemplateThumbnail` are thin wrappers of `preview/PageThumbnail.tsx` (`useInView` + `useFirstPagePicture`): page 1, rendered while near the viewport, one at a time through one `createTaskQueue()` per screen. `DownloadPdfButton` gets the renderer and a `save` function from the caller (`editor/shell/EditorDownloadButton` passes `DownloadServices.savePdf`, which is `downloadPdf` of `src/app/browser-download.ts` in the browser). The Preview has no browser download of its own.

To add a template: write `src/render/templates/<id>/` with a `Template` and its base tokens (compose `SectionList` from `sections/section-list.tsx` with your own `SectionParts`; it renders one flat flow and keeps each title and entry heading with the content that follows, so do not wrap a section or an entry in its own `View` or add page-break props), add it to `templates` in `templates/registry.ts`, and run `pnpm landing:previews`. The render tests run for each registered template (reading order of the example CV, links, empty CV, long CV, every entry field); a template with a different reading order adds its own expected order.

Sidebar (`templates/sidebar/`) has two columns in one row: react-pdf splits both columns at each page end, and a `fixed` shape draws the narrow column's colour on every page. `columns.ts` maps a section type to a column (an unnamed type goes to the main column). The PDF text reads the narrow column first (contact details, Skills, Languages), then the main column. Its text colours are computed from the accent (`colors.ts`, at least 4.5:1). A template with a photo position sets `showsPhoto: true` and draws only a PNG or JPEG photo (react-pdf cannot draw WebP); only Sidebar does now. Other templates do not read the photo (`photo.test.ts`).

To add a section type to the render module: write `sections/<type>.tsx` and add it to `sectionRenderers` (the `SectionRenderers` mapped type fails the type check until you do).

Tests render in Node with `createNodeRenderer()` (`render/testing/`) and read the PDF with pdf.js (`readPdf`). Preview hook tests use fakes of `CVRenderer` and `PdfReader`.

### Storage (`src/storage`)

Saved CVs in IndexedDB behind a small interface. No React.

- `cv-repository.ts` — `CVReader` (`list`, `get`), `CVWriter` (`save`, `delete`), `CVCreator` (`create`: insert only, `'created' | 'exists'`), `CVConditionalWriter` (`saveIfUnchanged(cv, expectedUpdatedAt)`: compare-and-save in one transaction, `'saved' | 'changed' | 'missing'`; an unreadable record is never overwritten; it keeps the later stored backup time, `keepLaterBackupTime` of `~/cv`), `CVRecordIds` (`recordIds()`: the ids of all records, also unreadable ones, so a CV of a newer version is not taken as deleted), and `CVRepository` (all five). Depend on the smallest type you need. `list` gives the most recently updated CV first. `delete` returns the removed CV (save it again to undo). A resolved write is committed.
- `stored-cv.ts` — `readStoredCV` reads each record through `migrateCV`; corrupt, unknown or newer data is left out of `list` and gives null from `get`. Repositories take a `StoredCVContext` (`now()`, `newId`, `locale`).
- `indexeddb/` — the only IndexedDB code: `openCVDatabase(factory, { deadline })` (database `craftcv`, store `cvs`) and `IndexedDBCVRepository`. To change the schema, append a step to `UPGRADES`. A stuck open rejects with `CVDatabaseTimeoutError`.
- `in-memory-cv-repository.ts` — for tests and code that needs no browser.
- `legacy-cv-move.ts` — `moveLegacyCV` moves the old `localStorage` CV (`craftcv:state`) with `create`, with an id from a fingerprint of the old text (never saved twice, also from two tabs). It removes the old key only after the new CV is read back. Safe on each start; never throws.
- `persistent-storage.ts` — `requestPersistentStorage(manager)`; never throws.
- `pending-edit-store.ts` — `createPendingEditStore(storage, context)`: one record per CV and editor session in an injected Web Storage (key `craftcv:pending-edit:<cvId>:<session>`; the unsaved CV, the stored `updatedAt` it starts from, the session, a revision and the write time). It reads through `readStoredCV`, never throws, `write` returns false on a quota or blocked-storage error, a session replaces and removes only its own record (a recovered one only while its revision is unchanged), and `discard(cvId)` removes all records of a deleted CV. `entries()` / `removeEntry(entry)` (`PendingEditEntries`) serve the sweep; `removeEntry` does nothing when the record was written again after `entries` read it. `createMemoryPendingEditStorage()` is the in-memory Web Storage (tests, blocked site data).
- `pending-edit-sweep.ts` — `sweepPendingEdits({ pendingEdits, repository, now })`, run by `startBrowserStorage` on each page load: removes keys not of the current format (the one-key-per-CV format of an earlier build) and records of a CV with no stored record (`recordIds`) older than `PENDING_EDIT_GRACE_MS` (10 minutes: no editor writes ahead for a deleted CV, so such a record is from an ended page; the grace covers a "Keep my version" of a deleted CV whose insert is not committed yet). It reads the records before the CV ids, and keeps the records of an unreadable (newer) CV.
- `browser-storage.ts` — the edge, the only file of `src/storage` that uses browser globals (`indexedDB`, `localStorage`, `navigator.storage`): `startBrowserStorage({ context })` takes the `StoredCVContext` of the app edge (one clock, id factory and locale for all), opens the repository, runs the legacy move, makes the pending-edit store and runs the sweep; one `webStorage()` helper gives `localStorage` or null when site data is blocked (then no legacy source and an in-memory pending-edit store). It returns `BrowserStorage` (`repository`, `legacyMove`, `pendingEdits`). `requestBrowserPersistentStorage()` is a separate step (Firefox can show a prompt), called only after the user created or opened a CV. Browser only, never in a loader or server code.
- Tests: `testing/cv-repository-contract.ts` runs against both implementations (IndexedDB through `fake-indexeddb`). A new implementation must pass it.

### App edge (`src/app`) and shared UI (`src/ui`)

- `app-services.tsx` — the services any route can use, split by need (interface segregation): each consumer calls only the hooks of what it uses. One type and one hook each: `RepositoryServices` (`useRepositoryServices`), `LegacyMoveServices`, `DocumentServices` (renderer, reader), `DownloadServices` (`savePdf`; the hook also gives the renderer), `TemplateServices`, `ClockServices`, `CalendarServices` (`localDate`), `TimerServices`, `IdServices` (`newId`), `LocaleServices`, `ChangeFeedServices` (`changes`), `PageLifecycleServices`, `SaveTrackerServices`, `PendingEditServices`, `PhotoServices`, `BackupServices` (`saveBackupFile`), `PersistenceServices`; `NewCVServices` (clock, `newId`, locale) for the code that makes a new CV. `AppServices` is their intersection; only the edge and `testServices()` build it. The context is in `app-services-context.tsx`. The file also re-exports `useRequestPersistentStorage` (`use-request-persistent-storage.ts`; only `EditorSession` calls it) and `useAnalytics`, so screen modules import the app edge through this one file.
- `browser-services.ts` — puts the browser implementations together (`createBrowserServices`): `openBrowserStorage()` (one `startBrowserStorage` per page load, with the one `StoredCVContext`: system clock, `createId`, `navigator.language`), the timers, the change feed (`BroadcastChannel` `craftcv:cv-saved` for the other tabs), the page lifecycle (`pagehide`, `visibilitychange`, and `beforeunload` for `blockClose`), the save tracker, one persistent-storage request per page load. The other browser files of the edge: `browser-download.ts` (`downloadBlob`, the one object-URL download; `downloadPdf` and `downloadBackupFile` use it), `browser-photo-codec.ts`, `browser-analytics.ts` and `browser-umami-script.ts`. Outside `src/app`, only `src/storage/browser-storage.ts` and the PDF adapters touch browser APIs for services.
- `src/session-ports/` — a neutral module (no React, no browser global, no import of `~/app`, `~/editor` or `~/ui`): the port types `Clock`, `LocalCalendar` (`localDate(timestamp)`: the user's date, not the UTC date; `createLocalCalendar`), `Timers`, `CVChangeFeed`, `PageLifecycle` (`onHide`, `blockClose`), `SaveTracker`, and the implementations that need no browser (`createLocalChangeFeed`, `createSaveTracker`). `src/photo-port/` is the same for `PhotoCodec` (and its test fake). `src/app` builds on them and `src/editor` uses them, so neither imports the other.
- `BrowserServicesBoundary.tsx` — starts the services after mount (never on the server) and provides them with `AppFeedback` (the announcer and `RemovalHost`). Any route that works with saved CVs mounts it; `quiet` shows nothing while it opens.
- `removal-host.ts` — the one component that handles each delete (`Removal` from `src/ui/removal/`): `UndoRemovalHost` (`UndoRemovals`; it closes the message when the router path changes). `removal.restore()` returns false when the item cannot go back (its section was deleted, or its editor session ended); then the message says "could not be restored".
- `analytics.tsx` — the `Analytics` interface: `pageView(page)` and `event(name)` take only names from the fixed lists `analyticsPages` and `analyticsEvents`, no other data, so no call can send CV content. `PageView` counts a route view; the Editor counts `pdf-exported`, the start screen route `cv-created`, `src/backup/ui` (and the Backup file start choice) `backup-exported` and `backup-imported`. To count a new event, append its name to `analyticsEvents`.
- Analytics implementation: `browser-analytics.ts` (`selectAnalytics`) uses Umami when the build has both `VITE_UMAMI_SRC` and `VITE_UMAMI_WEBSITE_ID` (types in `src/vite-env.d.ts`; Dockerfile `ARG`s), else `noAnalytics` (no script, no request). `umami-analytics.ts` builds the payloads (only `website`, `hostname`, and `url: '/<page>'` or `name`; never the browser URL, title, referrer, screen, language or data), loads the tracker on the first call, keeps calls until it loads, drops them silently when it does not. `browser-umami-script.ts` adds the async script with `data-auto-track="false"` and `data-do-not-track="true"`, and loads nothing when `privacy-signal.ts` finds Do Not Track or Global Privacy Control. The root route sets `<meta name="referrer" content="strict-origin">`. README "Analytics" lists what leaves the browser; keep it and the landing privacy text true when this changes.
- `testing/test-services.ts` — `testServices()`: all services with fakes, for component tests.
- `src/ui/` — the shared look (`styles.ts`: text contrast at least 4.5:1, field borders and focus outlines at least 3:1, 36 px icon buttons), `StatusMessage` (a full-page `main` for loading, not found and errors), `BusyButton` (unavailable while its work runs with `aria-disabled`, not `disabled`, so it keeps the focus), `ChoiceButton` (a large choice card of the start screen, also used by the Backup file choice), `Toolbar` (the ARIA toolbar: one Tab stop, arrows, Home, End) and `roving-focus.ts` (`rovingIndex`, the keys of one-row groups such as tabs and toolbars), `useDocumentTitle` and `pageTitle`, `useAsync`, the screen reader announcer (`announcer.tsx`), and `removal/` (the `Removal` shape `{ noun, index, restore(): boolean | Promise<boolean> }`, its reporter context, and the Undo message).
- Undo (`src/ui/removal/UndoRemovals.tsx`): after each reported delete, `UndoMessage` ("Entry deleted", Undo, Dismiss) shows in a fixed region (landmark "Undo") and "Entry deleted. Undo is available." is announced one time. `undo-controller.ts` has the rules (pure): latest only (a new delete replaces the message), each removal restores one time; `UndoRemovals` sets no time limit (`durationMs: null`, WCAG 2.2.1): the message stays until Dismiss, Escape, the next delete or a route change (a timed mode with pause on hover/focus exists in the controller, unused). Undo: the button, or Ctrl+Z / Command+Z when the focus is not in a text field, also when it is on the body (`undo-shortcut.ts`); Escape in the message closes it. While it shows, `use-keep-focus-clear.ts` keeps the focused element out from under it and adds page bottom padding (WCAG 2.4.11). `useReorderableList` wraps each removal with `afterRestore`, so the focus goes to the item that came back; other deletes (photo, CV) give the focus back to where it was. The delete of an empty item (a list's `isEmpty` predicate, `isBulletEmpty`, `isSkillEmpty`, `isLinkEmpty` of `~/cv`: no content of any kind; a bullet with a link, also with a blank label, is not empty) is not reported (nothing to restore); it is only announced ("Bullet deleted").
- Import rules (source files; tests may import more, for example `src/app` tests render editor screens): see the import graph above. Also: `src/ui` does not import `~/editor` or `~/app`; `src/storage` and `src/render` do not import `~/ui`, `~/editor` or `~/app`; every folder except render, preview and routes uses `~/render` and `~/preview` only through their entry points; `src/app` (with `testing/`) never imports a screen or feature module; `src/editor` uses no global for lifecycle, storage, channels, timers or the clock.
- Composition (`src/composition/index.ts`) — the one place that puts feature modules into the extension points of the screens: `cvListExtensions` (card actions, card notices, page actions), `startChoiceExtensions` (start screen choices after Blank CV and Example CV), `editorHeaderActions` (before the built-in Download PDF). The screens define the extension types and know no feature; a feature fits them by shape and knows no screen. To add a feature control, write it in the feature module and append it here.

### Editor (`src/editor`)

The one screen where the user edits a CV next to its Preview. Routes import it from `~/editor` (`index.ts`: `StartCV`, `OpenCV`, `EditorSession`, `BackLinkProvider`, `HeaderActionsProvider`). It uses `~/cv` for all changes, the storage interfaces, `~/preview` and `~/render` through their entry points, and the services of `~/app/app-services`. No browser global for lifecycle or persistence; no feature module.

- `state/editor-store.ts` — `createEditorStore({ cv, repository, clock, newId, changes, timers })`: the current CV and the save status (`saved`, `pending`, `saving`, `failed`, `conflict`, `unavailable`, `deleted`, `newer-version`). `connect()` starts the session and returns the function that ends it (it can connect again, React StrictMode). `edit(change)` applies one `(cv, newId) => cv` operation and returns `createdIds`. Autosave a short time after the last change (`AUTOSAVE_DELAY_MS`) with `saveIfUnchanged`, one save at a time, published on the change feed. A session with no unsaved changes reloads when another session saves; otherwise it goes to `conflict` and the user chooses (`resolveConflict('keep-mine' | 'use-saved')`): nothing is overwritten without that choice. `use-saved` never writes; when there is no readable stored CV, the status is `unavailable` (no record: deleted) or `newer-version` (a record this app cannot read, `recordIds`). `keep-mine` saves with compare-and-save against the version it just read; a deleted CV is stored again with `create` only (`exists` gives a new conflict). A save that finds no stored CV, or a delete notice (`deleted: true`) while the session has changes, gives `unavailable`; a delete notice with no changes gives `deleted` (autosave stopped; a later change gives `unavailable`, so it can be kept with `keep-mine`; a notice that the CV is stored again, an undo in the CV list, opens it again); a save that finds another version with the same content, and a save notice of another session with the same content as this session's unsaved changes (`hasSameContent` of `~/cv`), is no conflict: that version becomes the base. `keep-mine` over a record of a newer version writes nothing and gives `newer-version` (no way to save here: the status offers the back link, a reload and the Backup file export). A second `resolveConflict` while one runs gets the same result.
- `state/editor-store-context.tsx` — `useCVSelector`, `useEditCV`, `useSaveStatus`, `useFlushSave`, `useResolveConflict`. Components select the part they need.
- `state/use-editor-session.ts` — one store per opened CV; flushes on `pageLifecycle.onHide` and on close (on hide it first writes the unsaved CV ahead to `pendingEdits`, synchronously, because the page can be gone before IndexedDB commits; `state/pending-edit-journal.ts` recovers the most recently written record at the next open with the compare rules of a save: based on the stored version it opens as unsaved changes, a newer stored CV gives the conflict flow, equal content deletes the record; other records stay for the next open; a session's own write-ahead and its save each remove the record it recovered, revision-checked, so no carried record stays to come back as a stale conflict: table test in `pending-edit.test.ts`). No write-ahead while the CV is deleted (`keepsPendingEdit`: not in `deleted`, `unavailable`), and the session's records are removed then; the changes stay in memory while the editor is open, so "Keep my version" works. `session/load-cv.ts` (`OpenCV`) discards the pending edits of a CV id with no stored record. It gives that last save to the `saveTracker`, and calls `pageLifecycle.blockClose` while the status is `failed`, `conflict`, `unavailable` or `newer-version`. `OpenCV` waits for `saveTracker.settled(cvId)` (at most `SETTLE_TIMEOUT_MS`) before it loads.
- `document/rendered-document.tsx` — renders the CV one time per session; `useRenderedDocument()` for the Preview, `usePageCount()` for hints.
- `session/` — `chooseStartCV`, `legacyNotice`, `StartCV`, `OpenCV`, `EditorSession` (it asks for persistent storage; it takes each service with its own hook).
- `shell/` — `EditorScreen` (the `main` landmark; side by side on a wide screen, where the Preview column is a focusable scroll region; Edit / Preview tabs on a small screen), the save status (one focusable container; failed, conflict, unavailable, deleted and newer-version are alerts, and deleted and newer-version show the back link to the CV list; the focus is not moved; after the user acts there, the focus stays in the container and the result is announced), the download button (`EditorDownloadButton`, the built-in main action, always last), `header-actions.tsx` (the extension point: `HeaderActionProps` `{ cv, flush }`, `HeaderAction`, `HeaderActionsProvider`; each action renders in a small host that selects the CV, so the screen does not render again on each change), `form-panels.ts` (the parts of the form, top to bottom), `anchors.ts` (element ids for links from hints), `back-link.tsx` (the route gives the "Your CVs" link).
- `actions/` — hooks that wrap the `~/cv` operations (entries, bullets, skills, contact links, photo, sections); each delete returns a `Removal` (`removal/remove-item.ts`, restore with the `insert*` operations of `~/cv`).
- `contact/PhotoField.tsx` — the optional photo (add, replace, remove, show / hide; hidden by default). `contact/photo/prepare-photo.ts` checks the file and makes a square JPEG of at most 400 px with the injected `PhotoCodec` (`usePhotoServices()`). `TemplatePhotoNote` says when the selected template does not show a photo (`showsPhoto` of the catalog).
- `reorder/use-reorderable-list.ts` — the one list behaviour (drag with a handle, move buttons, focus after add, move and delete, the "moved to position X of N" message, the report of each delete; an optional `isEmpty(item)` predicate of the caller: such a delete is announced, not reported for undo). `ItemControls.tsx` has the buttons. A new list uses the hook; do not copy list behaviour into a component.
- `fields/` — reusable fields: `TextField`, `MonthYearField`, `DateRangeField` (with "present"), `rich-text/RichTextField` (bold, italic, links; browser editing commands only in `format-commands.ts`; link URLs checked with `isSafeLinkUrl`), `BulletListEditor`.
- `ui/CollapsiblePanel.tsx` — the disclosure panel of sections and entries; on a narrow screen its actions wrap to their own line so titles are never cut.
- `sections/` — one editor per section type in `sections/registry.ts`. Shared parts: `shared/EntryList` (entries in collapsible panels), `shared/EntryTextFields` (paragraph and bullets), `shared/entry-title.ts`. Entry editors other than Experience use their own add label ("Add education"). `skills/` (skill groups are entries; skills are a nested reorderable list; `NewSkillField` adds on Enter, comma or paste), `languages/` (level select, CEFR option), `custom/` (section title field). `controls/` has one component per section control in `section-panel-actions.ts` (show / hide, rename with reset to the default title, move, delete). `add/AddSectionPanel` offers the types of the `~/cv` registry; only `custom` can be added more than one time and asks for a title.
- `design/` — `DesignPanel`: `TemplateGallery` (a radio group of `TemplateThumbnail`s made from the user's CV, or the example CV while the CV has no text, `gallery-cv.ts`; one at a time through one `createTaskQueue()`), `AccentColorPicker` (presets, custom colour, contrast warning with a darker shade), `FontPairPicker` (samples in the pair's own fonts; option cards share `choice-styles.ts`, where the checked card has a thicker edge, not only a colour), `DensityPicker`, `PaperSizePicker`. The template list comes from `useTemplateServices()`.

To add the editor of a section type: write `src/editor/sections/<type>/<type>-editor.tsx` that exports `defineSectionEditor('<type>', Component)` (the component gets `{ section }`, composes the fields, and changes the CV with `useEditCV()` or the hooks in `actions/`), and add it to `sectionEditors` in `sections/registry.ts`. Do not edit the shell or add a `switch`. A type with no editor is still listed, rendered and kept (`SectionWithoutEditor`).

### CV list (`src/cv-list`)

The CV list and the start screen. Import from `~/cv-list`. It depends on the storage interfaces, `~/preview` and the app services, never on `src/editor`, `~/landing` or a feature module. Routes give the links (`CVLinkComponent`, `ScreenLinkComponent`) and the feature controls (from `~/composition`).

- `cv-list-commands.ts` — pure async changes on the smallest repository interface: `storeNewCV`, `renameStoredCV` (compare-and-save on `updatedAt`), `duplicateStoredCV`, `deleteStoredCV` (it also discards the pending edits of the CV; an undo restores only the stored CV).
- `use-cv-list.ts` — the list in repository order; it reads again on each change-feed notice, so changes in other tabs show. `use-cv-list-actions.ts` binds the commands, publishes each change, announces, and reports each delete with `useReportRemoval()`.
- `CVListScreen`, `CVCard`, `RenameCVForm` (Enter saves, Escape cancels), `EmptyCVList`. Focus after duplicate goes to the copy, after delete to the next CV (else the previous, else the empty-list action), after Undo of a delete to the restored CV's link.
- `start/` — the start screen. A choice gets `StartChoiceProps`: `create(store)`, where `store: StoreNewCV = (repository: CVCreator) => Promise<CV>` is the choice's own insert-only store step (so an id rule is applied in the same step as the insert), and `disabled`. `start-choices.ts` lists the built-in choices (Blank CV, Example CV, both `storeNewCV`); `StartScreen` adds `moreChoices` of features after them (the Backup file choice).
- `cv-list-extensions.ts` — the extension types: `CVListExtensions` (`cardActions`: icon buttons of each card; `cardNotices`: bottom of each card; `pageActions`: header), `CVCardExtensionProps` (`{ cv }`). `CVListScreen` takes the lists as its `extensions` prop; a feature does not edit `CVCard` or `CVListScreen`.
- `ReturningUserRedirect` — calls `onReturning` when the user has saved CVs (used by the landing page).

### Backup files (`src/backup`)

Glossary: Backup file. The files outside `ui/` are pure (no React, no browser, `module-boundary.test.ts`). The browser download is in the app edge (`BackupServices.saveBackupFile`, `useBackupServices()`); `src/app` does not import `~/backup`. `~/backup` imports no screen: its components declare their props by shape.

- Format: the CV JSON with its `schemaVersion` (one CV per file). `createBackupFile(cv, now, localDate)` sets `lastBackupAt` and the file name `<CV name>-backup-<local date>.json` (`localDate` from `CalendarServices.calendar`; `src/backup` uses no `Date` or `Intl`). `readBackupFile(text, context)` accepts only JSON with a numeric `schemaVersion` and reads it with `migrateCV` (no second reader): `not-a-backup | newer-version | damaged`. `readChosenFile` checks type and size (`MAX_BACKUP_FILE_BYTES`) before it reads.
- An import never replaces a CV (`imported-cv.ts`, one rule: `storeImportedCV`): it stores with `create`; `exists` gives a copy with new ids and the name "<name> (imported)", also when another tab stored the same file a moment before.
- `exportBackup` gives the file, then stores the backup time with `saveIfUnchanged` (it does not change `updatedAt`). `needsBackup(cv)` is the reminder rule.
- UI (`ui/`, put in place by `~/composition`): `ExportBackupAction`, `BackupReminder`, `ImportBackupAction` (several files, `ImportSummary` with three tones from `importSummaryTone`: all imported, some, none; announced) for the CV list; `BackupFileChoice` for the start screen (it passes `storeImportedCV` as its store step); `EditorBackupButton` for the editor header (props `{ cv, flush }`: it flushes the save first, and stores the backup time only when the stored CV has the content on the screen, `hasSameContent`).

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
