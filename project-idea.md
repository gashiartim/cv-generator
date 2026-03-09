# 📄 CraftCV — Free AI-Powered CV Generator

## Project Overview

**CraftCV** is a free, fully client-side CV builder web app built with TanStack Start. Users fill out a structured multi-step form with their professional information, choose from multiple beautiful templates, see a live preview as they type, and export their CV as a PDF — all without needing an account or sending data to a server.

No sign-up. No paywalls. No data stored on a backend. Just a fast, elegant CV builder that works.

---

## Tech Stack

| Layer           | Technology                                  |
| --------------- | ------------------------------------------- |
| Framework       | TanStack Start (SSR + routing)              |
| Form Management | TanStack Form                               |
| Global State    | TanStack Store (+ localStorage persistence) |
| Styling         | Tailwind CSS + shadcn/ui                    |
| PDF Export      | @react-pdf/renderer (client-side)           |
| Language        | TypeScript                                  |

---

## Core Features

- **Multi-step builder** — Guided form split into 5 clear steps with a progress bar
- **Live preview pane** — CV updates in real time as the user types (right-side panel)
- **3 CV templates** — Modern (two-column sidebar), Classic (single-column serif), Minimal (clean whitespace)
- **Template switcher** — User can swap templates at any time, including on the preview page
- **PDF export** — One-click download of the final CV as a PDF
- **Persistent state** — CV data is saved to localStorage so users don't lose progress on refresh
- **Fully stateless** — No backend database, no user accounts required

---

## Routes & Pages

```
/                     Landing page — hero, CTA, feature highlights
/builder              Redirects to /builder/personal
/builder/personal     Step 1 — Personal information
/builder/summary      Step 2 — Professional summary
/builder/experience   Step 3 — Work experience
/builder/education    Step 4 — Education
/builder/skills       Step 5 — Skills
/preview              Full CV preview + template switcher + PDF download
```

---

## CV Data Shape

```ts
type CVState = {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
  };
  summary: string;
  experience: Array<{
    id: string;
    company: string;
    role: string;
    startDate: string;
    endDate: string; // or "Present"
    bullets: string[];
  }>;
  education: Array<{
    id: string;
    school: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
  }>;
  skills: string[];
  selectedTemplate: "modern" | "classic" | "minimal";
};
```

---

## Templates

### Modern

- Two-column layout
- Colored sidebar with personal info + skills
- Clean sans-serif font
- Accent color highlight for section headings

### Classic

- Single-column, full-width layout
- Traditional serif font (e.g. Georgia)
- Horizontal rules between sections
- Professional, ATS-friendly structure

### Minimal

- Single-column layout
- Lots of whitespace, very clean
- Monochrome color scheme
- Modern sans-serif, subtle typography hierarchy

---

## File Structure

```
src/
  routes/
    index.tsx                  ← Landing page
    builder/
      index.tsx                ← Redirect to /builder/personal
      personal.tsx             ← Step 1
      summary.tsx              ← Step 2
      experience.tsx           ← Step 3
      education.tsx            ← Step 4
      skills.tsx               ← Step 5
    preview.tsx                ← Preview + export page
  store/
    cv.store.ts                ← TanStack Store + localStorage sync
  components/
    templates/
      Modern.tsx               ← Modern CV template (react-pdf)
      Classic.tsx              ← Classic CV template (react-pdf)
      Minimal.tsx              ← Minimal CV template (react-pdf)
    builder/
      StepNav.tsx              ← Step progress bar + navigation
      PreviewPane.tsx          ← Live mini-preview panel
      FieldArray.tsx           ← Reusable repeatable field group (experience, education)
    ui/                        ← shadcn/ui components
```

---

## User Case Scenarios

---

### 🧑‍🎓 Scenario 1 — Recent Graduate Building First CV

**Actor:** Lena, 22, just finished her Computer Science degree  
**Goal:** Create a professional CV quickly to apply for junior dev roles

**Flow:**

1. Lena lands on the homepage, clicks **"Build My CV Free"**
2. She's taken to `/builder/personal` and fills in her name, email, phone, and LinkedIn
3. She moves to `/builder/summary` and writes a short paragraph about herself
4. On `/builder/experience`, she adds one internship with 3 bullet points describing her work
5. On `/builder/education`, she adds her university degree
6. On `/builder/skills`, she adds tags: React, TypeScript, Python, Git
7. She clicks **"Preview CV"** and is taken to `/preview`
8. She sees the **Modern** template by default, switches to **Minimal** — prefers it
9. She clicks **"Download PDF"** and gets a clean, formatted CV instantly
10. She refreshes the page later — her data is still there thanks to localStorage

**Key requirements touched:** Multi-step form, live preview, template switching, PDF export, persistence

---

### 💼 Scenario 2 — Mid-Career Professional Updating Their CV

**Actor:** Marcus, 35, senior marketing manager switching industries  
**Goal:** Update an old CV with his last 3 jobs and download it for a job application

**Flow:**

1. Marcus visits the site on mobile, clicks **"Get Started"**
2. He fills in personal info, skips the website field (optional)
3. On the summary step, he writes a 3-sentence professional summary
4. On experience, he adds 3 jobs — each with a company, role, date range, and 4 bullet points
5. He accidentally navigates away — comes back and finds his data still intact (localStorage)
6. He finishes education and skills steps
7. On the preview page, he tries **Classic** template — likes the traditional look for his industry
8. He downloads the PDF and sends it directly to the recruiter

**Key requirements touched:** Optional fields, multiple experience entries, localStorage persistence across navigation, template selection

---

### 🎨 Scenario 3 — Freelancer Comparing Templates

**Actor:** Sofia, 28, freelance UX designer  
**Goal:** Create a visually appealing CV and pick the best-looking template

**Flow:**

1. Sofia fills out all 5 steps quickly (she knows her info by heart)
2. She goes to `/preview` and sees the live rendered CV
3. She clicks through all 3 templates — **Modern**, **Classic**, **Minimal**
4. She settles on **Modern** for its two-column layout and color sidebar
5. She downloads the PDF, opens it, confirms the formatting is pixel-perfect
6. She comes back the next day to update her skills — data is still in localStorage

**Key requirements touched:** Template switcher on preview page, PDF fidelity, persistence

---

### 📱 Scenario 4 — Mobile User on the Go

**Actor:** James, 30, applying for jobs during his commute  
**Goal:** Fill out the CV builder on his phone and download it later on desktop

**Flow:**

1. James opens the site on his phone — UI is fully responsive
2. He fills in personal info and summary — saves automatically to localStorage
3. He doesn't finish — closes the browser
4. That evening on his MacBook, he opens the same browser — data is gone (different device/browser)
5. He re-enters his data on desktop, finishes all steps, downloads the PDF

**Key requirements touched:** Mobile-responsive UI, localStorage scope (per-browser limitation — worth documenting as a known constraint)

---

### 🔁 Scenario 5 — User Iterating and Editing

**Actor:** Priya, 26, applying for multiple roles with slightly different CVs  
**Goal:** Edit her CV multiple times without losing data

**Flow:**

1. Priya has already built her CV previously — visits the site, data loads from localStorage
2. She navigates directly to `/builder/experience` to update her latest job
3. She edits bullet points, adds a new role, removes an old one
4. She goes back to `/builder/summary` and rewrites her summary for a different role type
5. She previews, switches template, downloads a new PDF
6. She repeats this process for 3 different job applications over 2 days

**Key requirements touched:** Editable state, step navigation (non-linear), localStorage persistence across sessions, re-downloadable PDF

---

## Known Constraints & Limitations

- **localStorage is browser + device specific** — data does not sync across devices
- **No account system** — clearing browser data will erase the CV
- **PDF rendering** — @react-pdf/renderer renders client-side; very complex layouts may have minor differences from the web preview
- **No file import** — users cannot upload an existing CV to pre-populate the form (future feature)

---

## Future Features (Out of Scope for v1)

- AI-powered section enhancement (Anthropic API)
- User accounts + cloud CV storage
- Import from LinkedIn
- More templates (5+)
- Custom accent color picker
- Multi-language support
- CV scoring / ATS checker
