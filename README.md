# CraftCV

CraftCV is a free CV editor that runs fully in your browser. You write a CV next to the real PDF pages, select an ATS-safe template, and download the PDF. There is no account and no paywall. No request contains CV content: your CVs stay in your browser.

<table>
  <tr>
    <td><img src="public/landing/modern.webp" alt="Page 1 of the example CV in the Modern template" width="260"></td>
    <td><img src="public/landing/classic.webp" alt="Page 1 of the example CV in the Classic template" width="260"></td>
    <td><img src="public/landing/sidebar.webp" alt="Page 1 of the example CV in the Sidebar template" width="260"></td>
  </tr>
  <tr>
    <td align="center">Modern</td>
    <td align="center">Classic</td>
    <td align="center">Sidebar</td>
  </tr>
</table>

The pictures show page 1 of the example CV in each template. They are made from the real PDF.

**Try it:** the official instance is at <https://cv.artimgashi.dev>.

An *instance* is one deployed copy of the app with its own site address and settings. This repository is the code; the official instance is the copy that the owner runs.

## Features

- **Many CVs**: a CV list with a thumbnail of each CV; rename, duplicate and delete. A delete shows an Undo message (it stays until you close it, delete something else or go to another page; or Ctrl+Z / Command+Z).
- **One Editor with a true Preview**: contact details and all sections on one screen. The Preview draws the real pages of the PDF (react-pdf + pdf.js), so the download is the same file. Edit and Preview tabs on a phone.
- **Flexible sections**: Summary, Experience, Education, Skills (in named skill groups), Projects, Languages (with CEFR display), Certifications, Publications and custom sections. Show, hide, reorder (drag or move buttons) and rename each section.
- **ATS-safe templates**: Modern, Classic and Sidebar (two columns, with an optional photo). Real selectable text in the correct reading order, standard section titles, no text in images, no tables for layout. A test reads each template's PDF text to prove the reading order.
- **Style options**: accent colour (with a contrast warning), font pair, density, and A4 or US Letter.
- **Hints**: suggestions such as a missing summary or a bullet that is too long. A hint never blocks editing or the download.
- **Backup files**: export a CV as a JSON backup file, import one or more files as new CVs (an import never replaces a CV), or start a new CV from a backup file. A reminder shows on a CV that changed after its last backup file.
- **Autosave**: each change is saved in the browser (IndexedDB). Changes in another tab show, and a conflict asks before anything is overwritten.
- **Accessible**: checked against WCAG 2.2 AA: keyboard for every action, labelled fields, announced changes, dark mode.

## Privacy

CraftCV has no backend for CV data and no accounts ([ADR 0001](docs/adr/0001-no-backend-no-accounts.md)). CVs are stored in the browser's IndexedDB; the PDF is made in the browser; fonts are served by the app itself, never by a CDN. The app asks the browser for persistent storage only after you create or open a CV.

Because the data lives in the browser, the browser can delete it. Export a Backup file now and then; the app reminds you.

The official instance counts page views and four fixed events with a self-hosted Umami server, and never counts CV content. A build of this code has no analytics unless its owner turns it on. See [Analytics](#analytics).

## Run it locally

You need Node 22.12 or newer and pnpm 10.33.0. The `packageManager` field of `package.json` names the pnpm version; corepack installs it for you.

```bash
corepack enable
pnpm install
pnpm dev          # http://localhost:3000
```

`pnpm dev` and `pnpm test` need no settings.

```bash
pnpm dev               # Vite dev server
pnpm test              # all Vitest tests, one time
VITE_SITE_URL=http://localhost:3000 pnpm build   # vite build (prerenders /), then tsc --noEmit
pnpm preview           # preview the production build
pnpm start             # run the built server (dist/server/server.js, static files from dist/client)
pnpm landing:previews  # render the template images of the landing page again (after a template change)
```

`pnpm build` stops without `VITE_SITE_URL`, so the example gives it a local value (see the next section).

## Host your own instance

You can run your own instance of CraftCV. It is a Node server that serves the pages and the static files; it has no database and no other service to run. Put a reverse proxy with HTTPS in front of it.

### Build settings

Vite reads these values at build time and puts them in the client code. Set them when you build, not when you start the server.

| Setting | Needed | Meaning |
| --- | --- | --- |
| `VITE_SITE_URL` | Yes, for every build | The site address of your instance: an absolute `http` or `https` URL of the site root, for example `https://cv.example.com`. No path, query, fragment, user name or password (`https://example.org/app` is rejected). A trailing slash is removed. `pnpm build` stops with a message that names the variable when it is missing or empty, in any mode. `pnpm dev` and `pnpm test` need no value (they use `http://localhost:3000`), but a value that is set and not valid stops the dev server too. It sets the canonical link, `og:url` and the JSON-LD url. |
| `VITE_SITE_AUTHOR_NAME` | No | The author name. Without it, there is no author meta tag and no JSON-LD author. |
| `VITE_SITE_AUTHOR_URL` | No | The author address. It is used only together with the name. It must be an absolute `http` or `https` URL with no user name or password, or the build stops. |
| `VITE_UMAMI_SRC` | No | The script address of your Umami server. |
| `VITE_UMAMI_WEBSITE_ID` | No | The website id of your Umami server. |

`robots.txt` and `sitemap.xml` are generated from `VITE_SITE_URL` at build time. They are not files in `public/`.

Analytics is off unless you set both `VITE_UMAMI_SRC` and `VITE_UMAMI_WEBSITE_ID`. A build with no analytics settings loads no script and makes no analytics request.

### With Docker

```bash
docker build \
  --build-arg VITE_SITE_URL=https://cv.example.com \
  -t craftcv .
docker run --rm -p 3000:3000 craftcv
```

The `Dockerfile` has a build argument for each setting and no default. A Docker build without `--build-arg VITE_SITE_URL=...` fails on purpose. Add `--build-arg` lines for the optional settings, for example `--build-arg VITE_SITE_AUTHOR_NAME=...`. The image uses Node 22 and builds with `pnpm build`. It runs `pnpm start` on port 3000.

### Without Docker

```bash
corepack enable
pnpm install --frozen-lockfile
VITE_SITE_URL=https://cv.example.com pnpm build
pnpm start        # port 3000
```

### Name and branding

The code is MIT. The name "CraftCV" and the official instance are the owner's. If you run a public instance, give it a different name and change the name in the texts, the page metadata and the landing page. See [License and name](#license-and-name).

## Contribute

New templates, section types and hints are the best places to start. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: it has the setup, the checks and the steps for each kind of change. Read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and, for security reports, [SECURITY.md](SECURITY.md).

Use the words of [GLOSSARY.md](GLOSSARY.md) in code and text (CV, Editor, Section, Entry, Template, Hint, Backup file).

### Tech stack

- TanStack Start (SSR, the landing page is prerendered) and TanStack Router, TanStack Store
- React 19, TypeScript (strict), Tailwind CSS v4
- `@react-pdf/renderer` for the PDF (the only template implementation, [ADR 0002](docs/adr/0002-react-pdf-is-the-only-template-implementation.md)), `pdfjs-dist` for the Preview
- IndexedDB for storage
- Vitest, Testing Library, happy-dom, fake-indexeddb, axe-core

### Project structure

```
src/
  routes/      TanStack file routes: landing page, CV list, start screen, editor
  landing/     the landing page (static, no PDF library)
  cv/          the CV model: data shape, pure change operations, migrations (no React)
  storage/     saved CVs in IndexedDB behind a small repository interface
  render/      CV -> PDF: templates, section renderers, theme, fonts
  preview/     the PDF Preview, thumbnails and the download button
  hints/       the hint rules (pure)
  editor/      the Editor screen and its state (autosave, conflicts)
  cv-list/     the CV list and the start screen
  backup/      Backup files: format, import and export (pure), and their UI
  app/         the app edge: browser services (storage, timers, photo, analytics), injected into the UI
  session-ports/, photo-port/  neutral port types shared by the app edge and the editor
  ui/          shared styles, announcer, status message
  composition/ the one place that puts feature controls into the screens
  components/  the site header, route focus and error pages
  utils/       instance settings and SEO
  examples/    the example CV
  styles/      the CSS of the app
  testing/     helpers for the module-boundary tests
```

Extension points (details in [CLAUDE.md](CLAUDE.md) and [CONTRIBUTING.md](CONTRIBUTING.md)):

- **Template**: write `src/render/templates/<id>/`, add it to `templates/registry.ts`, run `pnpm landing:previews`.
- **Section type**: add a `SectionDefinition` in `src/cv/sections/`, a renderer in `src/render/sections/` and an editor in `src/editor/sections/<type>/`, each in its registry.
- **Hint rule**: write `src/hints/rules/<rule>.ts` with a table test and add it to `hintRules`.

## Analytics

Off by default: a build with no settings loads no script and makes no analytics request.

To turn it on, set both values at build time (Vite puts them in the client code), for a self-hosted [Umami](https://umami.is) server:

```bash
VITE_SITE_URL=https://cv.example.com \
VITE_UMAMI_SRC=https://stats.example.com/script.js \
VITE_UMAMI_WEBSITE_ID=<website id> \
pnpm build

# or with Docker
docker build --build-arg VITE_SITE_URL=https://cv.example.com \
  --build-arg VITE_UMAMI_SRC=https://stats.example.com/script.js \
  --build-arg VITE_UMAMI_WEBSITE_ID=<website id> -t craftcv .
```

If one value is missing or empty, analytics stays off.

How it works (`src/app/umami-analytics.ts`, `src/app/browser-umami-script.ts`):

- The tracker script loads after the first render (async), on the first count. A failed load changes nothing and is not tried again.
- It is not loaded when the browser sends Do Not Track or Global Privacy Control. The script also has `data-do-not-track="true"`.
- Automatic tracking is off (`data-auto-track="false"`): no automatic page views, no history hooks, no click tracking. Error and performance reports stay off.
- Each count calls `umami.track(payload)` with an object, which the tracker sends as it is. The JSON body (`POST <server>/api/send`) is `{ "type": "event", "payload": … }` with only:
  - page view: `website` (the website id), `hostname` (the site's own host name), `url` (a fixed page path: `/landing`, `/cv-list`, `/new-cv` or `/editor`, never the browser URL);
  - event: `website`, `hostname`, `name` (`cv-created`, `pdf-exported`, `backup-exported` or `backup-imported`), with no event data.
- Not sent: the browser URL, page title, referrer, screen size, language, event data, or any CV content.
- The request headers are `Content-Type`, `x-umami-website-id`, `x-umami-hostname`, and after the first answer `x-umami-cache` (a token from the server, kept in memory only). The browser also sends its usual headers (user agent, `Origin`, and a `Referer` with the origin only: the page sets `referrer` to `strict-origin`), and the server sees the IP address. No cookies (`credentials: omit`); the tracker reads the `umami.disabled` key of `localStorage` and writes nothing.
- What the Umami server keeps (read in the Umami v3.5.1 source: `src/app/api/send/route.ts`, `src/lib/detect.ts`, `src/lib/collection-session.ts`): from the user agent, the browser, operating system and device type; from the IP address, the country, region and city (GeoLite database or proxy headers); the time. It does not store the IP address or the user agent. The session id is a hash of the website id, IP address, user agent and a salt that changes each month (`SALT_ROTATION` can make it daily or weekly). The landing page says this in plain words (`src/landing/privacy-promise.ts`); keep the two in agreement.

To count a new event, append its name to `analyticsEvents` in `src/app/analytics.tsx`. The type allows only names from that list. A change that adds data to a count, or makes CV content leave the browser, is out of scope ([ADR 0001](docs/adr/0001-no-backend-no-accounts.md)).

## Fonts

The bundled fonts are under the SIL Open Font License 1.1 (licence files next to the fonts):

- Inter (`public/fonts/inter/`; the site UI uses a Latin subset in WOFF2 in `public/landing/fonts/`)
- Source Serif 4 (`public/fonts/source-serif-4/`; the site headings use a Latin subset in WOFF2 in `public/landing/fonts/`)

## License and name

The code is under the MIT licence: see [LICENSE](LICENSE). You can use, change and host it.

The name "CraftCV" and the official instance (<https://cv.artimgashi.dev>) belong to the owner. If you run a public instance of a fork, use a different name for it.
