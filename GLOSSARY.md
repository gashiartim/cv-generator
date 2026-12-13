# CraftCV

A free CV builder that runs fully in the browser. A user writes a CV, selects a template, and downloads a PDF, with no account and no paywall.

## Language

**CV**:
One document that describes a person's work history and qualifications, owned and edited by the user. A user can have many CVs; each is a full, independent copy.
_Avoid_: Resume (UI text only), document, profile

**Preview**:
The on-screen view of a CV. It shows exactly what the exported PDF contains.
_Avoid_: Draft view, render

**Contact details**:
The person's name, professional title and ways to reach them. They are always at the top of a CV and are not a section.
_Avoid_: Personal info, header, profile

**Content**:
The Contact details and the Sections of a CV: what the user writes, without the template and the Style options.
_Avoid_: Data, fields, information

**Outline**:
The short list of the Contact details and the Sections of a CV, in CV order, at the top of the Content. Selecting an item moves to that part of the Editor.
_Avoid_: Table of contents, navigator, section menu

**Section**:
A titled part of a CV with a fixed type (Summary, Experience, Education, Skills, Projects, Languages, Certifications, Publications). The user can show, hide, reorder and rename each section.
_Avoid_: Step, block, module

**Custom section**:
A section with no fixed type: a user-given title and a list of entries.
_Avoid_: Other, extra section

**Entry**:
One item in a section, for example one job in Experience or one degree in Education.
_Avoid_: Item, record, row

**Template**:
A layout that turns a CV into pages. A template changes only the look, never the content. Every template is ATS-safe.
_Avoid_: Theme, design, layout

**ATS-safe**:
A property of a template's output: real selectable text, correct reading order, standard section titles, no text in images, no tables for layout.
_Avoid_: ATS-friendly, ATS-optimised

**Style options**:
The small set of look controls that the user can set on a template: accent colour, font pair and density.
_Avoid_: Theme settings, customisation, design editor

**Hint**:
A non-blocking suggestion to improve a CV. Hints never prevent editing or export.
_Avoid_: Validation error, warning, required field

**Editor**:
The one screen where the user edits a CV next to its preview.
_Avoid_: Builder, wizard, form

**Bullet**:
One short statement in an entry, shown as a list item. Its inline format is limited to bold, italic and links.
_Avoid_: Point, highlight, achievement

**Skill group**:
A user-named set of skills in the Skills section, for example "Frontend". Skills have no levels.
_Avoid_: Skill category, skill type

**Language level**:
How well the person knows a language, from a fixed list: Native, Fluent, Advanced, Intermediate, Basic.
_Avoid_: Proficiency, fluency score

**CV list**:
The screen where the user sees and manages all their CVs.
_Avoid_: Dashboard, home, library

**CV name**:
The user-given label that identifies a CV in the CV list, for example "Frontend – Acme". It does not appear in the PDF.
_Avoid_: Title (that is the professional title in the contact details), file name

**Backup file**:
A JSON file that holds one full CV. The user exports it to keep a copy or to move a CV to a different browser, and imports it to restore the CV.
_Avoid_: Export file, save file, dump

**Paper size**:
The page format of a CV: A4 or US Letter. It is a setting of each CV.
_Avoid_: Page format, page type

**Instance**:
One deployed copy of the app with its own site address and settings. The official instance is the copy that the project owner runs under the name CraftCV.
_Avoid_: Deployment, site, installation
