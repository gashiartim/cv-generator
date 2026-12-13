import {
  createBullet,
  createCV,
  createLink,
  createSection,
  createSkill,
  monthYear,
  PRESENT,
  richTextFromPlain,
  type CV,
  type IdFactory,
  type RichText,
  type SectionContentOf,
  type SectionOf,
  type SectionType,
} from '~/cv'

export type ExampleOptions = {
  /** ISO 8601 timestamp for createdAt and updatedAt. */
  now: string
  newId: IdFactory
}

function withContent<Type extends SectionType>(
  type: Type,
  newId: IdFactory,
  content: SectionContentOf<Type>,
  title?: string,
): SectionOf<Type> {
  return { ...createSection(type, newId, title), content } as SectionOf<Type>
}

function bullets(newId: IdFactory, texts: readonly string[]) {
  return texts.map((text) => createBullet(newId, richTextFromPlain(text)))
}

const SUMMARY: RichText = [
  { text: 'Frontend engineer with ' },
  { text: '8 years', bold: true },
  { text: ' of experience in ' },
  { text: 'accessible', italic: true },
  { text: ' web apps. Maintainer of ' },
  { text: 'an open-source form library', href: 'https://github.com/janedoe/forms' },
  { text: '.' },
]

/** A fixed CV with content in every section type. Templates and tests use it. */
export function createExampleCV({ now, newId }: ExampleOptions): CV {
  const cv = createCV({ now, newId, locale: 'en-GB', name: 'Example CV' })
  return {
    ...cv,
    contactDetails: {
      ...cv.contactDetails,
      name: 'Jane Doe',
      professionalTitle: 'Senior Frontend Engineer',
      email: 'jane.doe@example.com',
      phone: '+44 20 7946 0958',
      location: 'London, UK',
      links: [
        createLink(newId, 'https://www.linkedin.com/in/janedoe', 'LinkedIn'),
        createLink(newId, 'https://github.com/janedoe'),
      ],
    },
    sections: [
      withContent('summary', newId, { text: SUMMARY }),
      withContent('experience', newId, {
        entries: [
          {
            id: newId(),
            role: 'Senior Frontend Engineer',
            company: 'Acme Ltd',
            location: 'London',
            startDate: monthYear(2021, 3),
            endDate: PRESENT,
            paragraph: richTextFromPlain('Lead of the design system team.'),
            bullets: bullets(newId, [
              'Built a component library used by 14 product teams',
              'Cut the bundle size of the checkout by 38%',
            ]),
          },
          {
            id: newId(),
            role: 'Frontend Developer',
            company: 'Globex',
            location: 'Manchester',
            startDate: monthYear(2017, 9),
            endDate: monthYear(2021, 2),
            paragraph: [],
            bullets: bullets(newId, ['Moved the dashboard from AngularJS to React']),
          },
        ],
      }),
      withContent('education', newId, {
        entries: [
          {
            id: newId(),
            degree: 'BSc',
            field: 'Computer Science',
            school: 'University of Leeds',
            location: 'Leeds',
            startDate: monthYear(2013),
            endDate: monthYear(2016),
            grade: 'First-class honours',
            paragraph: [],
            bullets: [],
          },
        ],
      }),
      withContent('skills', newId, {
        entries: [
          { id: newId(), name: 'Frontend', skills: ['TypeScript', 'React', 'CSS'].map((name) => createSkill(newId, name)) },
          { id: newId(), name: 'Testing', skills: ['Vitest', 'Playwright'].map((name) => createSkill(newId, name)) },
        ],
      }),
      withContent('projects', newId, {
        entries: [
          {
            id: newId(),
            name: 'Formwise',
            role: 'Maintainer',
            url: 'github.com/janedoe/formwise',
            startDate: monthYear(2019),
            endDate: PRESENT,
            paragraph: richTextFromPlain('An accessible form library for React.'),
            bullets: [],
          },
        ],
      }),
      withContent('languages', newId, {
        entries: [
          { id: newId(), name: 'English', level: 'native' },
          { id: newId(), name: 'German', level: 'advanced' },
        ],
        showCefr: false,
      }),
      withContent('certifications', newId, {
        entries: [
          {
            id: newId(),
            name: 'Certified Accessibility Specialist',
            issuer: 'IAAP',
            date: monthYear(2022, 6),
            credentialId: 'CPACC-1234',
            url: '',
          },
        ],
      }),
      withContent('publications', newId, {
        entries: [
          {
            id: newId(),
            title: 'Forms that everyone can use',
            authors: 'Jane Doe, John Smith',
            venue: 'Frontend Conf',
            date: monthYear(2023, 5),
            doi: '',
            url: 'https://example.com/forms-talk',
          },
        ],
      }),
      withContent(
        'custom',
        newId,
        {
          entries: [
            {
              id: newId(),
              title: 'Code Club mentor',
              subtitle: 'Local library',
              startDate: monthYear(2018),
              endDate: PRESENT,
              paragraph: [],
              bullets: bullets(newId, ['Teach children aged 9 to 13 to code']),
            },
          ],
        },
        'Volunteering',
      ),
    ],
  }
}
