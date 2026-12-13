// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { monthYear, PRESENT, richTextFromPlain, type Bullet, type CVDate, type EndDate } from '~/cv'
import { BulletListEditor } from '~/editor/fields/BulletListEditor'
import { DateRangeField } from '~/editor/fields/DateRangeField'
import { MonthYearField } from '~/editor/fields/MonthYearField'
import { RichTextField } from '~/editor/fields/rich-text/RichTextField'
import { TextField } from '~/editor/fields/TextField'
import { RemovalReporterProvider } from '~/ui/removal/removal-reporter'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** A MonthYearField that keeps its value, as the store does. */
function ControlledDate({ initial = null, onChange }: { initial?: CVDate | null; onChange: (date: CVDate | null) => void }) {
  const [value, setValue] = useState<CVDate | null>(initial)
  return (
    <MonthYearField
      label="Start date"
      value={value}
      onChange={(date) => {
        setValue(date)
        onChange(date)
      }}
    />
  )
}

describe('TextField', () => {
  it('has a label and gives each typed value', () => {
    const onChange = vi.fn()
    render(<TextField label="Email" type="email" value="" onChange={onChange} description="For employers" />)
    const input = screen.getByLabelText('Email')
    fireEvent.change(input, { target: { value: 'jane@example.com' } })
    expect(onChange).toHaveBeenCalledWith('jane@example.com')
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('For employers').id)
  })
})

describe('MonthYearField', () => {
  it('gives a date when the year has four digits, with the selected month', () => {
    const onChange = vi.fn()
    render(<ControlledDate onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Month (optional)'), { target: { value: '3' } })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '20' } })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2021' } })
    expect(onChange).toHaveBeenLastCalledWith(monthYear(2021, 3))
  })

  it('accepts a year with no month', () => {
    const onChange = vi.fn()
    render(<ControlledDate onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '2019' } })
    expect(onChange).toHaveBeenLastCalledWith(monthYear(2019, null))
  })

  it('removes the date when the year is cleared or not complete', () => {
    const onChange = vi.fn()
    render(<ControlledDate initial={monthYear(2021, 5)} onChange={onChange} />)
    expect((screen.getByLabelText('Year') as HTMLInputElement).value).toBe('2021')
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '202' } })
    expect(onChange).toHaveBeenLastCalledWith(null)
    expect((screen.getByLabelText('Year') as HTMLInputElement).value).toBe('202')
  })

  it('shows a message about a year that is not complete only after the user leaves the year', () => {
    render(<ControlledDate onChange={vi.fn()} />)
    const year = screen.getByLabelText('Year')
    fireEvent.change(year, { target: { value: '21' } })
    expect(screen.queryByText(/four digits/)).toBeNull()
    fireEvent.blur(year)
    expect(screen.getByText(/four digits/)).toBeTruthy()
    expect(year.getAttribute('aria-invalid')).toBe('true')
  })

  it('keeps only digits in the year', () => {
    const onChange = vi.fn()
    render(<ControlledDate onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Year'), { target: { value: '20a2' } })
    expect((screen.getByLabelText('Year') as HTMLInputElement).value).toBe('202')
  })

  it('shows an old date that was kept as text, and can clear it', () => {
    const onChange = vi.fn()
    render(<ControlledDate initial={{ kind: 'text', text: 'Summer 2019' }} onChange={onChange} />)
    expect(screen.getByText(/Summer 2019/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Clear start date' }))
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('follows a new value from outside', () => {
    const { rerender } = render(<MonthYearField label="Start date" value={monthYear(2020, 1)} onChange={vi.fn()} />)
    rerender(<MonthYearField label="Start date" value={monthYear(2018, 7)} onChange={vi.fn()} />)
    expect((screen.getByLabelText('Year') as HTMLInputElement).value).toBe('2018')
    expect((screen.getByLabelText('Month (optional)') as HTMLSelectElement).value).toBe('7')
  })
})

describe('DateRangeField', () => {
  function Range({ onEnd }: { onEnd: (date: EndDate | null) => void }) {
    const [end, setEnd] = useState<EndDate | null>(monthYear(2023, 4))
    return (
      <DateRangeField
        startDate={null}
        endDate={end}
        onStartDateChange={vi.fn()}
        onEndDateChange={(date) => {
          setEnd(date)
          onEnd(date)
        }}
        presentLabel="I work here now"
      />
    )
  }

  it('sets the end date to present and disables the end date controls', () => {
    const onEnd = vi.fn()
    render(<Range onEnd={onEnd} />)
    fireEvent.click(screen.getByLabelText('I work here now'))
    expect(onEnd).toHaveBeenLastCalledWith(PRESENT)
    const endGroup = screen.getByRole('group', { name: 'End date' }) as HTMLFieldSetElement
    expect(endGroup.disabled).toBe(true)

    fireEvent.click(screen.getByLabelText('I work here now'))
    expect(onEnd).toHaveBeenLastCalledWith(null)
    expect(endGroup.disabled).toBe(false)
  })
})

describe('RichTextField', () => {
  function editable() {
    return screen.getByRole('textbox')
  }

  it('shows the value with its format and has a label', () => {
    render(
      <RichTextField
        label="Summary text"
        value={[{ text: 'Built ' }, { text: 'CraftCV', bold: true }]}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('textbox', { name: 'Summary text' }).innerHTML).toBe('Built <strong>CraftCV</strong>')
    expect(screen.getByRole('toolbar', { name: 'Format Summary text' })).toBeTruthy()
  })

  it('gives the placeholder to screen readers (aria-placeholder), not only as CSS text', () => {
    render(<RichTextField label="Bullet" value={[]} onChange={vi.fn()} placeholder="What did you do?" />)
    expect(editable().getAttribute('aria-placeholder')).toBe('What did you do?')
  })

  it('the format toolbar is one Tab stop; arrow keys, Home and End move between its buttons', () => {
    render(<RichTextField label="Summary text" value={[]} onChange={vi.fn()} />)
    const toolbar = screen.getByRole('toolbar', { name: 'Format Summary text' })
    const [bold, italic, link] = within(toolbar).getAllByRole('button')
    expect([bold, italic, link].map((button) => button!.tabIndex)).toEqual([0, -1, -1])
    bold!.focus()
    fireEvent.keyDown(bold!, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(italic)
    expect([bold, italic, link].map((button) => button!.tabIndex)).toEqual([-1, 0, -1])
    fireEvent.keyDown(italic!, { key: 'End' })
    expect(document.activeElement).toBe(link)
    fireEvent.keyDown(link!, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(bold)
    fireEvent.keyDown(bold!, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(link)
    fireEvent.keyDown(link!, { key: 'Home' })
    expect(document.activeElement).toBe(bold)
  })

  it('reads the edited content back into rich text spans', () => {
    const onChange = vi.fn()
    render(<RichTextField label="Bullet" value={[]} onChange={onChange} />)
    editable().innerHTML = 'Led <b>five</b> <a href="https://acme.com">people</a>'
    fireEvent.input(editable())
    expect(onChange).toHaveBeenCalledWith([
      { text: 'Led ' },
      { text: 'five', bold: true },
      { text: ' ' },
      { text: 'people', href: 'https://acme.com' },
    ])
  })

  it('calls onEnter for Enter in a single-line field, and does not add a line break', () => {
    const onEnter = vi.fn()
    render(<RichTextField label="Bullet" value={richTextFromPlain('One')} onChange={vi.fn()} onEnter={onEnter} />)
    const event = fireEvent.keyDown(editable(), { key: 'Enter' })
    expect(onEnter).toHaveBeenCalledTimes(1)
    expect(event).toBe(false)
  })

  it('calls onBackspaceWhenEmpty only when the field is empty', () => {
    const onBackspace = vi.fn()
    const { rerender } = render(
      <RichTextField label="Bullet" value={richTextFromPlain('a')} onChange={vi.fn()} onBackspaceWhenEmpty={onBackspace} />,
    )
    fireEvent.keyDown(editable(), { key: 'Backspace' })
    expect(onBackspace).not.toHaveBeenCalled()
    rerender(<RichTextField label="Bullet" value={[]} onChange={vi.fn()} onBackspaceWhenEmpty={onBackspace} />)
    fireEvent.keyDown(editable(), { key: 'Backspace' })
    expect(onBackspace).toHaveBeenCalledTimes(1)
  })

  it('opens the link form with Ctrl+K and refuses an unsafe address', () => {
    render(<RichTextField label="Bullet" value={richTextFromPlain('Docs')} onChange={vi.fn()} />)
    fireEvent.keyDown(editable(), { key: 'k', ctrlKey: true })
    const address = screen.getByLabelText('Link address')
    fireEvent.change(address, { target: { value: 'javascript:alert(1)' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save link' }))
    expect(screen.getByRole('alert').textContent).toMatch(/web address/)
    fireEvent.keyDown(address, { key: 'Escape' })
    expect(screen.queryByLabelText('Link address')).toBeNull()
  })
})

describe('BulletListEditor', () => {
  /** The bullet list with its state, as the store keeps it. */
  function Bullets({ initial }: { initial: string[] }) {
    let next = initial.length
    const [bullets, setBullets] = useState<Bullet[]>(
      initial.map((text, index) => ({ id: `b${index + 1}`, text: richTextFromPlain(text) })),
    )
    return (
      <BulletListEditor
        bullets={bullets}
        onAdd={(atIndex) => {
          const id = `new-${++next}`
          setBullets((list) => [...list.slice(0, atIndex), { id, text: [] }, ...list.slice(atIndex)])
          return id
        }}
        onChange={(id, text) => setBullets((list) => list.map((bullet) => (bullet.id === id ? { ...bullet, text } : bullet)))}
        onRemove={(id) => {
          const index = bullets.findIndex((bullet) => bullet.id === id)
          setBullets((list) => list.filter((bullet) => bullet.id !== id))
          return { noun: 'Bullet', index, restore: () => true }
        }}
        onMove={(id, toIndex) =>
          setBullets((list) => {
            const moved = list.find((bullet) => bullet.id === id)!
            const rest = list.filter((bullet) => bullet.id !== id)
            return [...rest.slice(0, toIndex), moved, ...rest.slice(toIndex)]
          })
        }
      />
    )
  }

  const texts = () => screen.queryAllByRole('textbox').map((box) => box.textContent)

  it('shows an empty state and adds the first bullet with focus', async () => {
    render(<Bullets initial={[]} />)
    expect(screen.getByText(/No bullets yet/)).toBeTruthy()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add bullet' })))
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Bullet 1 of 1' }))
  })

  it('Enter adds the next bullet directly after the current one and moves the focus to it', async () => {
    render(<Bullets initial={['One', 'Three']} />)
    await act(async () => fireEvent.keyDown(screen.getByRole('textbox', { name: 'Bullet 1 of 2' }), { key: 'Enter' }))
    expect(texts()).toEqual(['One', '', 'Three'])
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Bullet 2 of 3' }))
  })

  it('Backspace in an empty bullet deletes it and moves the focus to the previous bullet', async () => {
    render(<Bullets initial={['One', '']} />)
    await act(async () => fireEvent.keyDown(screen.getByRole('textbox', { name: 'Bullet 2 of 2' }), { key: 'Backspace' }))
    expect(texts()).toEqual(['One'])
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Bullet 1 of 1' }))
  })

  it('moves a bullet with the move buttons; the first cannot move up', () => {
    render(<Bullets initial={['One', 'Two', 'Three']} />)
    expect((screen.getByRole('button', { name: 'Move bullet 1 up' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Move bullet 1 down' }))
    expect(texts()).toEqual(['Two', 'One', 'Three'])
    fireEvent.click(screen.getByRole('button', { name: 'Move bullet 3 up' }))
    expect(texts()).toEqual(['Two', 'Three', 'One'])
  })

  it('deletes a bullet with its delete button', () => {
    render(<Bullets initial={['One', 'Two']} />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete bullet 1' }))
    expect(texts()).toEqual(['Two'])
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
  })

  it('reports each delete to the removal reporter (one place for #17)', () => {
    const report = vi.fn()
    render(
      <RemovalReporterProvider report={report}>
        <Bullets initial={['One', 'Two']} />
      </RemovalReporterProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Delete bullet 2' }))
    expect(report).toHaveBeenCalledWith(expect.objectContaining({ noun: 'Bullet', index: 1 }))
  })
})
