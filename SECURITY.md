# Security policy

## Supported version

Only the `main` branch and the official instance (<https://cv.artimgashi.dev>) get security fixes. The project has no version numbers and no release branches. If you run your own instance, update it from `main`.

## How to report

Use GitHub private vulnerability reporting. Open the **Security** tab of the repository and select **Report a vulnerability**, or use this link:

<https://github.com/gashiartim/cv-generator-tanstack-start/security/advisories/new>

Do not open a public issue or a pull request for a security problem. Do not post it anywhere public before a fix exists.

Say what you found, the steps to repeat it, the browser and the effect. Use made-up CV content in your steps. Do not send a real CV.

## What is in scope

CraftCV runs in the browser and keeps all CV data there. The main risk is that CV content leaves the browser, or that a CV file does harm when the app opens it. Examples:

- **Link URLs.** A link in a CV (a bullet, a contact link) is written into the PDF and shown in the Editor. A URL that runs script, or a scheme that the app should remove (only `http`, `https`, `mailto` or no scheme are allowed), and that gets into the PDF or the page.
- **Import of a Backup file.** A crafted JSON file that breaks the app, overwrites a CV, runs script, or gets past the size and format checks.
- **The photo.** A file that is not a PNG, JPEG or WebP image but gets into a CV, or an image that runs script or makes a request.
- **Rich text.** Content that is more than bold, italic and a safe link, and that the Editor, the Preview or the PDF accept.
- **Data leaving the browser.** Any request that holds CV content, a CV name, or a Backup file. The only allowed requests are for the app's own files and, when the instance sets it, the analytics count of a fixed page name or event name. See [Analytics in the README](README.md#analytics).
- **Analytics.** A count that carries more than the fixed names, or a script that loads when Do Not Track or Global Privacy Control is on.
- **Data loss by design.** A way for one tab, a crafted file or a stored record to overwrite or delete a CV with no choice by the user.
- **Dependencies** with a known vulnerability that the app really uses, with the path in the code.

## What is out of scope

- Anything that needs access to the user's own browser profile or device (the CV data is stored there, unencrypted, by design).
- Loss of data because the browser deleted its site data. The app asks for persistent storage and reminds the user to export a Backup file.
- Missing features that need a server, such as accounts or sync ([ADR 0001](docs/adr/0001-no-backend-no-accounts.md)).
- Problems in a fork or in an instance that is not the official one, unless the cause is in this code.
- Reports from automated scanners with no proof that the problem can be used.

## What to expect

- The maintainer reads each report and answers in the report. This is a project with one maintainer, so an answer can take some days.
- If the report is valid, the maintainer makes a fix and merges it to `main`. That deploys the official instance. Then the report is published as an advisory, and you are named in it if you want.
- If the report is not valid or is out of scope, the maintainer says why.
- Please keep the report private until the fix is live.
