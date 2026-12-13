# Contributing to CraftCV

Thank you for your interest. CraftCV is a client-side CV editor. This page tells you how to set up, what a pull request needs, and how to add the most common kinds of change.

New templates, section types and hint rules are the best first contributions. Hosting your own instance is described in the [README](README.md#host-your-own-instance).

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems as [SECURITY.md](SECURITY.md) says, not in a public issue. Contributions are under the MIT licence of the project ([LICENSE](LICENSE)).

## Set up

You need Node 22.12 or newer. The package manager is pnpm 10.33.0; corepack installs the version of the `packageManager` field.

```bash
corepack enable
pnpm install
pnpm dev          # http://localhost:3000
```

`pnpm dev` and `pnpm test` need no environment settings. `pnpm build` stops without `VITE_SITE_URL` (see the [README](README.md#build-settings)), so the check below gives it a local value.

## The checks

Run these before you open a pull request. They are the automated checks. There is no lint script.

```bash
pnpm test               # all tests, one time
VITE_SITE_URL=http://localhost:3000 pnpm build   # vite build, then tsc --noEmit
pnpm exec tsc --noEmit  # type check only
```

Run one test file with `pnpm test src/utils/seo.test.ts`. Run tests by name with `pnpm test -t "leaves out"`. Use `pnpm exec vitest` for watch mode.

Tests live next to the code as `*.test.ts(x)`. A DOM test sets `// @vitest-environment happy-dom` in its file and uses Testing Library. Component tests take all services as fakes from `testServices()` (`src/app/testing/test-services.ts`).

## The merge gate: SOLID and module boundaries

A pull request that breaks a SOLID rule or a module-boundary test is not merged. This is strict, with no exceptions. In plain words:

- **One reason to change.** Each module, component, hook and function does one job. UI, state, storage and PDF rendering are in different modules.
- **Add, do not edit.** A new section type, template, hint or style option goes in through a registry or a new module. Do not add a `switch` or an `if` chain on a type in a central place.
- **Substitutable.** Each implementation of an interface (template, storage, migration) works wherever the interface is used, with no special case at the call site.
- **Small interfaces.** Props and interfaces hold only what the consumer uses.
- **Depend on interfaces.** UI and model code do not use IndexedDB, `localStorage` or `@react-pdf/renderer` directly. The implementation is passed in at the edge (`src/app`).

The folders of `src/` may import only some other folders. The table is in [CLAUDE.md](CLAUDE.md#architecture). A `module-boundary.test.ts` in most folders checks it on the source files, and also keeps its own rules (for example: pure modules stay pure, and the PDF libraries load only through dynamic imports). If one fails, fix the code, not the test.

Use the words of [GLOSSARY.md](GLOSSARY.md) in code and UI text: CV, Editor, Section, Entry, Template, Style options, Hint, CV list, Backup file.

## Ways to contribute

[CLAUDE.md](CLAUDE.md) is the source of the architecture text. The steps below are a short form; read the matching part of it before you start.

### Add a template

1. Write `src/render/templates/<id>/` with a `Template` (`id`, `name`, `defaultFontPairId`, `baseTokens`, `Pages`) and its base tokens.
2. Compose `SectionList` from `src/render/sections/section-list.tsx` with your own `SectionParts`. It renders one flat flow and keeps each title and entry heading with the content that follows. Do not wrap a section or an entry in its own `View`, and do not add page-break props.
3. Add the template to `templates` in `src/render/templates/registry.ts`.
4. Run `pnpm landing:previews`. It writes `public/landing/<id>.webp` and `template-previews.gen.ts`. Commit both.
5. Run the tests. The render tests run for each registered template: reading order of the example CV, links, empty CV, long CV and every entry field. A template with a different reading order adds its own expected order.

A template must be ATS-safe: real selectable text, correct reading order, standard section titles, no text in images, no tables for layout. A template changes only the look, never the content. It reads the `Theme` and nothing else. Only a template with a photo position sets `showsPhoto: true`, and it draws only PNG or JPEG.

### Add a section type

1. In `src/cv/`: write `sections/<type>.ts` with a `SectionDefinition` (or `defineEntryListSection`) and add it to `sectionDefinitions` in `sections/registry.ts`. The `Section` union comes from that list.
2. In `src/render/`: write `sections/<type>.tsx` and add it to `sectionRenderers` in `sections/registry.tsx`. The type check fails until you do.
3. In `src/editor/`: write `sections/<type>/<type>-editor.tsx` that exports `defineSectionEditor('<type>', Component)`, and add it to `sectionEditors` in `sections/registry.ts`. Do not edit the shell and do not add a `switch`.
4. Test each part: the model, the renderer (the render tests) and the editor.

Adding a type that changes the stored CV shape needs a migration: see below.

### Add a hint rule

1. Write `src/hints/rules/<rule>.ts`: a `HintRule` is `{ id, check(cv, facts) => Hint[] }`. A `Hint` has a stable `id`, a `ruleId`, a `message` and a `target`. Rules look at visible sections only.
2. Write its table test next to it.
3. Add the rule to `hintRules` in `src/hints/hint-rules.ts`. The order of the list is the order of the hints.
4. A new kind of target needs an entry in `src/editor/hints/hint-anchors.ts`. The type check fails until it has one.

A hint is a suggestion. It never blocks an edit or a download, marks no field as an error, and has no score and no severity. `src/hints` is pure and imports only `~/cv`.

### Change the CV shape

1. Add a step `src/cv/migrations/v<N>-to-v<N+1>.ts` (one change per step) and a frozen snapshot type of version N+1 (as `v3-shape.ts`).
2. Append the step to `src/cv/migrations/migrations.ts`.
3. Increase `CURRENT_SCHEMA_VERSION` in `src/cv/model/cv.ts`, and update `readCV` and the defaults.
4. Test the step.

A step must not import from `model/`, `sections/` or `operations/`. Do not change an old step. The same runner reads stored CVs, old `localStorage` data and Backup files, so a mistake here can lose user data. Be careful and test with old data.

### Other changes

A fix, a text change, an accessibility fix or a test is welcome without an issue. Look at the issues with the label `good first issue`.

## Scope

CraftCV has no server and no accounts, and it never sends CV content anywhere ([ADR 0001](docs/adr/0001-no-backend-no-accounts.md)). These are out of scope:

- anything that needs a server, an account or a login;
- sync between devices, share links, or any upload of CV content;
- anything that makes a request that holds CV content;
- a second template implementation next to `@react-pdf/renderer` ([ADR 0002](docs/adr/0002-react-pdf-is-the-only-template-implementation.md)).

A large feature needs an issue before a pull request. Open the issue first, and wait for an answer from the maintainer. A pull request with no issue for a large change may be closed.

## Accessibility

The target is WCAG 2.2 AA. Use the shared styles of `src/ui/styles.ts` (they hold the measured contrast). Use real labels, a visible focus, targets of 24 px or more, the announcer for status messages, and a non-drag alternative for each drag action. Every action works with the keyboard.

## Pull requests

- Keep a pull request small and about one thing.
- Add or change tests with the code. A bug fix has a test that fails without the fix.
- `pnpm test`, `pnpm build` (with `VITE_SITE_URL`) and `pnpm exec tsc --noEmit` pass.
- Do not edit `src/routeTree.gen.ts` by hand; it is generated.
- Fill in the pull request template. Say what you checked by hand: which browser, which steps, which template, with the keyboard or a screen reader.
- Only the owner merges. A merge to `main` deploys the official instance, so a pull request waits for review.

### Commit messages

Use a short, lower-case, imperative sentence, like the history of the repository:

```
add a hint for a skills section with no skills
fix the focus after the undo of a deleted entry
```

No prefix, no version number. There is no changelog.

## Pull requests written with AI tools

These are accepted. The rules are the same as for any pull request, and also:

- you understand the change and can explain each part of it;
- the tests pass;
- the description lists what you checked by hand.

A pull request that the author cannot explain is closed. This includes questions about SOLID and the module boundaries.

If you use a coding agent, point it at [CLAUDE.md](CLAUDE.md). It has the architecture, the commands and the rules that the agent must follow.

## Issues

Issues are the only channel (GitHub Discussions is off). Use the issue forms. The maintainer labels each issue: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`, and `good first issue`. Do not paste your real CV in an issue; use made-up text.
