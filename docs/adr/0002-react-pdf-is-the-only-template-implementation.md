# react-pdf is the only template implementation

The preview must show exactly what the exported PDF contains. Each template is thus written one time, with `@react-pdf/renderer`, and the preview draws the real PDF pages on a canvas. We accept a short delay (approximately 0.3 s) between typing and the preview update.

## Considered Options

- **HTML/CSS templates + browser print**: instant preview, but the output changes between browsers and the user must use the print dialog.
- **Server-side headless Chrome**: breaks ADR 0001 (CV data must not leave the browser).
- **Two implementations (HTML preview + PDF export)**: the earlier design. The two drifted apart and doubled the work for each template.
