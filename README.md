# CraftCV

A client-side CV builder with live preview and PDF export. Fill out a multi-step form, pick a template, and download your resume — no accounts, no backend, no data leaves your browser.

Built this to learn TanStack Start and because most CV builders either paywall the PDF export or require sign-up for basic functionality.

## Features

- **Multi-step form** — personal info, experience, education, skills, and summary with a progress bar
- **Live preview** — see your CV update in real-time as you type (side panel on desktop)
- **3 templates** — Modern (two-column), Classic (single-column serif), Minimal (clean whitespace)
- **PDF export** — one-click download using @react-pdf/renderer, entirely client-side
- **Persistent state** — your data saves to localStorage so you don't lose progress on refresh
- **Fully stateless** — no backend, no database, everything runs in the browser

## Tech stack

- TanStack Start (SSR + file-based routing)
- TanStack Form + React Query
- Tailwind CSS + shadcn/ui
- @react-pdf/renderer for PDF generation
- TypeScript (strict mode)

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
pnpm build
```

## Project structure

```
src/
  routes/          # TanStack file-based routes
  components/      # UI components (form steps, preview, templates)
  styles/          # Global styles
public/            # Static assets
```

## License

MIT

