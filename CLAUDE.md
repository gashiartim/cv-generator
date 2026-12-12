# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

CraftCV: a client-side CV builder (TanStack Start, React 19, Tailwind CSS v4). There is no backend and no server database. All CV data stays in the browser (IndexedDB, ADR 0001).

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

- `/` — landing page. After mount it checks the saved CVs (`BrowserServicesBoundary quiet` + `ReturningUserRedirect`): a returning user goes to `/cvs`.
- `/cvs` — layout route (`cvs/route.tsx`) that mounts `BrowserServicesBoundary`. `/cvs/` is the CV list, `/cvs/new` the start screen.
- `/editor` — layout route (`editor/route.tsx`). It mounts `BrowserServicesBoundary` from the app edge (see App edge below).
- `/editor/` — `chooseStartCV`: the CV that the legacy move just made (`/editor/<cvId>`, with the notice), else `/cvs` when the user has CVs, else `/cvs/new`. It never makes a CV.
- `/editor/$cvId` — the editor for one CV.
- `/builder`, `/builder/*` and `/preview` — the old wizard URLs. They redirect to `/editor`.
- `src/routeTree.gen.ts` is generated. Do not edit it.

Import alias: `~/*` → `src/*`.

### CV model (`src/cv`)

The new CV data shape, all changes to it, and the migration chain. Pure TypeScript: no React, no storage, no PDF library, no import from outside `src/cv` (`module-boundary.test.ts` checks this). Import from `~/cv` (`index.ts`) only.

- `model/` — the `CV` type, `createCV`, contact details, dates (year + optional month, `PRESENT`, text for old dates that do not parse), rich text (spans with bold, italic, link), style options, paper size.
- `sections/` — one module per section type, and `registry.ts`. The `Section` union comes from the registry list.
- `operations/` — pure change functions: `(cv, ...) => cv`. They never change their input. A change to the current value returns the same CV (use `patch` in `operations/patch.ts`). They do not set timestamps: the caller that saves calls `touchCV(cv, now)`.
- Entry and content types come from the registry: `EntryOf<'experience'>`, `SectionContentOf<'summary'>`. `updateEntry(cv, sectionId, type, entryId, changes)` changes nothing when the section has a different type.
- `read/` — defensive readers for the current shape only (no legacy parsing). `readCV` never throws, removes unsafe URLs (photo must be an inline PNG/JPEG/WebP data URL; contact links, spans and the entry link URLs of projects, certifications and publications (`readLinkUrl`) are checked with `isSafeLinkUrl`: http, https, mailto or no scheme) and gives a repeated id a new id.
- Ids: `createCV`, `duplicateCV`, `readCV` and `migrateCV` take `newId: IdFactory` in their options. Pass `createId` (it works also when `crypto.randomUUID` does not exist) or a test factory. Operations that make ids take a required `newId` as the second argument, for example `addEntry(cv, newId, sectionId)`. No file in `operations/` may import `createId` (`module-boundary.test.ts` checks this): the caller (the store) binds the factory.
- `migrations/` — the ordered chain of single steps and the runner `migrateCV`. The free-text date parser of the old data is `migrations/legacy-date.ts`. The same runner reads the old `localStorage` data (versions 1 and 2), stored CVs and backup files. It returns `{ ok: true, cv } | { ok: false, reason }` and never throws.

To add a section type: write `sections/<type>.ts` with a `SectionDefinition` (or `defineEntryListSection` for a list of entries), and add it to `sectionDefinitions` in `registry.ts`. Do not add a `switch` on the section type. Templates (render module) must handle the new type.

To change the CV shape: add a step `migrations/v<N>-to-v<N+1>.ts` (one change, `from: N`, `to: N + 1`) and a frozen snapshot type of version N+1 (as `migrations/v3-shape.ts`). Append the step to `migrations/migrations.ts`, increase `CURRENT_SCHEMA_VERSION` in `model/cv.ts`, update `readCV` and the defaults, and add a test for the step. A step must not import from `model/`, `sections/` or `operations/` (`module-boundary.test.ts` checks this). Do not change an old step.

### Hints (`src/hints`) and the Hints panel (`src/editor/hints`)

Non-blocking suggestions (glossary: Hint). A hint blocks no edit and no download, marks no field as an error, and has no score and no severity. `src/hints` is pure: no React, no browser, no storage; it imports `~/cv` only (`module-boundary.test.ts` checks this). Import from `~/hints` (`index.ts`).

- `findHints(cv, { pageCount })` runs the ordered list `hintRules` in `hint-rules.ts` (`runHintRules(rules, cv, facts)` knows no rule). A `HintRule` is `{ id, check(cv, facts) => Hint[] }`; one module per rule in `rules/`. A `Hint` is `{ id, ruleId, message, target }`; `id` is stable (rule id + the id of the entry, bullet or section). A `HintTarget` is `document` (the whole CV, no link), `contact-details` (with a field) or `section` (with an optional entry and bullet), with a `label` for the link text. Rules look at visible sections only.
- To add a hint: write `rules/<rule>.ts` and its table test, and add it to `hintRules`. A new kind of target needs an entry in `editor/hints/hint-anchors.ts` (a mapped type: the type check fails until it has one).
- `editor/hints/HintsPanel.tsx` (last entry of `form-panels.ts`) shows the list with `useHints()` (the CV and `usePageCount()`). The count is in the panel subtitle, so it shows when the panel is closed. The list is not a live region. "Go to …" calls `focusFirstAnchor` (`reveal-and-focus.ts`): it opens each closed `CollapsiblePanel` around the place, then focuses the field. The ids come from `shell/anchors.ts` (`contactFieldAnchor`, `entryAnchor`, `bulletAnchor`, `sectionAnchor`); `TextField` takes an optional `id`, `EntryList` and `BulletListEditor` set the anchor id on their item.

### Render module (`src/render`) and Preview (`src/preview`)

The templates (ADR 0001, 0002). A template is written one time with `@react-pdf/renderer`; the Preview draws the real PDF pages on canvas.

- `~/render` (`index.ts`) is the light API, with no PDF library: `CVRenderer` (`render(cv) → Promise<PdfBytes>`), `PdfBytes`, `cvFileName(cv)`, and the text helpers `linkText` and `formatDateRange` that the editor shows too. It also has what the design panel needs: `TemplateCatalog` (`createLazyTemplateCatalog()` loads the registry with a dynamic `import()` and gives `{ id, name, defaultFontPairId, showsPhoto }` per template), `fontPairs`, `fontFamilies` and `fontFileUrl` (font previews), `accentPresets`, and the WCAG contrast functions in `theme/contrast.ts` (`contrastRatio`, `readableShade`, `MIN_TEXT_CONTRAST`). Other modules import `~/render` and `~/preview` (`preview/index.ts`) only, never their files (`preview/module-boundary.test.ts` checks `src/editor` and `src/app`).
- `render/browser.ts` (`createBrowserRenderer`) and `preview/pdfjs-reader.ts` import the PDF libraries. Load them only with a dynamic `import()`, as `preview/browser-adapters.ts` does (`browserRenderer`, `browserPdfReader`). `preview/module-boundary.test.ts` checks this.
- `render-cv.tsx` — `renderCV(cv, getTemplate)`: selects the template, resolves the theme, puts the template's pages in a `<Document>`. The `<Document>` style turns off font ligatures for all text (a ligature glyph such as "fi" loses a letter in some text readers); `ligatures.test.ts` checks it for each template and font pair.
- `template.ts` — the `Template` interface (`id`, `name`, `defaultFontPairId`, `baseTokens`, `Pages`) and `SectionParts` (the look primitives: `SectionTitle`, `EntryHeader`, `Paragraph`, `Detail`, `BulletList`, `InlineList`).
- `sections/` — one renderer per section type (`hasContent`, `Body`), in `sections/registry.tsx`. A renderer maps section data to `SectionParts`, so templates have no switch on the section type. A section that is hidden or has no content is left out with its title.
- `theme/resolve-theme.ts` — the one place where style options and paper size change tokens: it scales the template's `baseTokens` (`BaseTokens`, the look at normal density) for the density and adds page size, accent colour and fonts (`Theme`). Templates read `Theme` only.
- `format/` — look-independent text: dates, links, `contactItems` (which contact fields show, in which order, with which link). Templates set only the look.
- `fonts/` — font files (`font-families.ts`, files and licence in `public/fonts/<family>/`), font pairs (`font-pairs.ts`), and `registerFonts` (the one place that registers fonts and the word-break rule `wordBreaks`: words up to 24 characters stay whole with no hyphen; a longer word, for example a URL, can break after any character with no hyphen, so no text is cut). Fonts have an open licence and the app serves them; never a CDN.
- `useCVDocument(cv, renderer, reader)` (`use-cv-document.ts`) gives `{ pages, updating, error }`: one render for all readers. `CVPreview` gets that document as a prop and only draws it. Debounce (`use-debounced-value.ts`), rendering (`use-rendered-pdf.ts`), opening (`use-pdf-pages.ts`) and drawing (`PdfPageCanvas.tsx`) are separate. The previous pages stay visible until the new ones are drawn. `PdfPages.rasterizePage` takes an `AbortSignal`; a drawing that is no longer needed is cancelled, and other failures show an alert.
- `DownloadPdfButton` gets the renderer and a `save(bytes, fileName)` function (`downloadPdf` in the browser), passed in at the route.

To add a template: write `src/render/templates/<id>/` with a `Template` object and its base tokens (compose `SectionList` from `sections/section-list.tsx` with your own `SectionParts`; `SectionList` renders titles, entry headings and text as one flat flow and keeps each title and entry heading on the page with the content that follows, so do not wrap a section or an entry in its own `View` and do not add page-break props in a template), and add it to `templates` in `templates/registry.ts`. The render tests (`render-cv.test.ts`) run for each template in the registry: reading order of the example CV, links, empty CV, long CV. A template with a different reading order (for example two columns) adds its own expected order.

Sidebar (`templates/sidebar/`) has two columns in one row: react-pdf splits both columns at each page end, and a `fixed` shape draws the narrow column's colour on every page. `columns.ts` is the data that maps a section type to a column (a type that it does not name goes to the main column). The PDF text reads the narrow column first (contact details, Skills, Languages), then the main column; `render-cv.test.ts` has this order. Its text colours are computed from the accent (`colors.ts`, contrast at least 4.5:1 for any accent). A template with a photo position sets `showsPhoto: true` and draws only a PNG or JPEG photo (react-pdf cannot draw WebP); other templates do not read the photo (`photo.test.ts`).

To add a section type to the render module: write `sections/<type>.tsx` and add it to `sectionRenderers`. The `SectionRenderers` mapped type fails the type check until you do.

Tests render in Node with `createNodeRenderer()` (`render/testing/`) and read the PDF with pdf.js (`readPdf`). The Preview hook and button tests (`preview/preview-hooks.test.tsx`) use fakes of `CVRenderer` and `PdfReader` and a per-file DOM environment (`// @vitest-environment happy-dom`, Testing Library); the default environment stays Node.

### Storage (`src/storage`)

Saved CVs in IndexedDB, behind a small interface. No React. Import from `~/storage` (`index.ts`). `module-boundary.test.ts` checks the rules below.

- `cv-repository.ts` — the interface: `CVReader` (`list`, `get`), `CVWriter` (`save`, `delete`), `CVCreator` (`create`: insert only, returns `'created' | 'exists'`, never replaces a record, also not an unreadable one), `CVConditionalWriter` (`saveIfUnchanged(cv, expectedUpdatedAt)`: compare-and-save in one transaction, returns `'saved' | 'changed' | 'missing'`; an unreadable record counts as `changed` and is never overwritten), and `CVRepository` (all four). Depend on the smallest of these types that you need, not on an implementation. `list` gives the most recently updated CV first (`list-order.ts`). `delete` returns the removed CV: to undo the delete, `save` it again. A resolved write means the change is committed.
- `stored-cv.ts` — `readStoredCV` reads each stored record through `migrateCV`. Corrupt, unknown or newer data is left out of `list` and gives null from `get`; it never throws. The repositories take a `StoredCVContext` (`now()`, `newId`, `locale`).
- `indexeddb/` — the only IndexedDB code: `openCVDatabase(factory, { deadline })` (database `craftcv`, store `cvs`, key `id`) and `IndexedDBCVRepository`. To change the schema, append a step to `UPGRADES`; the version is the number of steps. The injected `deadline` rejects a stuck open with `CVDatabaseTimeoutError`.
- `in-memory-cv-repository.ts` — `InMemoryCVRepository`, for tests and code that needs no browser.
- `legacy-cv-move.ts` — `moveLegacyCV({ source, repository, context })` moves the old `localStorage` CV (`craftcv:state`) into the repository with `create`. The CV id comes from a fingerprint of the old text (`legacyCVId`): the same text is never saved twice (also from two tabs at the same time), and changed text from a tab of the old version becomes a new CV. It removes the old key only after the new CV is read back, and only when the key still holds the moved text. It is safe to run on each start and never throws. `repository` needs only `get` and `create`; `source` is any `Pick<Storage, 'getItem' | 'removeItem'>`.
- `persistent-storage.ts` — `requestPersistentStorage(manager)` asks for persistent storage (ADR 0001). Never throws.
- `browser-storage.ts` — the edge: `startBrowserStorage()` is the only code that uses `indexedDB`, `localStorage` and `navigator`. It opens the repository, moves the old CV and asks for persistent storage. Call it in the browser only (not in a loader or in server code).
- Tests: `testing/cv-repository-contract.ts` is one contract suite that runs against both implementations (IndexedDB through `fake-indexeddb`). A new implementation must pass it.


### App edge (`src/app`) and shared UI (`src/ui`)

- `app-services.tsx` — the services that any route can use, split by need: `StorageServices` (repository, legacy move result), `DocumentServices` (renderer, reader), `DownloadServices` (`savePdf`), `SessionServices` (clock, `calendar`, `timers`, `newId`, locale, `changes`, `pageLifecycle`, `saveTracker`, `pendingEdits`). Use the hook of the part you need (`useStorageServices`, `useDocumentServices`, `useDownloadServices`, `useSessionServices`).
- `browser-services.ts` — the only place that builds the browser implementations: `openBrowserStorage()` (one `startBrowserStorage` per page load), the timers, the change feed (`BroadcastChannel` `craftcv:cv-saved` for the other tabs), the page lifecycle (`pagehide`, `visibilitychange`, and `beforeunload` for `blockClose`), the save tracker, the local calendar, and the pending edits (`createPendingEditStore` of `~/storage` on `localStorage`, in memory when site data is blocked).
- `src/session-ports/` — a neutral module (no React, no browser global, no import of `~/app`, `~/editor` or `~/ui`): the port types `Clock`, `LocalCalendar` (`localDate(timestamp)`: the user's date, not the UTC date), `Timers`, `CVChangeFeed`, `PageLifecycle` (`onHide`, `blockClose`), `SaveTracker`, and the implementations that need no browser (`createLocalChangeFeed`, `createSaveTracker`, `createLocalCalendar(timeZone?)` with `Intl`). `src/app` builds on it and `src/editor` uses it, so neither imports the other for these. Import from `~/session-ports`.
- `BrowserServicesBoundary.tsx` — starts the services after mount (never on the server) and provides them with `AppFeedback` (the announcer and `RemovalHost`). Any route that works with saved CVs mounts it in its component (as `routes/editor/route.tsx` does).
- `removal-host.ts` — the one component that handles each delete (`Removal` from `src/ui/removal/`): `UndoRemovalHost` (`UndoRemovals` with the session timers; it closes the message when the router path changes). `removal.restore()` returns false when the item cannot go back (its section was deleted, or its editor session ended); then the message says "could not be restored".
- `testing/test-services.ts` — `testServices()`: all services with fakes, for component tests.
- `src/ui/` — the shared look (`styles.ts`, landing page tokens, contrast 4.5:1 and 36 px targets), `StatusMessage`, `useAsync`, the screen reader announcer (`announcer.tsx`), and `removal/` (the `Removal` shape `{ noun, index, restore(): boolean | Promise<boolean> }`, its reporter context, and the Undo message).
- Module boundary tests (`src/testing/module-files.ts` helpers): `src/ui` does not import `~/editor` or `~/app`; `src/storage` and `src/render` do not import `~/ui`, `~/editor` or `~/app`; every folder except render, preview and routes uses `~/render` and `~/preview` only through their entry points (imports and re-exports); `src/app` (with `testing/`) imports only `~/app`, `~/cv`, `~/photo-port`, `~/preview`, `~/render`, `~/session-ports`, `~/storage` and `~/ui` (never `~/editor`); `src/photo-port` imports nothing outside itself; `src/editor` imports `~/app` only through `~/app/app-services` and uses no global for lifecycle, storage, channels, timers or the clock.

### Editor (`src/editor`)

The one screen where the user edits a CV next to its Preview. React. It uses `~/cv` for all changes, the storage interfaces of `~/storage`, `~/preview` and `~/render` through their entry points, and the services of `~/app/app-services`. No browser global for lifecycle or persistence: those come from the services.

- `state/editor-store.ts` — `createEditorStore({ cv, repository, clock, newId, changes, timers })`: a TanStack Store with the current CV and the save status (`saved`, `pending`, `saving`, `failed`, `conflict`, `unavailable`). `connect()` starts the session (change feed, edits) and returns the function that ends it; after the end, `edit` changes nothing and nothing is saved. It can connect again (React StrictMode). `edit(change)` applies one `~/cv` operation `(cv, newId) => cv` and returns the ids that the change made (`createdIds`). Autosave: one save a short time after the last change (`AUTOSAVE_DELAY_MS`), only when the CV reference changed, one save at a time. Each save is `saveIfUnchanged` with the `updatedAt` that the session last stored, and publishes `{ cvId, updatedAt }` on the change feed. A session with no unsaved changes loads the CV again when another session saves it; a session with unsaved changes (or a compare-and-save that finds another version) goes to `conflict`: the autosave stops and the user chooses (`resolveConflict('keep-mine' | 'use-saved')`). Nothing is overwritten without that choice. `use-saved` never writes; when the other version cannot be read (deleted, or a newer schema) the status is `unavailable`. `keep-mine` saves with compare-and-save against the version it just read, so it never overwrites a record this app cannot read (`unavailable`); a deleted CV is stored again. `resolveConflict` returns `ConflictResult`.
- `state/editor-store-context.tsx` — the React side: `useCVSelector(selector)`, `useEditCV()`, `useSaveStatus()`, `useFlushSave()`, `useResolveConflict()`. Components select the part they need; they do not get the store.
- `state/use-editor-session.ts` — one store per opened CV; its effect connects the store, flushes when `pageLifecycle.onHide` fires and when the editor closes (on hide it first writes the unsaved CV ahead to `pendingEdits`, synchronously, because the page can end before the async IndexedDB save commits; `state/pending-edit-journal.ts`: the next editor of the CV recovers it with `recoverEdit`, as unsaved changes or as a conflict when the stored CV is newer, and it is removed when the session has no unsaved changes), gives that last save to the `saveTracker`, and calls `pageLifecycle.blockClose` while the status is `failed`, `conflict` or `unavailable` (`hasUnsavedProblem`). `OpenCV` waits for `saveTracker.settled(cvId)` (at most `SETTLE_TIMEOUT_MS`, with the injected timers) before it loads, so a quick reopen loads the last version and a stuck save does not block it.
- `document/rendered-document.tsx` — `RenderedDocumentProvider` renders the CV one time per session (it stays mounted when the Preview tab is hidden); `useRenderedDocument()` for the Preview, `usePageCount()` for other readers (hints).
- `session/` — `chooseStartCV` (see `/editor/` above), `legacyNotice`, `StartCV`, `OpenCV` and `EditorSession`.
- `shell/back-link.tsx` — the route gives the "Your CVs" link (`BackLinkProvider` in `routes/editor/route.tsx`); `EditorScreen` shows it above the CV name.
- `actions/` — hooks that wrap the `~/cv` operations for entries, bullets, contact links and sections. Each delete returns a `Removal` (made with `removal/remove-item.ts`, restore with the `insert*` operations of `~/cv`).
- `reorder/use-reorderable-list.ts` — `useReorderableList({ items, noun, onAdd, onRemove, onMove, focusAfterRemove })`: the one list behaviour (drag with a handle, move buttons, the focus after add, move and delete, the "moved to position X of N" message, and the report of each delete to the removal reporter). It returns `itemProps`, `handleProps`, `moveProps`, `add`, `remove`, `focusRef`, `addButtonRef`, `listRef` (the focus target after the last item is deleted in a list with no add button: put it on the container with `tabIndex={-1}` and an accessible name), `addedId`. `EntryList`, `LinksEditor`, `BulletListEditor` and `SectionList` use it and have only markup. `ItemControls.tsx` has `DragHandle`, `MoveButtons`, `DeleteButton` and `reorderItemClass`. A new list uses the hook; do not copy list behaviour into a component.
- `sections/shared/EntryTextFields` — the optional paragraph and the bullets of an entry (Experience, Education, Projects).
- `contact/PhotoField.tsx` — the optional photo (add, replace, remove, show / hide; hidden by default). `contact/photo/prepare-photo.ts` checks the file and makes a square JPEG of at most 400 px; the image work is the injected `PhotoCodec` (port and test fake in the neutral module `src/photo-port/`, import `~/photo-port`; `usePhotoServices()`, browser implementation `src/app/browser-photo-codec.ts`). `contact/photo/TemplatePhotoNote` says when the selected template does not show a photo (`showsPhoto` of the catalog).
- `fields/` — reusable fields, one job each: `TextField`, `MonthYearField`, `DateRangeField` (with "present"), `rich-text/RichTextField` (bold, italic, links; a toolbar action formats the live selection when the field has the focus; the browser editing commands are only in `format-commands.ts`; link URLs use `isSafeLinkUrl` of `~/cv`, and `link-input.ts` adds the input rule "not empty, no space"), `BulletListEditor`.
- `sections/skills/` — skill groups are entries (`EntryList`); the skills of a group are a nested `useReorderableList` (`SkillList`, actions in `actions/skill-actions.ts`). `NewSkillField` adds skills fast: Enter or a comma adds one, a pasted list (commas, semicolons, line breaks: `skill-names.ts`) adds each, Backspace in the empty field goes to the last skill. `sections/languages/` has the level select and the CEFR section option; `sections/custom/` edits the custom section title (`SectionTitleField`) and its entries.
- `design/` — `DesignPanel` (in `form-panels.ts`): `TemplateGallery` (a radio group; one `TemplateThumbnail` of `~/preview` per template in the catalog, made from the user's CV, or the example CV while the CV has no text, `gallery-cv.ts`; thumbnails render only while visible, one at a time through one `createTaskQueue()`), `AccentColorPicker` (presets, custom colour, contrast warning with a darker shade), `FontPairPicker` (samples in the pair's own fonts), `DensityPicker`, `PaperSizePicker`. The template list comes from `useTemplateServices()`.
- `shell/` — `EditorScreen`, the save status (one focusable container for all states; no live region for the normal text; failed, conflict and unavailable are alerts; after the user acts there, the focus stays in the container, and the result is announced: "Your changes are saved" or "The other version is open. Your changes in this tab were discarded."), the download button, `form-panels.ts` (the parts of the form, top to bottom), and `anchors.ts` (element ids of the contact details and of each section, for links from hints).

To add the editor of a section type: write `src/editor/sections/<type>/<type>-editor.tsx` that exports `defineSectionEditor('<type>', Component)`; the component gets `{ section }` and composes the fields (an entry list uses `sections/shared/EntryList`), and changes the CV with `useEditCV()` or the hooks in `actions/`. Add it to `sectionEditors` in `sections/registry.ts`. Do not edit the shell or add a `switch`. A section type with no editor is still listed, shown in the Preview and kept on save (`SectionWithoutEditor`).

The new entry editors (Education, Projects, Certifications, Publications) use an own add label ("Add education", not "Add entry", so each button has a clear name when several sections show; Experience keeps "Add entry"). Shared parts: `sections/shared/entry-title.ts` (`entryTitleFrom`: the entry header text, or "Entry 2 (no degree yet)") and `sections/shared/EntryTextFields.tsx` (paragraph and bullets; the caller gives `onParagraphChange`). `render/sections/entry-fields.test.ts` checks that each field of these four types shows in the PDF of each template. The PDF shows the DOI link of a publication when there is one, else its link.

How the next issues extend the editor (each one adds files and appends to a registry list; no two issues edit the same component):

- More section editors (#8 Education, Projects, Certifications, Publications are done; #9 Skills, Languages, Custom): one `sections/<type>/<type>-editor.tsx` each, plus one line in `sections/registry.ts`. A nested list (skills in a group) uses `useReorderableList`; new `~/cv` operations go in a new `operations/` file and are appended to `~/cv` `index.ts`.
- Section controls (#10, done): `sections/controls/` has one component per control in `section-panel-actions.ts` (show / hide, inline rename with reset to the default title in `SectionTitleForm`, which covers the header of the `relative` `SectionPanel`; move; delete). `sections/add/AddSectionPanel` (in `form-panels.ts`) offers the types of the `~/cv` registry; `section-add-options.ts` says which type the user can add more than one time and which asks for a title (only `custom`; all other types are one per CV and have the default). An empty title gives the default title (`sections/section-title.ts`). `render/section-order.test.ts` checks the PDF reading order after these changes.
- CV list (#11): done (see CV list).
- Hints (#16): done (see Hints above).
- Undo (#17, done): `src/ui/removal/UndoRemovals.tsx` shows `UndoMessage` ("Entry deleted", Undo, Dismiss) in a fixed region (landmark "Undo") after each reported delete and announces "Entry deleted. Undo is available." one time. `undo-controller.ts` has the rules (pure, injected `Timers`): latest only (a new delete replaces the message; no history), each removal restores one time, 10 s, the time stops while the pointer is over the message or the focus is in it and starts again in full after. Undo: the button, or Ctrl+Z / Command+Z when the focus is not in a text field or the rich text field (`undo-shortcut.ts`); Escape in the message closes it. `useReorderableList` wraps each removal with `afterRestore` (`removal.ts`), so the focus goes to the item that came back; the CV list does the same for a CV (`afterRestore` in `use-cv-list-actions.ts`); the photo delete gives the focus back to where it was before the message.

Tests: `state/editor-store.test.ts` and `state/editor-store-sessions.test.ts` (two tabs, quick reopen; fake timers, `InMemoryCVRepository`), `session/session.test.ts`, `actions/actions.test.tsx`, and component tests with `// @vitest-environment happy-dom` and Testing Library (`fields/*.test.tsx`, `editor.test.tsx`, with `testServices()`).

### CV list (`src/cv-list`)

The CV list and the start screen. Import from `~/cv-list` (`index.ts`). It depends on the storage interfaces and the app services, never on `src/editor`. Routes give the links (`CVLinkComponent`, `ScreenLinkComponent`), so the module does not know the route tree.

- `cv-list-commands.ts` — pure async changes on the smallest repository interface: `storeNewCV` (insert only), `renameStoredCV` (compare-and-save on `updatedAt`: `renamed | unchanged | changed | missing`, never overwrites another tab's change), `duplicateStoredCV` (`duplicateCV`), `deleteStoredCV`.
- `use-cv-list.ts` — the list in repository order (most recently changed first). It reads again on each notice of the change feed (`SessionServices.changes`), so saves and deletes in other tabs show.
- `use-cv-list-actions.ts` — binds the commands to the services, publishes each change on the change feed, announces, and reports each delete with `useReportRemoval()` (`{ noun: 'CV', index, restore }`, `restore` saves the CV again).
- `CVListScreen`, `CVCard`, `RenameCVForm` (Enter saves, Escape cancels), `EmptyCVList` (one action). Focus after duplicate goes to the copy, after delete to the next CV (else the previous, else the empty-list action), after Undo of a delete to the restored CV.
- `start/` — the start screen. `start-choices.ts` is the list of choices (`StartChoiceProps`: `create(cv)`, `disabled`): Blank CV, Example CV, Backup file. To add one, write a component and append it.
- Thumbnails: `CVThumbnail` of `~/preview` (page 1, rendered while near the viewport, one at a time through one `createTaskQueue()` per screen, again only when `updatedAt` changes). `CVThumbnail` and `TemplateThumbnail` are thin wrappers of `preview/PageThumbnail.tsx` (`useInView` + `useFirstPagePicture`).
- `cv-list-extensions.ts` — the extension points: `cvCardActions` (icon buttons of each card), `cvCardNotices` (bottom of each card), `cvListPageActions` (header). A feature appends its component here; it does not edit `CVCard` or `CVListScreen`.

### Backup files (`src/backup`)

Glossary: Backup file. Import from `~/backup` (`index.ts`). The files outside `ui/` are pure (no React, no browser). The browser download is in the app edge (`src/app/browser-backup-file.ts`; it is `BackupServices.saveBackupFile`, hook `useBackupServices()`); `src/app` does not import `~/backup`.

- Format: the file is the CV JSON with its `schemaVersion` (one CV per file, spec #1). `createBackupFile(cv, now, localDate)` sets `lastBackupAt` and the file name `<CV name>-backup-<local date>.json` (`localDate` from `SessionServices.calendar`). `readBackupFile(text, context)` accepts only JSON with a numeric `schemaVersion` and reads it with `migrateCV` (no second reader): `not-a-backup | newer-version | damaged`.
- `readChosenFile` checks type (`.json` or `application/json`) and size (`MAX_BACKUP_FILE_BYTES`) before it reads. `ChosenFile` is the shape of a browser `File`.
- Id rule (`imported-cv.ts`): an import never replaces a CV. It stores with `create`; a taken id gives a copy with new ids and the name "<name> (imported)". An imported CV gets `updatedAt` and `lastBackupAt` = now.
- `exportBackup` gives the file, then stores the backup time with `saveIfUnchanged` (it does not change `updatedAt`). `needsBackup(cv)` is the reminder rule: changes after the last export (a new, unchanged CV needs none).
- UI: `ExportBackupAction`, `BackupReminder` (hide until the next change), `ImportBackupAction` (several files, `ImportSummary` with three tones from `importSummaryTone`: all imported, some, none; announced) in `cv-list-extensions.ts`; `cv-list/start/BackupFileChoice` in `start-choices.ts`; `editor/shell/EditorBackupButton` in `editor/shell/header-actions.ts` (it flushes the save, and stores the backup time only when the stored CV has the content on the screen, `hasSameContent`).

### Other notes

- The CV pages always render on white; they are not dark-mode aware. The app UI around them uses `dark:` classes.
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
