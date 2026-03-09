# AGENTS.md

## Purpose
This guide is for coding agents operating in this repository.
It reflects the current repo state and conventions.

## Project Snapshot
- Stack: TanStack Start + React 19 + TypeScript + Vite.
- Routing: TanStack file-based routes in `src/routes/`.
- Data: TanStack Query + `redaxios`.
- Styling: Tailwind CSS v4 (`@tailwindcss/vite`).
- Package manager: pnpm (`pnpm-lock.yaml` is present).
- TypeScript: strict mode is enabled.

## Source Of Truth
- `package.json`: scripts and dependencies.
- `tsconfig.json`: compiler behavior and path alias.
- `vite.config.ts`: vite plugins and dev server settings.
- `src/router.tsx`: router/query integration.
- `src/routes/__root.tsx`: shell and top-level boundaries.
- `src/styles/app.css`: global/base styling.
- `src/routeTree.gen.ts`: generated router tree (do not edit).

## Build, Lint, Test Commands
Use pnpm unless explicitly told otherwise.

### Install
```bash
pnpm install
```

### Dev
```bash
pnpm dev
```

### Build
```bash
pnpm build
```
Current build script:
```bash
vite build && tsc --noEmit
```

### Preview
```bash
pnpm preview
```

### Start Production Server
```bash
pnpm start
```

### Typecheck Only
```bash
pnpm exec tsc --noEmit
```

### Lint
No lint script is currently configured in `package.json`.
Do not assume `pnpm lint` exists.

### Test
No test script or test runner is currently configured in `package.json`.
No project tests are currently present in `src/`, `test/`, or `tests/`.

### Single Test Execution
Single-test execution is not available in the current repo state.
If a test runner is added (example: Vitest), use and document commands like:
```bash
pnpm exec vitest run path/to/file.test.ts
pnpm exec vitest run path/to/file.test.ts -t "test name"
```
Only valid after Vitest is installed/configured.

## Repo-Specific Constraints
- Never manually edit `src/routeTree.gen.ts`.
- Generated TanStack files can be overwritten by tooling.
- `.vscode/settings.json` marks `routeTree.gen.ts` as readonly/excluded.
- `.prettierignore` excludes generated/build artifacts.
- Keep changes scoped to the task; avoid broad refactors unless requested.

## Code Style Guidelines

### Imports
- Order: external packages first, internal modules second.
- Prefer `import type` for type-only imports.
- Use `~/...` alias for `src` imports when clearer than deep relative paths.
- Keep imports minimal and remove unused imports.

### Formatting
- Match existing style: 2-space indentation, single quotes, no semicolons.
- Use trailing commas in multiline objects/arrays/args.
- Keep JSX readable; break long props and objects across lines.
- Prefer clarity over clever one-liners.

### Types
- Respect strict TypeScript settings.
- Avoid `any`; prefer specific types, unions, and generics.
- Keep route params, loader returns, and server function inputs typed.
- Prefer explicit domain types for API data (`User`, `PostType`, etc.).

### Naming
- Components and types: PascalCase.
- Variables/functions: camelCase.
- Query factories: `*QueryOptions` suffix.
- Route files: follow TanStack naming (`$param`, `_pathless`, `.index`, `.route`).
- Route export constant should remain `Route`.

### React / Router / Query Patterns
- Prefetch/ensure route data in route loaders where appropriate.
- Reuse shared query option helpers from `src/utils/*`.
- Use `useSuspenseQuery` where loader-prefetched data is expected.
- Keep route-specific concerns in route files (`loader`, `head`, boundaries).
- Reuse shared fallback components (`DefaultCatchBoundary`, `NotFound`).

### Error Handling
- Throw meaningful errors for failed data requests.
- Use router-native not-found behavior (`notFound()`) when applicable.
- In API handlers, return structured JSON with correct status codes.
- Log useful server-side context with `console.info` / `console.error`.
- Do not silently swallow errors.

### API Route Conventions
- API endpoints are file routes under `src/routes/api/`.
- Keep handlers focused and deterministic.
- Validate/sanitize route params before usage.
- Return minimal payloads; avoid exposing unnecessary upstream fields.

### Styling
- Use Tailwind utility classes for component-level styles.
- Keep global/base style changes in `src/styles/app.css`.
- Preserve existing light/dark behavior unless the task explicitly changes it.

### Comments
- Add comments only when code intent is not obvious.
- Avoid comments that restate the code.
- Keep TODO comments actionable and specific.

## Cursor / Copilot Rules
Checked these locations:
- `.cursor/rules/`
- `.cursorrules`
- `.github/copilot-instructions.md`

Current status: none of these files exist in this repository.
If any are added later, treat them as higher-priority agent instructions.

## Agent Workflow Checklist
Before coding:
1. Read the target area and adjacent route/util/component files.
2. Confirm whether touched files are generated or handwritten.
3. Identify the validation command(s) needed for the task.

After coding:
1. Run `pnpm build` at minimum.
2. Run `pnpm exec tsc --noEmit` if you need focused type verification.
3. Report what changed, why it changed, and how it was validated.
4. If tests are added, report both full test and single-test commands.

## Do Not Assume
- Do not assume lint tooling exists.
- Do not assume test tooling exists.
- Do not assume single-test execution is available yet.
- Do not hand-edit generated route tree files.
- Do not switch away from pnpm without explicit instruction.
