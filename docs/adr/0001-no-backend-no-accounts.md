# No backend, no accounts

CraftCV has no server-side data store and no user accounts. All CV data stays in the browser, and the product is fully free with no paywall on export. This is the reason the product exists, so we accept the costs: no sync between devices, no share links, and no feature that sends CV data to a server. JSON export / import is the backup and transfer path.

## Consequences

- The app makes no request that contains CV content. Fonts are served by the app itself, not by a third party.
- Analytics are limited to cookieless page and event counts.
- The browser can delete local data, so the app requests persistent storage and reminds the user to export a backup file.
