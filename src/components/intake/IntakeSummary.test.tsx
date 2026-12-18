import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { IntakeSummary } from './IntakeSummary'

const baseProps = {
  lang: 'en' as const,
  account: { email: 'visitor@x.com', name: 'Visitor' },
  type: 'paperasse' as const,
  values: { whatGetsRebuilt: 'invoices every Sunday', frequency: 'weekly' },
  submittedAt: '2026-04-22',
}

describe('IntakeSummary read mode', () => {
  it('renders email + name + type + submittedAt', () => {
    render(<IntakeSummary {...baseProps} />)
    expect(screen.getByText('visitor@x.com')).toBeInTheDocument()
    expect(screen.getByText('Visitor')).toBeInTheDocument()
    // Type label is localized — paperasse → "Paperwork to automate" in EN
    expect(screen.getByText(/Paperwork to automate/i)).toBeInTheDocument()
    // Date is localized; just look for the year
    expect(screen.getByText(/2026/)).toBeInTheDocument()
  })

  it('renders answered fields, omits unanswered ones', () => {
    render(<IntakeSummary {...baseProps} />)
    expect(screen.getByText(/invoices every Sunday/i)).toBeInTheDocument()
    // 'Every week' is the localized label for value 'weekly' — may appear
    // multiple times in the rendered tree (label + select option) so tolerate.
    expect(screen.getAllByText(/Every week/i).length).toBeGreaterThan(0)
  })

  it('hides the name row entirely when name is missing', () => {
    render(<IntakeSummary {...baseProps} account={{ email: 'visitor@x.com' }} />)
    expect(screen.queryByText('First name')).not.toBeInTheDocument()
  })
})

describe('IntakeSummary edit mode', () => {
  it('shows no required pill — intake fields are all optional', () => {
    // Sketch + voice note are alternative input channels, so no intake
    // question is required (intakeSchemas carries no `required: true`). The
    // "required" flag must never render, even on an empty editable summary.
    // This guards Marc's requirement against a schema re-adding `required`.
    const empty = { ...baseProps, values: {} }
    render(<IntakeSummary {...empty} editable />)
    expect(screen.queryByText(/required/i)).not.toBeInTheDocument()
  })

  it('clicking a value swaps to an input and onChange fires on commit', async () => {
    const onChange = vi.fn()
    render(<IntakeSummary {...baseProps} editable onChange={onChange} />)

    // Click the rendered value to enter edit mode (button is the trigger)
    const trigger = screen.getByText(/invoices every Sunday/i)
    fireEvent.click(trigger)

    // textarea (whatGetsRebuilt is type=textarea) should now be focused
    const textarea = document.querySelector('textarea.summary__edit-input')
    expect(textarea).not.toBeNull()
    fireEvent.change(textarea!, { target: { value: 'invoices every Saturday' } })
    fireEvent.blur(textarea!)

    expect(onChange).toHaveBeenCalledOnce()
    const [arg] = onChange.mock.calls[0]!
    expect(arg.values.whatGetsRebuilt).toBe('invoices every Saturday')
  })

  it('Escape cancels edit without firing onChange', () => {
    const onChange = vi.fn()
    render(<IntakeSummary {...baseProps} editable onChange={onChange} />)
    const trigger = screen.getByText(/invoices every Sunday/i)
    fireEvent.click(trigger)
    const textarea = document.querySelector('textarea.summary__edit-input')!
    fireEvent.change(textarea, { target: { value: 'something else' } })
    fireEvent.keyDown(textarea, { key: 'Escape' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('type select appears when editableType is on', () => {
    render(<IntakeSummary {...baseProps} editable editableType />)
    // At least one <select> rendered for type-change
    expect(document.querySelectorAll('select').length).toBeGreaterThan(0)
  })
})

// happy-dom doesn't treat the sr-only <span> as inline, so the computed name
// gets a space before its comma ("Visitor , modifier"). Browsers don't add it.
const named = (expected: string) => (name: string) => name.replace(/\s+,/g, ',') === expected

describe('IntakeSummary edit mode accessible names (FR)', () => {
  const fr = { ...baseProps, lang: 'fr' as const }
  const textareaQ = "Qu'est-ce que tu reconstruis chaque semaine (ou chaque mois) ?"

  it('no control is named "Edit"', () => {
    render(<IntakeSummary {...fr} editable editableType />)
    expect(screen.queryAllByRole('button', { name: /^edit$/i })).toHaveLength(0)
    expect(document.querySelector('[aria-label="Edit"]')).toBeNull()
  })

  it('each trigger is named by its answer, then its question', () => {
    render(<IntakeSummary {...fr} editable />)
    // Answer first keeps the visible text at the start of the name (label in name).
    expect(
      screen.getByRole('button', {
        name: named('Chaque semaine, modifier : À quelle fréquence ?'),
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: named(`invoices every Sunday, modifier : ${textareaQ}`) }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: named('Visitor, modifier : Prénom') }),
    ).toBeInTheDocument()
  })

  it('an empty answer still names its question', () => {
    render(<IntakeSummary {...fr} editable />)
    expect(
      screen.getByRole('button', { name: /modifier : Comment tu fais ça aujourd'hui \?$/ }),
    ).toBeInTheDocument()
  })

  it('opened editors are reachable by role and question', () => {
    render(<IntakeSummary {...fr} editable editableType />)
    expect(screen.getByRole('combobox', { name: 'Type de problème' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /modifier : Qu'est-ce que tu/ }))
    expect(screen.getByRole('textbox', { name: textareaQ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /modifier : À quelle fréquence/ }))
    expect(screen.getByRole('combobox', { name: 'À quelle fréquence ?' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /modifier : Comment tu fais/ }))
    expect(
      screen.getByRole('radiogroup', { name: "Comment tu fais ça aujourd'hui ?" }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /modifier : Prénom$/ }))
    expect(screen.getByRole('textbox', { name: 'Prénom' })).toBeInTheDocument()
  })

  it('EN reads "edit:" with the English question', () => {
    render(<IntakeSummary {...baseProps} editable />)
    expect(
      screen.getByRole('button', { name: named('Every week, edit: How often?') }),
    ).toBeInTheDocument()
  })
})
