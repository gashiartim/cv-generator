# CraftCV

A client-side CV builder with a live PDF preview. Edit your CV on one screen, see the real PDF pages next to the form, and download the PDF — no accounts, no backend, no data leaves your browser.

Built this to learn TanStack Start and because most CV builders either paywall the PDF export or require sign-up for basic functionality.

## Features

- **One editor screen** — contact details, Summary and Experience next to a live preview (Edit and Preview tabs on a phone)
- **PDF-true preview** — the preview draws the real PDF pages; the download is the same file
- **Bold, italic and links** in the summary, descriptions and bullets
- **Autosave** — each change is saved in the browser (IndexedDB); no save button
- **Old data kept** — a CV saved by the earlier version moves into the new storage on first start
- **Fully client-side** — no backend, no database, everything runs in the browser

## Tech stack

- TanStack Start (SSR + file-based routing) and TanStack Store
- Tailwind CSS v4
- @react-pdf/renderer for the PDF, pdf.js for the preview
- Vitest and Testing Library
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
  routes/    # TanStack file-based routes (landing page, editor)
  editor/    # The editor UI and its state
  cv/        # The CV model: data shape, changes, migrations
  storage/   # Saved CVs (IndexedDB)
  render/    # CV → PDF (templates)
  preview/   # The PDF preview and download
```

## License

MIT

