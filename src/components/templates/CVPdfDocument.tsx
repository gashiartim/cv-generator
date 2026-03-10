import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer'
import type { CVState } from '~/store/cv.types'

const styles = StyleSheet.create({
  page: {
    padding: 28,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#0f172a',
  },
  pageClassic: {
    fontFamily: 'Times-Roman',
  },
  pageMinimal: {
    backgroundColor: '#f8fafc',
  },
  row: {
    flexDirection: 'row',
    flex: 1,
  },
  modernSidebar: {
    width: '32%',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    padding: 12,
    gap: 6,
    minHeight: '100%',
  },
  modernMain: {
    width: '68%',
    padding: 12,
    gap: 10,
    minHeight: '100%',
  },
  name: {
    fontSize: 16,
    fontWeight: 700,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  entryTitle: {
    fontSize: 10,
    fontWeight: 700,
  },
  muted: {
    color: '#475569',
    fontSize: 9,
  },
  divider: {
    marginTop: 8,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#d6d3d1',
  },
  section: {
    gap: 4,
  },
  bullet: {
    marginLeft: 8,
    marginBottom: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#94a3b8',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 8,
  },
  executiveSidebar: {
    width: '33%',
    backgroundColor: '#1a2d4e',
    color: '#f8fafc',
    padding: 14,
    minHeight: '100%',
  },
  executiveMain: {
    width: '67%',
    padding: 14,
    gap: 10,
    minHeight: '100%',
  },
  executiveName: {
    fontSize: 17,
    fontWeight: 700,
  },
  executiveAccentText: {
    marginTop: 2,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#c9a84c',
  },
  executiveDivider: {
    marginTop: 8,
    marginBottom: 8,
    width: 48,
    borderBottomWidth: 2,
    borderBottomColor: '#c9a84c',
  },
  executiveSectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#c9a84c',
    marginBottom: 4,
  },
  executiveMuted: {
    color: '#cbd5e1',
    fontSize: 9,
  },
  technicalHeader: {
    borderBottomWidth: 4,
    borderBottomColor: '#14b8a6',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  technicalName: {
    fontSize: 17,
    fontWeight: 700,
  },
  technicalTitle: {
    marginTop: 2,
    color: '#5eead4',
    fontSize: 9,
  },
  technicalContactRow: {
    marginTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  technicalContactText: {
    fontSize: 8,
    color: '#cbd5e1',
  },
  technicalBody: {
    flexDirection: 'row',
    flex: 1,
  },
  technicalSidebar: {
    width: '34%',
    backgroundColor: '#f8fafc',
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
    padding: 12,
    gap: 8,
    minHeight: '100%',
  },
  technicalMain: {
    width: '66%',
    padding: 12,
    gap: 10,
    minHeight: '100%',
  },
  technicalSectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#0d9488',
    marginBottom: 4,
  },
  technicalCategory: {
    marginBottom: 4,
  },
  technicalCategoryLabel: {
    fontSize: 8,
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  technicalTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  technicalTag: {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    fontSize: 8,
  },
  technicalTimelineItem: {
    borderLeftWidth: 2,
    borderLeftColor: '#99f6e4',
    paddingLeft: 8,
    gap: 2,
  },
  creativeHeader: {
    backgroundColor: '#f97316',
    color: '#fff7ed',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  creativeName: {
    fontSize: 18,
    fontWeight: 700,
  },
  creativeTitle: {
    marginTop: 2,
    fontSize: 10,
    color: '#ffedd5',
  },
  creativeContactRow: {
    marginTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  creativeBody: {
    flexDirection: 'row',
    flex: 1,
  },
  creativeSidebar: {
    width: '35%',
    backgroundColor: '#fff7ed',
    borderRightWidth: 1,
    borderRightColor: '#fed7aa',
    padding: 12,
    gap: 10,
    minHeight: '100%',
  },
  creativeMain: {
    width: '65%',
    padding: 12,
    gap: 10,
    minHeight: '100%',
  },
  creativeSectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#ea580c',
    marginBottom: 4,
  },
  creativeTag: {
    backgroundColor: '#fed7aa',
    color: '#9a3412',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 2,
    fontSize: 8,
  },
  creativeTimelineItem: {
    borderLeftWidth: 3,
    borderLeftColor: '#fdba74',
    paddingLeft: 8,
    gap: 2,
  },
  academicHeader: {
    borderBottomWidth: 2,
    borderBottomColor: '#0f172a',
    paddingBottom: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  academicName: {
    fontSize: 18,
    fontWeight: 700,
  },
  academicTitle: {
    marginTop: 2,
    fontSize: 10,
    fontStyle: 'italic',
    color: '#334155',
  },
  academicSection: {
    marginTop: 8,
    gap: 4,
  },
  academicSectionTitle: {
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
    paddingBottom: 2,
    fontSize: 9,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
})

function formatRange(startDate: string, endDate?: string, isCurrent?: boolean) {
  const start = startDate.trim() || 'Start'
  if (isCurrent) {
    return `${start} - Present`
  }

  const end = endDate?.trim() || 'End'
  return `${start} - ${end}`
}

type CVPdfDocumentProps = {
  state: CVState
}

function renderExperience(state: CVState) {
  return state.experience.map((item) => (
    <View key={item.id} style={{ gap: 2 }}>
      <View style={styles.entryHeader}>
        <View>
          <Text style={styles.entryTitle}>{item.role || 'Role'}</Text>
          <Text style={styles.muted}>{item.company || 'Company'}</Text>
        </View>
        <Text style={styles.muted}>{formatRange(item.startDate, item.endDate, item.isCurrent)}</Text>
      </View>
      {(item.bullets.filter((bullet) => bullet.trim()).length
        ? item.bullets.filter((bullet) => bullet.trim())
        : ['Add achievement bullet']
      ).map((bullet, index) => (
        <Text key={`${item.id}-${index}`} style={styles.bullet}>
          • {bullet}
        </Text>
      ))}
    </View>
  ))
}

function renderEducation(state: CVState) {
  return state.education.map((item) => (
    <View key={item.id} style={styles.entryHeader}>
      <View>
        <Text style={styles.entryTitle}>{item.degree || 'Degree'}</Text>
        <Text style={styles.muted}>
          {item.school || 'School'}
          {item.field ? ` - ${item.field}` : ''}
        </Text>
      </View>
      <Text style={styles.muted}>{formatRange(item.startDate, item.endDate)}</Text>
    </View>
  ))
}

function renderCertifications(state: CVState) {
  return state.certifications.map((cert) => (
    <View key={cert.id} style={{ marginBottom: 3 }}>
      <Text style={styles.entryTitle}>{cert.name}</Text>
      <Text style={styles.muted}>{cert.issuer} - {cert.date}</Text>
    </View>
  ))
}

function renderPublications(state: CVState) {
  return state.publications.map((pub) => (
    <Text key={pub.id} style={{ marginLeft: 8, marginBottom: 2 }}>
      {pub.title}. {pub.journal}. {pub.authors ? `${pub.authors}. ` : ''}{pub.date}
      {pub.doi ? ` DOI: ${pub.doi}` : ''}
    </Text>
  ))
}

function getSkillGroups(state: CVState) {
  return state.skills.reduce<Record<string, string[]>>((groups, skill) => {
    if (!groups[skill.category]) groups[skill.category] = []
    groups[skill.category].push(skill.name)
    return groups
  }, {})
}

function ModernLayout({ state }: CVPdfDocumentProps) {
  return (
    <View style={styles.row}>
      <View style={styles.modernSidebar}>
        <Text style={styles.name}>{state.personal.name || 'Your Name'}</Text>
        <Text>{state.personal.location || 'City, Country'}</Text>
        <Text>{state.personal.email || 'email@example.com'}</Text>
        <Text>{state.personal.phone || '+123 456 7890'}</Text>
        {state.personal.linkedin ? <Text>{state.personal.linkedin}</Text> : null}
        {state.personal.website ? <Text>{state.personal.website}</Text> : null}

        <View style={{ marginTop: 10, gap: 4 }}>
          <Text style={styles.sectionTitle}>Skills</Text>
          {state.skills.length
            ? state.skills.map((skill) => <Text key={skill.id}>{skill.name}</Text>)
            : <Text>Skill</Text>}
        </View>
      </View>

      <View style={styles.modernMain}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text>{state.summary || 'Professional summary goes here.'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {renderExperience(state)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Education</Text>
          {renderEducation(state)}
        </View>
      </View>
    </View>
  )
}

function ClassicLayout({ state }: CVPdfDocumentProps) {
  return (
    <View>
      <Text style={styles.name}>{state.personal.name || 'Your Name'}</Text>
      <Text style={styles.muted}>
        {[state.personal.email, state.personal.phone, state.personal.location]
          .filter(Boolean)
          .join(' | ') || 'email@example.com | +123 456 7890 | City, Country'}
      </Text>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Professional Summary</Text>
        <Text>{state.summary || 'Professional summary goes here.'}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience</Text>
        {renderExperience(state)}
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Education</Text>
        {renderEducation(state)}
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skills</Text>
        <Text>{state.skills.map((s) => s.name).join(', ') || 'Skill, Skill, Skill'}</Text>
      </View>
    </View>
  )
}

function MinimalLayout({ state }: CVPdfDocumentProps) {
  return (
    <View>
      <Text style={styles.name}>{state.personal.name || 'Your Name'}</Text>
      <Text style={styles.muted}>
        {[state.personal.location, state.personal.email, state.personal.phone]
          .filter(Boolean)
          .join(' · ') || 'City · email@example.com · +123 456 7890'}
      </Text>

      <View style={{ marginTop: 12, gap: 8 }}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text>{state.summary || 'Professional summary goes here.'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {renderExperience(state)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Education</Text>
          {renderEducation(state)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.chipRow}>
            {(state.skills.length ? state.skills : [{ id: '0', name: 'Skill', category: 'technical' as const }]).map((skill) => (
              <Text key={skill.id} style={styles.chip}>
                {skill.name}
              </Text>
            ))}
          </View>
        </View>
      </View>
    </View>
  )
}

function ExecutiveLayout({ state }: CVPdfDocumentProps) {
  return (
    <View style={styles.row}>
      <View style={styles.executiveSidebar}>
        <Text style={styles.executiveName}>{state.personal.name || 'Your Name'}</Text>
        {state.personal.title ? <Text style={styles.executiveAccentText}>{state.personal.title}</Text> : null}
        <View style={styles.executiveDivider} />

        <View style={{ gap: 2 }}>
          <Text style={styles.executiveMuted}>{state.personal.email || 'email@example.com'}</Text>
          <Text style={styles.executiveMuted}>{state.personal.phone || '+123 456 7890'}</Text>
          <Text style={styles.executiveMuted}>{state.personal.location || 'City, Country'}</Text>
          {state.personal.linkedin ? <Text style={styles.executiveMuted}>{state.personal.linkedin}</Text> : null}
          {state.personal.website ? <Text style={styles.executiveMuted}>{state.personal.website}</Text> : null}
        </View>

        {state.skills.length > 0 ? (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.executiveSectionTitle}>Expertise</Text>
            {state.skills.map((skill) => (
              <Text key={skill.id} style={{ marginBottom: 2 }}>
                {skill.name}
              </Text>
            ))}
          </View>
        ) : null}

        {state.certifications.length > 0 ? (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.executiveSectionTitle}>Credentials</Text>
            {state.certifications.map((cert) => (
              <View key={cert.id} style={{ marginBottom: 3 }}>
                <Text>{cert.name}</Text>
                <Text style={styles.executiveMuted}>{cert.issuer} - {cert.date}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.executiveMain}>
        {state.summary ? (
          <View style={styles.section}>
            <Text style={styles.executiveSectionTitle}>Profile</Text>
            <Text>{state.summary}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.executiveSectionTitle}>Career History</Text>
          {renderExperience(state)}
        </View>

        <View style={styles.section}>
          <Text style={styles.executiveSectionTitle}>Education</Text>
          {renderEducation(state)}
        </View>
      </View>
    </View>
  )
}

function TechnicalLayout({ state }: CVPdfDocumentProps) {
  const skillGroups = getSkillGroups(state)
  const categoryLabels: Record<string, string> = {
    technical: 'Technical',
    tools: 'Tools & Platforms',
    soft: 'Soft Skills',
    languages: 'Languages',
    other: 'Other',
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.technicalHeader}>
        <Text style={styles.technicalName}>{state.personal.name || 'Your Name'}</Text>
        {state.personal.title ? <Text style={styles.technicalTitle}>{state.personal.title}</Text> : null}
        <View style={styles.technicalContactRow}>
          {state.personal.email ? <Text style={styles.technicalContactText}>{state.personal.email}</Text> : null}
          {state.personal.phone ? <Text style={styles.technicalContactText}>{state.personal.phone}</Text> : null}
          {state.personal.location ? <Text style={styles.technicalContactText}>{state.personal.location}</Text> : null}
          {state.personal.linkedin ? <Text style={styles.technicalContactText}>{state.personal.linkedin}</Text> : null}
          {state.personal.website ? <Text style={styles.technicalContactText}>{state.personal.website}</Text> : null}
        </View>
      </View>

      <View style={styles.technicalBody}>
        <View style={styles.technicalSidebar}>
          <View>
            <Text style={styles.technicalSectionTitle}>Skills</Text>
            {Object.keys(skillGroups).length === 0 ? (
              <View style={styles.technicalTagRow}>
                <Text style={styles.technicalTag}>Skill A</Text>
                <Text style={styles.technicalTag}>Skill B</Text>
              </View>
            ) : (
              Object.entries(skillGroups).map(([category, names]) => (
                <View key={category} style={styles.technicalCategory}>
                  <Text style={styles.technicalCategoryLabel}>{categoryLabels[category] ?? category}</Text>
                  <View style={styles.technicalTagRow}>
                    {names.map((name) => (
                      <Text key={name} style={styles.technicalTag}>{name}</Text>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>

          {state.certifications.length > 0 ? (
            <View>
              <Text style={styles.technicalSectionTitle}>Certs</Text>
              {state.certifications.map((cert) => (
                <View key={cert.id} style={{ marginBottom: 4 }}>
                  <Text style={styles.entryTitle}>{cert.name}</Text>
                  <Text style={styles.muted}>{cert.date}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.technicalMain}>
          {state.summary ? (
            <View style={styles.section}>
              <Text style={styles.technicalSectionTitle}>Summary</Text>
              <Text>{state.summary}</Text>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.technicalSectionTitle}>Experience</Text>
            {state.experience.map((item) => (
              <View key={item.id} style={styles.technicalTimelineItem}>
                <View style={styles.entryHeader}>
                  <View>
                    <Text style={styles.entryTitle}>{item.role || 'Role'}</Text>
                    <Text style={styles.muted}>{item.company || 'Company'}</Text>
                  </View>
                  <Text style={styles.muted}>{formatRange(item.startDate, item.endDate, item.isCurrent)}</Text>
                </View>
                {(item.bullets.filter((bullet) => bullet.trim()).length
                  ? item.bullets.filter((bullet) => bullet.trim())
                  : ['Add achievement bullet']
                ).map((bullet, index) => (
                  <Text key={`${item.id}-tech-${index}`} style={styles.bullet}>
                    - {bullet}
                  </Text>
                ))}
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.technicalSectionTitle}>Education</Text>
            {renderEducation(state)}
          </View>
        </View>
      </View>
    </View>
  )
}

function CreativeLayout({ state }: CVPdfDocumentProps) {
  const skills = state.skills.length ? state.skills : [{ id: '0', name: 'Skill', category: 'technical' as const }]

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.creativeHeader}>
        <Text style={styles.creativeName}>{state.personal.name || 'Your Name'}</Text>
        {state.personal.title ? <Text style={styles.creativeTitle}>{state.personal.title}</Text> : null}
        <View style={styles.creativeContactRow}>
          {state.personal.email ? <Text>{state.personal.email}</Text> : null}
          {state.personal.phone ? <Text>{state.personal.phone}</Text> : null}
          {state.personal.location ? <Text>{state.personal.location}</Text> : null}
          {state.personal.linkedin ? <Text>{state.personal.linkedin}</Text> : null}
          {state.personal.website ? <Text>{state.personal.website}</Text> : null}
        </View>
      </View>

      <View style={styles.creativeBody}>
        <View style={styles.creativeSidebar}>
          <View>
            <Text style={styles.creativeSectionTitle}>Skills</Text>
            <View style={styles.technicalTagRow}>
              {skills.map((skill) => (
                <Text key={skill.id} style={styles.creativeTag}>{skill.name}</Text>
              ))}
            </View>
          </View>

          {state.certifications.length > 0 ? (
            <View>
              <Text style={styles.creativeSectionTitle}>Certifications</Text>
              {state.certifications.map((cert) => (
                <Text key={cert.id} style={{ marginBottom: 3 }}>
                  {cert.name} - {cert.date}
                </Text>
              ))}
            </View>
          ) : null}

          <View>
            <Text style={styles.creativeSectionTitle}>Education</Text>
            {state.education.map((item) => (
              <View key={item.id} style={{ marginBottom: 4 }}>
                <Text style={styles.entryTitle}>{item.degree || 'Degree'}</Text>
                <Text style={styles.muted}>{item.school || 'School'}</Text>
                <Text style={styles.muted}>{formatRange(item.startDate, item.endDate)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.creativeMain}>
          {state.summary ? (
            <View style={styles.section}>
              <Text style={styles.creativeSectionTitle}>About Me</Text>
              <Text>{state.summary}</Text>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.creativeSectionTitle}>Experience</Text>
            {state.experience.map((item) => (
              <View key={item.id} style={styles.creativeTimelineItem}>
                <View style={styles.entryHeader}>
                  <View>
                    <Text style={styles.entryTitle}>{item.role || 'Role'}</Text>
                    <Text style={{ ...styles.muted, color: '#ea580c' }}>{item.company || 'Company'}</Text>
                  </View>
                  <Text style={styles.muted}>{formatRange(item.startDate, item.endDate, item.isCurrent)}</Text>
                </View>
                {(item.bullets.filter((bullet) => bullet.trim()).length
                  ? item.bullets.filter((bullet) => bullet.trim())
                  : ['Add achievement bullet']
                ).map((bullet, index) => (
                  <Text key={`${item.id}-creative-${index}`} style={styles.bullet}>
                    - {bullet}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  )
}

function AcademicLayout({ state }: CVPdfDocumentProps) {
  return (
    <View>
      <View style={styles.academicHeader}>
        <Text style={styles.academicName}>{state.personal.name || 'Your Name'}</Text>
        {state.personal.title ? <Text style={styles.academicTitle}>{state.personal.title}</Text> : null}
        <Text style={styles.muted}>
          {[state.personal.email, state.personal.phone, state.personal.location, state.personal.website]
            .filter(Boolean)
            .join(' | ') || 'email@example.com | City, Country'}
        </Text>
      </View>

      {state.summary ? (
        <View style={styles.academicSection}>
          <Text style={styles.academicSectionTitle}>Research Interests / Profile</Text>
          <Text>{state.summary}</Text>
        </View>
      ) : null}

      <View style={styles.academicSection}>
        <Text style={styles.academicSectionTitle}>Experience</Text>
        {state.experience.map((item) => (
          <View key={item.id} style={{ marginBottom: 4 }}>
            <View style={styles.entryHeader}>
              <View>
                <Text style={styles.entryTitle}>{item.role || 'Role'}</Text>
                <Text style={{ ...styles.muted, fontStyle: 'italic' }}>{item.company || 'Institution'}</Text>
              </View>
              <Text style={styles.muted}>{formatRange(item.startDate, item.endDate, item.isCurrent)}</Text>
            </View>
            {(item.bullets.filter((bullet) => bullet.trim()).length
              ? item.bullets.filter((bullet) => bullet.trim())
              : ['Add bullet']
            ).map((bullet, index) => (
              <Text key={`${item.id}-academic-${index}`} style={styles.bullet}>
                - {bullet}
              </Text>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.academicSection}>
        <Text style={styles.academicSectionTitle}>Education</Text>
        {state.education.map((item) => (
          <View key={item.id} style={styles.entryHeader}>
            <View>
              <Text style={styles.entryTitle}>{item.degree || 'Degree'}</Text>
              <Text style={{ ...styles.muted, fontStyle: 'italic' }}>
                {item.school || 'School'}{item.field ? ` - ${item.field}` : ''}
                {item.gpa ? ` - GPA: ${item.gpa}` : ''}
                {item.honors ? ` - ${item.honors}` : ''}
              </Text>
            </View>
            <Text style={styles.muted}>{formatRange(item.startDate, item.endDate)}</Text>
          </View>
        ))}
      </View>

      {state.publications.length > 0 ? (
        <View style={styles.academicSection}>
          <Text style={styles.academicSectionTitle}>Publications</Text>
          {renderPublications(state)}
        </View>
      ) : null}

      {state.skills.length > 0 ? (
        <View style={styles.academicSection}>
          <Text style={styles.academicSectionTitle}>Skills</Text>
          <Text>{state.skills.map((s) => s.name).join(' - ')}</Text>
        </View>
      ) : null}

      {state.certifications.length > 0 ? (
        <View style={styles.academicSection}>
          <Text style={styles.academicSectionTitle}>Certifications</Text>
          {renderCertifications(state)}
        </View>
      ) : null}
    </View>
  )
}

export function CVPdfDocument({ state }: CVPdfDocumentProps) {
  const pageStyle = {
    ...styles.page,
    ...(state.selectedTemplate === 'classic' ||
    state.selectedTemplate === 'executive' ||
    state.selectedTemplate === 'academic'
      ? styles.pageClassic
      : null),
    ...(state.selectedTemplate === 'minimal' ? styles.pageMinimal : null),
  }

  const layout =
    state.selectedTemplate === 'classic'
      ? <ClassicLayout state={state} />
      : state.selectedTemplate === 'minimal'
        ? <MinimalLayout state={state} />
        : state.selectedTemplate === 'executive'
          ? <ExecutiveLayout state={state} />
          : state.selectedTemplate === 'technical'
            ? <TechnicalLayout state={state} />
            : state.selectedTemplate === 'creative'
              ? <CreativeLayout state={state} />
              : state.selectedTemplate === 'academic'
                ? <AcademicLayout state={state} />
                : <ModernLayout state={state} />

  return (
    <Document>
      <Page size="A4" style={pageStyle}>
        {layout}
      </Page>
    </Document>
  )
}
