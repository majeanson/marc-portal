// Name logic behind the `pages` input of e2e-snapshots.yml. Pure, so it can be
// tested without a runner; select-baselines.mjs is the CLI around it.

/**
 * Parse the comma-separated `pages` input against the baseline names on disk.
 * Blank means "no filter" and returns []. Anything else that isn't an exact,
 * known name throws: a typo that quietly matched nothing, or fell back to
 * everything, is what the filter exists to prevent.
 */
export function parsePages(input, known) {
  if (input.trim() === '') return []
  const names = input.split(',').map((name) => name.trim())
  // JSON.stringify keeps a newline in the input from starting a log line of
  // its own, which the runner could read as a workflow command.
  const malformed = names.filter((name) => !/^[A-Za-z0-9-]+$/.test(name))
  if (malformed.length > 0) {
    throw new Error(
      `malformed name(s): ${malformed.map((name) => JSON.stringify(name)).join(', ')}. ` +
        'Use letters, digits and hyphens, separated by commas.',
    )
  }
  const knownNames = new Set(known)
  const unknown = names.filter((name) => !knownNames.has(name))
  if (unknown.length > 0) {
    throw new Error(
      `no baseline named: ${unknown.join(', ')}. ` +
        'Names are the PNG files under e2e/__screenshots__/<viewport>/, without .png. ' +
        'A page that has no baseline yet needs a run with `pages` left empty.',
    )
  }
  return [...new Set(names)]
}

/**
 * A Playwright --grep that selects exactly the tests writing these baselines.
 * Playwright matches against "<project> <file> <describe> <title>", so each
 * alternative starts at the describe title and `$` closes it: that is what
 * keeps `handoff` away from both `en-handoff` and `handoff-checklist`.
 */
export function grepFor(names) {
  if (names.length === 0) return ''
  const titles = names.flatMap((name) => {
    const candidates = [`page screenshots ${name}`]
    if (name.startsWith('app-')) candidates.push(`app screenshots ${name.slice('app-'.length)}`)
    const state = /^(.+)-(error|empty)$/.exec(name)
    // The title is "projects — error". `.` stands in for the em dash so the
    // argument stays ASCII through the Windows shells.
    if (state) candidates.push(`empty states ${state[1]} . ${state[2]}`)
    return candidates
  })
  return `(${titles.join('|')})$`
}
