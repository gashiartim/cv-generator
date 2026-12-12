/**
 * Examples of old `localStorage` data (key `craftcv:state`), for tests.
 * Version 1: skills are strings, a current job has endDate "Present", no personal.title.
 * Version 2: skills are objects with a category, a current job has isCurrent.
 */
export const legacyV1State = {
  personal: {
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 555 0100',
    location: 'Berlin',
    linkedin: 'https://linkedin.com/in/janedoe',
    website: '',
  },
  summary: 'Frontend engineer.',
  experience: [
    { id: 'x1', company: 'Acme', role: 'Engineer', startDate: 'Mar 2022', endDate: 'Present', bullets: ['Built it', ''] },
  ],
  education: [],
  skills: ['React', 'TypeScript'],
  certifications: [],
  publications: [],
  selectedTemplate: 'minimal',
}

export const legacyV2State = {
  personal: {
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+1 555 0100',
    location: 'Berlin',
    linkedin: 'https://linkedin.com/in/janedoe',
    website: 'https://jane.dev',
    title: 'Senior Frontend Engineer',
  },
  summary: 'Frontend engineer with 8 years of experience.',
  experience: [
    {
      id: 'x1',
      company: 'Acme',
      role: 'Senior Engineer',
      startDate: 'Mar 2022',
      endDate: '',
      isCurrent: true,
      bullets: ['Led the design system', 'Cut load time by 40%'],
    },
    {
      id: 'x2',
      company: 'Initech',
      role: 'Engineer',
      startDate: '2018-07',
      endDate: 'Summer 2021',
      isCurrent: false,
      bullets: [''],
    },
    { id: 'x3', company: '', role: '', startDate: '', endDate: '', isCurrent: false, bullets: [''] },
  ],
  education: [
    {
      id: 'd1',
      school: 'TU Berlin',
      degree: 'BSc',
      field: 'Computer Science',
      startDate: 'Sep 2014',
      endDate: 'Jun 2018',
      gpa: '1.7',
      honors: 'Dean’s list',
    },
    { id: 'd2', school: '', degree: '', field: '', startDate: '', endDate: '', gpa: '', honors: '' },
  ],
  skills: [
    { id: 's1', name: 'React', category: 'technical' },
    { id: 's2', name: 'Mentoring', category: 'soft' },
    { id: 's3', name: 'TypeScript', category: 'technical' },
    { id: 's4', name: 'German', category: 'languages' },
    { id: 's5', name: 'Figma', category: 'tools' },
    { id: 's6', name: 'Chess', category: 'mystery' },
    { id: 's7', name: '  ', category: 'technical' },
  ],
  certifications: [
    { id: 'c1', name: 'AWS Developer', issuer: 'Amazon', date: 'Nov 2023', credentialId: 'ABC-1', url: 'https://aws.example/c' },
  ],
  publications: [
    { id: 'p1', title: 'On Components', journal: 'Front Journal', date: '2024', authors: 'J. Doe', doi: '10.1/abc' },
  ],
  selectedTemplate: 'classic',
}
