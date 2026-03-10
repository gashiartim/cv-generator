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
    height: '100%',
  },
  modernMain: {
    width: '68%',
    padding: 12,
    gap: 10,
    height: '100%',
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

export function CVPdfDocument({ state }: CVPdfDocumentProps) {
  const pageStyle = {
    ...styles.page,
    ...(state.selectedTemplate === 'classic' ? styles.pageClassic : null),
    ...(state.selectedTemplate === 'minimal' ? styles.pageMinimal : null),
  }

  const layout =
    state.selectedTemplate === 'classic'
      ? <ClassicLayout state={state} />
      : state.selectedTemplate === 'minimal'
        ? <MinimalLayout state={state} />
        : <ModernLayout state={state} />

  return (
    <Document>
      <Page size="A4" style={pageStyle}>
        {layout}
      </Page>
    </Document>
  )
}
