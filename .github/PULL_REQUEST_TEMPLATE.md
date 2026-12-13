## What changed

<!-- One or two sentences. -->

## Why

<!-- The problem, or the issue (Closes #...). A large feature needs an issue first. -->

## Checks run

- [ ] `pnpm test`
- [ ] `VITE_SITE_URL=http://localhost:3000 pnpm build` (`pnpm build` stops without `VITE_SITE_URL`)
- [ ] `pnpm exec tsc --noEmit`
- [ ] `pnpm landing:previews` run again and the images committed (only for a template change)

## Checked by hand

<!-- What you did yourself: browser, steps, template, keyboard or screen reader. "Tests pass" is not enough. -->

## Design rules

- [ ] The change follows the SOLID rules and the module-boundary tests pass (see CONTRIBUTING.md).
- [ ] Tests are added or changed with the code.
- [ ] No request holds CV content, and the change needs no server or account.
- [ ] The text uses the terms of GLOSSARY.md, and the UI keeps WCAG 2.2 AA (keyboard, labels, focus, contrast).

## AI use

<!-- Did you use an AI tool? Say which parts. You must understand the change and be able to explain it. -->
